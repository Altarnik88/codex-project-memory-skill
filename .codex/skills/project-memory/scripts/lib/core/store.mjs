import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';

import { MAX_JOURNAL_BYTES, MemoryError, canonicalV2, foldV2 } from './domain-v2.mjs';

const MAX_PROJECTION_BYTES = 64 * 1024;

export function storePaths(root) {
  const store = path.join(root, '.codex', 'project-memory');
  return { store, history: path.join(store, 'HISTORY.ndjson'), current: path.join(store, 'CURRENT.json') };
}

function contained(root, target) {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

export function assertPathSafe(root, target) {
  const rootReal = realpathSync.native(root);
  const absolute = path.resolve(target);
  if (!contained(rootReal, absolute)) throw new MemoryError('project-memory path escapes the repository', 3);
  let probe = root;
  for (const part of path.relative(root, absolute).split(path.sep).filter(Boolean)) {
    probe = path.join(probe, part);
    if (!existsSync(probe)) continue;
    const details = lstatSync(probe);
    if (details.isSymbolicLink()) throw new MemoryError('project-memory path must not use links or reparse points', 3);
    const resolved = realpathSync.native(probe);
    if (!contained(rootReal, resolved)) throw new MemoryError('project-memory path escapes the repository', 3);
  }
}

export function assertOwnedFile(file, label, { optional = true } = {}) {
  if (!existsSync(file)) {
    if (optional) return null;
    throw new MemoryError(`${label} is missing`, 3);
  }
  const details = lstatSync(file);
  if (!details.isFile() || details.nlink !== 1) throw new MemoryError(`${label} must be a regular file with exactly one hard link`, 3);
  return details;
}

export function assertStoreSafe(root) {
  const files = storePaths(root);
  for (const target of [path.join(root, '.codex'), files.store, files.history, files.current]) assertPathSafe(root, target);
  assertOwnedFile(files.history, 'HISTORY.ndjson');
  assertOwnedFile(files.current, 'CURRENT.json');
  return files;
}

function readBounded(file, max, label) {
  const size = statSync(file).size;
  if (size > max) throw new MemoryError(`${label} exceeds the size limit`, 3);
  return readFileSync(file);
}

export function readV2Journal(root, { allowEmpty = false } = {}) {
  const files = assertStoreSafe(root);
  if (!existsSync(files.history)) {
    if (allowEmpty) return { files, events: [], committedBytes: 0, trailingBytes: 0, state: null, projection: existsSync(files.current) ? 'orphaned' : 'missing' };
    throw new MemoryError('authoritative HISTORY.ndjson is missing', 3);
  }
  const raw = readBounded(files.history, MAX_JOURNAL_BYTES, 'HISTORY.ndjson total');
  const lastLf = raw.lastIndexOf(0x0a);
  const committedBytes = lastLf < 0 ? 0 : lastLf + 1;
  const trailingBytes = raw.length - committedBytes;
  const lines = raw.subarray(0, committedBytes).toString('utf8').split('\n').filter(Boolean);
  const events = lines.map((line, index) => {
    if (Buffer.byteLength(line, 'utf8') > 64 * 1024) throw new MemoryError(`history event ${index + 1} exceeds the size limit`, 3);
    try { return JSON.parse(line); } catch { throw new MemoryError(`history event ${index + 1} is not valid JSON`, 3); }
  });
  if (!events.length) {
    if (allowEmpty) return { files, events, committedBytes, trailingBytes, state: null, projection: existsSync(files.current) ? 'orphaned' : 'missing' };
    throw new MemoryError('history has no committed events', 3);
  }
  if (events[0]?.schemaVersion !== 2) throw new MemoryError('store is not a v2 journal', 3);
  const state = foldV2(events);
  let projection = 'missing';
  if (existsSync(files.current)) {
    try {
      const rawProjection = readBounded(files.current, MAX_PROJECTION_BYTES, 'CURRENT.json');
      const parsed = JSON.parse(rawProjection.toString('utf8'));
      projection = canonicalV2(parsed) === canonicalV2(state) ? 'current' : 'stale';
    } catch {
      projection = 'invalid';
    }
  }
  return { files, events, committedBytes, trailingBytes, state, projection };
}

export function detectStoreVersion(root) {
  const files = assertStoreSafe(root);
  const migrationMarkers = [path.join(files.store, 'MIGRATION.json'), path.join(files.store, 'HISTORY.v1.ndjson')];
  if (!existsSync(files.history)) return migrationMarkers.some(existsSync) ? 'interrupted-migration' : 'uninitialized';
  const raw = readBounded(files.history, MAX_JOURNAL_BYTES, 'HISTORY.ndjson total');
  const lf = raw.indexOf(0x0a);
  if (lf < 0) throw new MemoryError('journal has no committed event', 3);
  let first;
  try { first = JSON.parse(raw.subarray(0, lf).toString('utf8')); } catch { throw new MemoryError('first journal event is not valid JSON', 3); }
  if (first?.schemaVersion === 2) return 2;
  if (first?.snapshot?.schemaVersion === 1) return 1;
  throw new MemoryError('unknown project-memory journal version', 3);
}

function linkedWorktree(root) {
  const git = (args) => {
    const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 });
    if (result.status !== 0 || result.error) throw new MemoryError('unable to inspect Git worktree metadata', 3);
    return result.stdout.trim();
  };
  const resolveGitPath = (value) => realpathSync.native(path.isAbsolute(value) ? value : path.resolve(root, value));
  return path.normalize(resolveGitPath(git(['rev-parse', '--git-dir']))) !== path.normalize(resolveGitPath(git(['rev-parse', '--git-common-dir'])));
}

export function openStore(root, { mode = 'read' } = {}) {
  if (!['read', 'write'].includes(mode)) throw new MemoryError('store mode must be read or write', 3);
  const version = detectStoreVersion(root);
  if (mode === 'write' && linkedWorktree(root)) throw new MemoryError('mutating project memory is refused in linked worktrees', 3);
  if (version === 2) return { version, root, ...readV2Journal(root) };
  return { version, root, files: assertStoreSafe(root) };
}
