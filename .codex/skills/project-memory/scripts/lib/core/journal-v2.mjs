import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync, existsSync, fstatSync, fsyncSync, ftruncateSync, lstatSync, mkdirSync, openSync,
  readSync, readlinkSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync, writeSync,
} from 'node:fs';
import path from 'node:path';

import {
  MAX_EVENT_BYTES, MAX_JOURNAL_BYTES, MemoryError, ZERO_HASH, buildEnvelope, canonicalV2,
  foldV2, validateDraftForPersistence,
} from './domain-v2.mjs';
import { assertOwnedFile, assertPathSafe, assertStoreSafe, detectStoreVersion, openStore, readV2Journal, storePaths } from './store.mjs';

const MAX_PROJECTION_BYTES = 64 * 1024;
const MAX_STATUS_BYTES = 2 * 1024 * 1024;
const MAX_WORKSPACE_HASH_BYTES = 8 * 1024 * 1024;
const MAX_WORKSPACE_FILE_BYTES = 1024 * 1024;

function nowIso(clock) {
  const value = typeof clock === 'function' ? clock() : new Date();
  return (value instanceof Date ? value : new Date(value)).toISOString();
}

function sha256(value) { return createHash('sha256').update(value).digest('hex'); }

function git(root, args, { maxBuffer = 2 * 1024 * 1024 } = {}) {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer, env: { ...process.env, GIT_LITERAL_PATHSPECS: '1' } });
  if (result.status !== 0 || result.error) throw new MemoryError('unable to inspect Git repository state', 3);
  return result.stdout;
}

function workspaceTarget(root, repoPath, budget) {
  const absolute = path.resolve(root, repoPath);
  const relative = path.relative(root, absolute);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return { material: 'unsafe', partial: true };
  if (!existsSync(absolute)) return { material: 'missing', partial: false };
  let details;
  try { details = lstatSync(absolute); } catch { return { material: 'unreadable', partial: true }; }
  if (details.isSymbolicLink()) {
    try { return { material: sha256(`symlink:${readlinkSync(absolute)}`), partial: false }; } catch { return { material: 'unreadable-link', partial: true }; }
  }
  if (!details.isFile()) return { material: sha256(`non-file:${details.mode}:${details.size}`), partial: true };
  const allowance = Math.max(0, Math.min(details.size, MAX_WORKSPACE_FILE_BYTES, budget.remaining));
  const digest = createHash('sha256');
  digest.update(`size:${details.size}:mode:${details.mode}:`);
  let fd; let read = 0;
  try {
    fd = openSync(absolute, 'r');
    const buffer = Buffer.alloc(32 * 1024);
    while (read < allowance) {
      const count = readSync(fd, buffer, 0, Math.min(buffer.length, allowance - read), null);
      if (count === 0) break;
      digest.update(buffer.subarray(0, count));
      read += count;
    }
  } catch { return { material: 'unreadable', partial: true }; } finally { if (fd !== undefined) closeSync(fd); }
  budget.remaining -= read;
  const partial = read < details.size;
  digest.update(partial ? ':TRUNCATED' : ':COMPLETE');
  return { material: digest.digest('hex'), partial };
}

function workspace(root, recordedAt) {
  const head = git(root, ['rev-parse', 'HEAD']).trim();
  const branch = git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim() || 'detached';
  const result = spawnSync('git', ['-C', root, 'status', '--porcelain=v1', '-z', '--untracked-files=all'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: MAX_STATUS_BYTES, env: { ...process.env, GIT_LITERAL_PATHSPECS: '1' } });
  let partial = Boolean(result.error) || result.status !== 0;
  const fields = partial ? [] : (result.stdout ?? '').split('\0').filter(Boolean);
  const entries = [];
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index];
    if (field.length < 4) { entries.push({ status: 'rename-source', repoPath: field.replaceAll('\\', '/') }); continue; }
    const status = field.slice(0, 2);
    const repoPath = field.slice(3).replaceAll('\\', '/');
    if (repoPath !== '.codex/project-memory' && !repoPath.startsWith('.codex/project-memory/')) entries.push({ status, repoPath });
    if (/[RC]/.test(status) && index + 1 < fields.length) {
      index += 1;
      const source = fields[index].replaceAll('\\', '/');
      if (source !== '.codex/project-memory' && !source.startsWith('.codex/project-memory/')) entries.push({ status: 'rename-source', repoPath: source });
    }
  }
  entries.sort((left, right) => `${left.status}\0${left.repoPath}`.localeCompare(`${right.status}\0${right.repoPath}`, 'en'));
  const budget = { remaining: MAX_WORKSPACE_HASH_BYTES };
  const material = [];
  for (const entry of entries) {
    const target = workspaceTarget(root, entry.repoPath, budget);
    partial ||= target.partial;
    material.push(`${entry.status}\0${entry.repoPath}\0${target.material}`);
  }
  if (partial) material.push('FINGERPRINT_PARTIAL');
  return { head, branch, dirty: entries.length > 0 || partial, statusFingerprint: sha256(material.join('\0')), fingerprintPartial: partial, capturedAt: recordedAt };
}

