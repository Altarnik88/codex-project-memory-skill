import { spawnSync } from 'node:child_process';
import { readFileSync, readSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';

import { MemoryError, createDraftTemplate, validateDraftShape } from './domain-v2.mjs';
import { appendV2, initializeV2, validateV2Append } from './journal-v2.mjs';
import { detectStoreVersion, readV2Journal } from './store.mjs';
import { handleMigrationCommand } from '../migration/index.mjs';
import { handleGraphifyCommand } from '../graphify/index.mjs';
import { handleInspectCommand } from '../continuity/index.mjs';

const VERSION = '2.0.0';
export const MAX_INPUT_BYTES = 64 * 1024;

export function readStdinBounded(fd = 0) {
  const chunks = [];
  const buffer = Buffer.alloc(8 * 1024);
  let total = 0;
  while (true) {
    const count = readSync(fd, buffer, 0, buffer.length, null);
    if (count === 0) break;
    total += count;
    if (total > MAX_INPUT_BYTES) throw new MemoryError('event draft exceeds the size limit');
    chunks.push(Buffer.from(buffer.subarray(0, count)));
  }
  return Buffer.concat(chunks, total).toString('utf8');
}

function write(io, channel, value) { io[channel].write(value.endsWith('\n') ? value : `${value}\n`); }
function readJsonFile(file, label) { if (!file) throw new MemoryError(`${label} requires --file`); if (statSync(file).size > MAX_INPUT_BYTES) throw new MemoryError(`${label} exceeds the size limit`); try { return JSON.parse(readFileSync(file, 'utf8')); } catch { throw new MemoryError(`${label} is not valid JSON`); } }
function parseJsonInput(raw, label) { if (Buffer.byteLength(raw ?? '', 'utf8') > MAX_INPUT_BYTES) throw new MemoryError(`${label} exceeds the size limit`); try { return JSON.parse(raw); } catch { throw new MemoryError(`${label} is not valid JSON`); } }

function parse(argv) {
  const options = { positionals: [], root: process.cwd(), rootExplicit: false, file: null, stdin: false, dryRun: false, json: false, tail: 10, subject: null, handoff: null, schema: null, to: null, seen: new Set() };
  const mark = (flag) => { if (options.seen.has(flag)) throw new MemoryError(`${flag} may be specified only once`); options.seen.add(flag); };
  const args = [...argv];
  while (args.length) {
    const value = args.shift();
    if (value === '--root') { mark(value); if (!args.length) throw new MemoryError('--root requires a path'); options.root = path.resolve(args.shift()); options.rootExplicit = true; }
    else if (value === '--file') { mark(value); if (options.stdin || !args.length) throw new MemoryError('exactly one input source is allowed'); options.file = path.resolve(args.shift()); }
    else if (value === '--stdin') { mark(value); if (options.file) throw new MemoryError('exactly one input source is allowed'); options.stdin = true; }
    else if (value === '--dry-run') { mark(value); options.dryRun = true; }
    else if (value === '--json') { mark(value); options.json = true; }
    else if (value === '--tail') { mark(value); if (!args.length) throw new MemoryError('--tail requires a value'); options.tail = Number(args.shift()); if (!Number.isInteger(options.tail) || options.tail < 1 || options.tail > 100) throw new MemoryError('--tail must be 1..100'); }
    else if (value === '--subject') { mark(value); if (!args.length) throw new MemoryError('--subject requires an ID'); options.subject = args.shift(); }
    else if (value === '--handoff') { mark(value); if (!args.length) throw new MemoryError('--handoff requires an ID'); options.handoff = args.shift(); }
    else if (value === '--schema') { mark(value); if (!args.length) throw new MemoryError('--schema requires a value'); options.schema = Number(args.shift()); }
    else if (value === '--to') { mark(value); if (!args.length) throw new MemoryError('--to requires a value'); options.to = Number(args.shift()); }
    else if (value.startsWith('-') && value !== '--version') throw new MemoryError('unknown argument');
    else options.positionals.push(value);
  }
  return options;
}

function assertAllowedFlags(options, allowed) {
  for (const flag of options.seen) if (!allowed.includes(flag)) throw new MemoryError(`${flag} is not valid for this command`);
}

function resolveRoot(candidate, explicit) {
  let candidateReal;
  try { candidateReal = realpathSync.native(candidate); } catch { throw new MemoryError('repository root is unavailable', 3); }
  const result = spawnSync('git', ['-C', candidateReal, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 });
  if (result.status !== 0 || result.error || !result.stdout.trim()) throw new MemoryError('current location is not inside a Git worktree', 3);
  const root = realpathSync.native(result.stdout.trim());
  if (explicit && path.normalize(root) !== path.normalize(candidateReal)) throw new MemoryError('--root must name the Git worktree top-level', 3);
  return root;
}

function commandContext(io, root, options) { return { ...io, root, options }; }

export function isV2Invocation(argv) {
  if (argv.includes('--version')) return true;
  const command = argv.find((value, index) => !value.startsWith('-') && argv[index - 1] !== '--root' && argv[index - 1] !== '--file' && argv[index - 1] !== '--tail' && argv[index - 1] !== '--subject' && argv[index - 1] !== '--handoff' && argv[index - 1] !== '--schema' && argv[index - 1] !== '--to');
  if (['event', 'record', 'migrate', 'graphify'].includes(command)) return true;
  if (command === 'init' && argv.includes('--schema')) return true;
  if (!['inspect', 'validate', 'history', 'doctor', 'checkpoint'].includes(command)) return false;
  try {
    const index = argv.indexOf('--root'); const candidate = index === -1 ? process.cwd() : path.resolve(argv[index + 1]); const root = resolveRoot(candidate, index !== -1);
    return detectStoreVersion(root) === 2;
  } catch { return false; }
}

export async function main(argv, io = {}) {
  const channels = { stdin: io.stdin, stdout: io.stdout ?? process.stdout, stderr: io.stderr ?? process.stderr, clock: io.clock ?? (() => new Date()), git: io.git, graphifyRunner: io.graphifyRunner };
  try {
    const options = parse(argv); const [command, subcommand, ...rest] = options.positionals;
    if (command === '--version' && options.positionals.length === 1) { assertAllowedFlags(options, []); write(channels, 'stdout', `project-memory ${VERSION}`); return 0; }
    if (command === 'event' && subcommand === 'template' && rest.length === 1) { assertAllowedFlags(options, []); write(channels, 'stdout', JSON.stringify(createDraftTemplate(rest[0]))); return 0; }
    if (command === 'event' && subcommand === 'lint' && rest.length === 0) { assertAllowedFlags(options, ['--file']); if (!options.file) throw new MemoryError('event lint requires --file'); validateDraftShape(readJsonFile(options.file, 'event draft')); write(channels, 'stdout', 'event lint: ok'); return 0; }
    const root = resolveRoot(options.root, options.rootExplicit);
    if (command === 'init') {
      assertAllowedFlags(options, ['--root', '--schema', '--file']);
      if (subcommand || options.schema !== 2 || !options.file) throw new MemoryError('v2 init requires --schema 2 --file');
      const receipt = initializeV2(root, readJsonFile(options.file, 'v2 init input'), { clock: channels.clock }); write(channels, 'stdout', `project memory v2 initialized: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`); return 0;
    }
    if (command === 'record') {
      assertAllowedFlags(options, ['--root', '--file', '--stdin', '--dry-run']);
      if (subcommand || Boolean(options.file) === Boolean(options.stdin)) throw new MemoryError('record requires exactly one of --file or --stdin');
      const draft = options.file ? readJsonFile(options.file, 'event draft') : parseJsonInput(channels.stdin ?? readStdinBounded(), 'event draft');
      if (options.dryRun) { const validation = validateV2Append(root, draft); write(channels, 'stdout', `record dry-run: ok prospective-sequence=${validation.prospectiveSequence}`); return 0; }
      const receipt = appendV2(root, draft); write(channels, 'stdout', `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`); return 0;
    }
    if (command === 'validate' && !subcommand) { assertAllowedFlags(options, ['--root']); const store = readV2Journal(root); write(channels, 'stdout', `project memory v2 valid: ${store.events.length} event(s), projection=${store.projection}, journal-tail=${store.trailingBytes ? 'partial' : 'clean'}`); return 0; }
    if (command === 'doctor' && !subcommand) { assertAllowedFlags(options, ['--root']); const store = readV2Journal(root); write(channels, 'stdout', `repository=ok store=v2 journal=valid projection=${store.projection} journal-tail=${store.trailingBytes ? 'partial' : 'clean'}`); return 0; }
    if (command === 'history') {
      assertAllowedFlags(options, ['--root', '--tail', '--subject', '--json']);
      if (subcommand) throw new MemoryError('invalid history arguments');
      let events = readV2Journal(root).events;
      if (options.subject) events = events.filter((event) => event.subject.id === options.subject || event.goalId === options.subject || event.taskId === options.subject);
      events = events.slice(-options.tail);
      if (options.json) write(channels, 'stdout', JSON.stringify({ schemaVersion: 2, events })); else for (const event of events) write(channels, 'stdout', `#${event.sequence} ${event.eventType} ${event.subject.type}:${event.subject.id} ${event.eventHash.slice(0, 12)}`);
      return 0;
    }
    if (command === 'checkpoint') { assertAllowedFlags(options, ['--root']); throw new MemoryError('v2 is event-based; use `record`'); }
    if (command === 'inspect') return await handleInspectCommand(commandContext(channels, root, options), [subcommand, ...rest].filter(Boolean));
    if (command === 'migrate') return await handleMigrationCommand(commandContext(channels, root, options), [subcommand, ...rest].filter(Boolean));
    if (command === 'graphify') return await handleGraphifyCommand(commandContext(channels, root, options), [subcommand, ...rest].filter(Boolean));
    throw new MemoryError('usage: project-memory.mjs <init|event|record|inspect|validate|history|doctor|migrate|graphify>');
  } catch (error) {
    const known = error instanceof MemoryError; write(channels, 'stderr', `project-memory: ERROR: ${known ? error.message : 'unexpected helper failure'}`); return known ? error.exitCode : 3;
  }
}