function sourceRefState(root, sourceRef) {
  const absolute = path.resolve(root, sourceRef.path);
  try {
    assertPathSafe(root, absolute);
    if (!existsSync(absolute)) return 'stale';
    const details = lstatSync(absolute);
    if (!details.isFile() || details.isSymbolicLink() || details.nlink !== 1 || details.size > MAX_WORKSPACE_FILE_BYTES) return 'unknown';
    let fd; let bytes;
    try {
      fd = openSync(absolute, 'r');
      const opened = assertFdOwned(absolute, fd, 'freshness source');
      if (opened.size > MAX_WORKSPACE_FILE_BYTES) return 'unknown';
      bytes = Buffer.alloc(opened.size); let offset = 0;
      while (offset < bytes.length) { const count = readSync(fd, bytes, offset, bytes.length - offset, null); if (count === 0) break; offset += count; }
      if (offset !== bytes.length) return 'unknown';
      assertFdOwned(absolute, fd, 'freshness source');
    } finally { if (fd !== undefined) closeSync(fd); }
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const digest = sha256(decoded.replaceAll('\r\n', '\n').replaceAll('\r', '\n'));
    return digest === sourceRef.contentSha256 ? 'current' : 'stale';
  } catch { return 'unknown'; }
}

function combineFreshness(values) {
  if (values.includes('stale')) return 'stale';
  if (values.includes('unknown')) return 'unknown';
  if (values.includes('fresh')) return 'fresh';
  return 'not_applicable';
}

function policyFreshness(root, evidence, policy, now) {
  if (policy.kind === 'not_applicable') return 'not_applicable';
  if (policy.kind === 'immutable_until_superseded') return 'fresh';
  const sourceStates = evidence.sourceRefs.map((sourceRef) => sourceRefState(root, sourceRef));
  let result = sourceStates.includes('stale') ? 'stale' : sourceStates.includes('unknown') ? 'unknown' : 'fresh';
  if (policy.kind === 'max_age' && result === 'fresh') {
    const age = Date.parse(now) - Date.parse(evidence.observedAt);
    if (age < 0) result = 'unknown';
    else if (age > policy.maxAgeSeconds * 1_000) result = 'stale';
  }
  return result;
}

function observeCompletionFreshness(root, state, recordedAt, workspaceNow) {
  const evidenceIds = new Set(state.evidence.map((evidence) => evidence.evidenceId));
  return (evidence, criterion) => {
    if (!evidenceIds.has(evidence.evidenceId)) return 'unknown';
    const freshness = [policyFreshness(root, evidence, evidence.policy, recordedAt)];
    if (canonicalV2(criterion.freshnessPolicy) !== canonicalV2(evidence.policy)) freshness.push(policyFreshness(root, evidence, criterion.freshnessPolicy, recordedAt));
    if (evidence.workspaceAtObservation) {
      const observed = evidence.workspaceAtObservation;
      freshness.push(observed.fingerprintPartial || workspaceNow.fingerprintPartial ? 'unknown'
        : observed.head !== workspaceNow.head || observed.statusFingerprint !== workspaceNow.statusFingerprint ? 'stale' : 'fresh');
    }
    return combineFreshness(freshness);
  };
}

function lockPath(root) {
  const value = git(root, ['rev-parse', '--git-path', 'project-memory.checkpoint.lock']).trim();
  return path.isAbsolute(value) ? path.normalize(value) : path.resolve(root, value);
}

function assertFdOwned(file, fd, label) {
  const byPath = lstatSync(file); const opened = fstatSync(fd);
  if (!byPath.isFile() || !opened.isFile() || byPath.nlink !== 1 || opened.nlink !== 1 || byPath.dev !== opened.dev || byPath.ino !== opened.ino) throw new MemoryError(`${label} ownership changed`, 3);
  return opened;
}

function acquireLock(root, clock) {
  const file = lockPath(root);
  mkdirSync(path.dirname(file), { recursive: true });
  if (existsSync(file)) { assertOwnedFile(file, 'project-memory lock', { optional: false }); throw new MemoryError('project memory is locked by another or interrupted writer', 3); }
  let fd;
  try { fd = openSync(file, 'wx', 0o600); } catch (error) { if (error?.code === 'EEXIST') throw new MemoryError('project memory is locked by another or interrupted writer', 3); throw new MemoryError('unable to acquire project-memory lock', 3); }
  try {
    assertFdOwned(file, fd, 'project-memory lock');
    writeFileSync(fd, JSON.stringify({ pid: process.pid, acquiredAt: nowIso(clock) }));
    fsyncSync(fd);
  } catch {
    try { closeSync(fd); } catch {}
    try { if (existsSync(file) && lstatSync(file).nlink === 1) unlinkSync(file); } catch {}
    throw new MemoryError('unable to initialize project-memory lock', 3);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    assertFdOwned(file, fd, 'project-memory lock');
    closeSync(fd);
    unlinkSync(file);
  };
}

function syncDirectory(directory) {
  let fd;
  try { fd = openSync(directory, 'r'); fsyncSync(fd); } catch { if (process.platform !== 'win32') throw new MemoryError('unable to sync project-memory directory metadata', 3); } finally { if (fd !== undefined) closeSync(fd); }
}

function writeOwnedFile(file, bytes) {
  const fd = openSync(file, 'wx', 0o600);
  try { assertFdOwned(file, fd, path.basename(file)); let offset = 0; while (offset < bytes.length) offset += writeSync(fd, bytes, offset, bytes.length - offset); fsyncSync(fd); assertFdOwned(file, fd, path.basename(file)); } finally { closeSync(fd); }
}

function projectionBytes(state) {
  const bytes = Buffer.from(`${canonicalV2(state)}\n`, 'utf8');
  if (bytes.length > MAX_PROJECTION_BYTES) throw new MemoryError('CURRENT projection exceeds the size limit', 3);
  return bytes;
}

function eventBytes(event) {
  const bytes = Buffer.from(`${canonicalV2(event)}\n`, 'utf8');
  if (bytes.length > MAX_EVENT_BYTES) throw new MemoryError('history event exceeds the size limit');
  return bytes;
}

function validateInitInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new MemoryError('v2 init input must be an object');
  const allowed = ['schemaVersion', 'project', 'finalGoal', 'actor', 'occurredAt', 'evidenceRef'];
  if (Object.keys(input).some((key) => !allowed.includes(key)) || allowed.some((key) => !(key in input))) throw new MemoryError('v2 init input has missing or unknown fields');
  if (input.schemaVersion !== 2 || input.finalGoal?.isFinal !== true || input.finalGoal?.authority !== 'user' || input.finalGoal?.basis !== 'user_stated') throw new MemoryError('v2 init requires one explicit user-backed final goal');
  const projectDraft = { eventType: 'project.initialized', occurredAt: input.occurredAt, actor: input.actor, subject: { type: 'project', id: input.project?.projectId }, supersedes: [], contradicts: [], evidenceRefs: [], sensitivity: 'internal', payload: { project: input.project, initialization: 'new' } };
  const goalDraft = { eventType: 'goal.declared', occurredAt: input.occurredAt, actor: input.actor, subject: { type: 'goal', id: input.finalGoal?.goalId }, goalId: input.finalGoal?.goalId, supersedes: [], contradicts: [], evidenceRefs: [input.evidenceRef], sensitivity: 'internal', payload: { goal: input.finalGoal, evidenceRef: input.evidenceRef } };
  return { projectDraft, goalDraft };
}

export function initializeV2(root, input, { clock = () => new Date() } = {}) {
  const { projectDraft, goalDraft } = validateInitInput(input);
  openStore(root, { mode: 'write' });
  if (detectStoreVersion(root) !== 'uninitialized' || existsSync(storePaths(root).current)) throw new MemoryError('project memory is already initialized', 3);
  const recordedAt = nowIso(clock); const epochId = `epoch-${randomUUID()}`; const workspaceAtRecord = workspace(root, recordedAt);
  const first = buildEnvelope(projectDraft, { epochId, sequence: 1, recordedAt, workspaceAtRecord, previousEventHash: ZERO_HASH });
  const second = buildEnvelope(goalDraft, { epochId, sequence: 2, recordedAt, workspaceAtRecord, previousEventHash: first.eventHash });
  const events = [first, second]; const state = foldV2(events); const historyBytes = Buffer.concat(events.map(eventBytes)); const currentBytes = projectionBytes(state);
  const release = acquireLock(root, clock);
  const files = storePaths(root); const codex = path.join(root, '.codex'); const temporary = path.join(codex, `project-memory.tmp-${process.pid}-${randomUUID()}`);
  try {
    assertPathSafe(root, codex); assertPathSafe(root, temporary); mkdirSync(codex, { recursive: true });
    if (existsSync(files.store)) throw new MemoryError('project memory is already initialized', 3);
    mkdirSync(temporary, { recursive: false, mode: 0o700 });
    writeOwnedFile(path.join(temporary, 'HISTORY.ndjson'), historyBytes); writeOwnedFile(path.join(temporary, 'CURRENT.json'), currentBytes); syncDirectory(temporary);
    renameSync(temporary, files.store); syncDirectory(codex);
    return { version: 2, epochId, sequence: 2, eventId: second.eventId, eventHash: second.eventHash, projection: 'current' };
  } finally {
    if (existsSync(temporary)) rmSync(temporary, { recursive: true, force: true });
    release();
  }
}

function atomicProjection(root, state) {
  const files = assertStoreSafe(root); const temporary = `${files.current}.tmp-${process.pid}-${randomUUID()}`; const bytes = projectionBytes(state);
  assertPathSafe(root, temporary);
  try { writeOwnedFile(temporary, bytes); assertStoreSafe(root); renameSync(temporary, files.current); syncDirectory(files.store); } finally { if (existsSync(temporary)) { assertOwnedFile(temporary, 'projection temporary', { optional: false }); unlinkSync(temporary); } }
}

function truncateTail(root, files, bytes) {
  assertStoreSafe(root); const fd = openSync(files.history, 'r+');
  try { assertFdOwned(files.history, fd, 'HISTORY.ndjson'); ftruncateSync(fd, bytes); fsyncSync(fd); assertFdOwned(files.history, fd, 'HISTORY.ndjson'); } finally { closeSync(fd); }
}

function appendEvent(root, files, event) {
  assertStoreSafe(root); const bytes = eventBytes(event); const existing = statSync(files.history).size;
  if (existing + bytes.length > MAX_JOURNAL_BYTES) throw new MemoryError('HISTORY.ndjson would exceed the total size limit', 3);
  const fd = openSync(files.history, 'a');
  try { assertFdOwned(files.history, fd, 'HISTORY.ndjson'); let offset = 0; while (offset < bytes.length) offset += writeSync(fd, bytes, offset, bytes.length - offset); fsyncSync(fd); assertFdOwned(files.history, fd, 'HISTORY.ndjson'); } finally { closeSync(fd); }
}

export function appendV2(root, draft) {
  if (arguments.length > 2) throw new MemoryError('appendV2 does not accept caller options');
  openStore(root, { mode: 'write' });
  const release = acquireLock(root);
  try {
    let store = readV2Journal(root);
    if (store.trailingBytes) { truncateTail(root, store.files, store.committedBytes); store = readV2Journal(root); }
    if (store.projection !== 'current') atomicProjection(root, store.state);
    const recordedAt = nowIso(); const workspaceAtRecord = workspace(root, recordedAt);
    const valid = validateDraftForPersistence(draft, store.state, observeCompletionFreshness(root, store.state, recordedAt, workspaceAtRecord)); const last = store.events.at(-1);
    const event = buildEnvelope(valid, { epochId: last.epochId, sequence: last.sequence + 1, recordedAt, workspaceAtRecord, previousEventHash: last.eventHash });
    if (store.events.some((known) => known.eventId === event.eventId)) throw new MemoryError('append would duplicate an eventId', 3);
    const state = foldV2([...store.events, event]); appendEvent(root, store.files, event);
    try { atomicProjection(root, state); } catch { throw new MemoryError(`event committed as sequence ${event.sequence}; CURRENT projection pending repair`, 3); }
    return { version: 2, epochId: event.epochId, sequence: event.sequence, eventId: event.eventId, eventHash: event.eventHash, projection: 'current' };
  } finally { release(); }
}

export function validateV2Append(root, draft) {
  const store = openStore(root, { mode: 'read' });
  if (store.version !== 2) throw new MemoryError('record requires a v2 store', 3);
  const recordedAt = nowIso(); const workspaceNow = workspace(root, recordedAt);
  validateDraftForPersistence(draft, store.state, observeCompletionFreshness(root, store.state, recordedAt, workspaceNow));
  return { prospectiveSequence: store.events.length + 1 };
}

export function rebuildProjection(root, { clock = () => new Date() } = {}) {
  openStore(root, { mode: 'write' });
  const release = acquireLock(root, clock);
  try {
    const store = readV2Journal(root);
    atomicProjection(root, store.state);
    return store.state;
  } finally { release(); }
}
