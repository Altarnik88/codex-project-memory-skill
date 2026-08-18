import { buildCoordinatorView } from './coordination/index.mjs';
import { MemoryError } from './domain-v3.mjs';
import { buildHandoffV3, buildInspectV3, liveContextFromWorkspace, renderCoordinatorText, renderInspectJson, renderInspectText } from './inspect-v3.mjs';
import { appendV3, initializeV3, readV3Journal, rebuildV3, validateV3Append } from './journal-v3.mjs';
import {
  applyRecipes, recipeAccept, recipeAssign, recipeAttemptReport, recipeBacklog, recipeContextHandoff,
  recipeEvidence, recipeFail, recipePacket, recipeRelease, recipeResult, recipeStart, recipeTask,
  recipeVerify,
} from './recipes-v3.mjs';

function actorFrom(options) {
  const kind = options.as || 'coordinator';
  return { kind, id: `actor-${kind}`, role: kind, runId: 'run-cli' };
}

function writeOut(write, value) {
  write('stdout', value.endsWith('\n') ? value : `${value}\n`);
}

export async function handleV3Command({ command, subcommand, options, root, write, clock, readInput }) {
  const actor = actorFrom(options);
  if (command === 'init') {
    if (options.schema !== 3 || !options.file) throw new MemoryError('v3 init requires --schema 3 --file');
    const receipt = initializeV3(root, readInput(options.file, 'v3 init input'), { clock });
    writeOut(write, `project memory v3 initialized: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
    return 0;
  }
  if (command === 'record') {
    const recipe = subcommand;
    const store = [
      'task', 'start', 'evidence', 'result', 'fail', 'accept', 'reject',
      'assign', 'packet', 'release', 'report', 'verify', 'context', 'backlog',
    ].includes(recipe)
      ? readV3Journal(root)
      : null;
    const recipeOptions = {
      actor,
      title: options.title,
      task: options.task,
      attempt: options.attempt,
      goal: options.goal,
      criterion: options.criterion,
      approach: options.approach,
      expected: options.expected,
      actual: options.actual,
      why: options.why,
      impact: options.impact,
      next: options.next,
      result: options.result,
      execution: options.execution,
      blocked: options.blocked,
      reject: recipe === 'reject',
      priority: options.priority,
      size: options.size,
      complexity: options.complexity,
      risk: options.risk,
      packet: options.packet,
      assignment: options.assignment,
      found: options.found,
      executed: options.executed,
      passed: options.passed,
      failed: options.failed,
      skipped: options.skipped,
    };
    if (recipe === 'task') {
      const draft = recipeTask(store, recipeOptions, { clock });
      if (options.dryRun) {
        writeOut(write, `record dry-run: ok recipe=task`);
        return 0;
      }
      const receipt = appendV3(root, draft, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (recipe === 'start') {
      const draft = recipeStart(store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, 'record dry-run: ok recipe=start'); return 0; }
      const receipt = appendV3(root, draft, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (recipe === 'evidence') {
      const draft = recipeEvidence(store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, 'record dry-run: ok recipe=evidence'); return 0; }
      const receipt = appendV3(root, draft, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (recipe === 'result') {
      const draft = recipeResult(store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, 'record dry-run: ok recipe=result'); return 0; }
      const receipt = appendV3(root, draft, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (recipe === 'fail') {
      const drafts = recipeFail(store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, 'record dry-run: ok recipe=fail'); return 0; }
      const receipts = applyRecipes(root, [drafts.lesson, drafts.nextAction, drafts.failure], { clock });
      writeOut(write, `event recorded: sequence=${receipts.at(-1).sequence} event=${receipts.at(-1).eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (recipe === 'accept' || recipe === 'reject') {
      const drafts = recipeAccept(store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, `record dry-run: ok recipe=${recipe}`); return 0; }
      const receipts = applyRecipes(root, [drafts.evidence, drafts.feedback], { clock });
      writeOut(write, `event recorded: sequence=${receipts.at(-1).sequence} event=${receipts.at(-1).eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    const simpleRecipes = {
      assign: recipeAssign,
      packet: recipePacket,
      release: recipeRelease,
      report: recipeAttemptReport,
      verify: recipeVerify,
      context: recipeContextHandoff,
      backlog: recipeBacklog,
    };
    if (simpleRecipes[recipe]) {
      const draft = simpleRecipes[recipe](store, recipeOptions, { clock });
      if (options.dryRun) { writeOut(write, `record dry-run: ok recipe=${recipe}`); return 0; }
      const receipt = appendV3(root, draft, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    if (options.file || options.stdin) {
      const raw = options.file ? readInput(options.file, 'event draft') : readInput(null, 'event draft', true);
      if (options.dryRun) {
        const validation = validateV3Append(root, raw);
        writeOut(write, `record dry-run: ok prospective-sequence=${validation.prospectiveSequence}`);
        return 0;
      }
      const receipt = appendV3(root, raw, { clock });
      writeOut(write, `event recorded: sequence=${receipt.sequence} event=${receipt.eventHash.slice(0, 12)} projection=current`);
      return 0;
    }
    throw new MemoryError('record requires a recipe or --file/--stdin');
  }
  if (command === 'validate') {
    const store = readV3Journal(root);
    writeOut(write, `project memory v3 valid: ${store.events.length} event(s), projection=${store.projection}`);
    return 0;
  }
  if (command === 'doctor') {
    const store = readV3Journal(root);
    writeOut(write, `repository=ok store=v3 journal=valid projection=${store.projection}`);
    return 0;
  }
  if (command === 'rebuild') {
    const receipt = rebuildV3(root, { dryRun: options.dryRun });
    writeOut(write, options.dryRun
      ? `rebuild dry-run: equivalent=${receipt.equivalent} sequence=${receipt.sequence}`
      : `projection rebuilt: sequence=${receipt.sequence} projection=current`);
    return 0;
  }
  if (command === 'inspect' || command === 'handoff' || command === 'history') {
    const store = readV3Journal(root);
    const live = liveContextFromWorkspace(store.state.workspaceAtLastEvent);
    if (command === 'inspect' && (subcommand === 'ready' || subcommand === 'wave')) {
      let agents = store.state.agents ?? [];
      let slots = options.slots ?? 1;
      if (options.file) {
        const input = JSON.parse(readInput(options.file, 'coordination input'));
        agents = input.agents ?? agents;
        slots = input.slots ?? slots;
      }
      const view = buildCoordinatorView(store, live, {
        view: subcommand,
        agents,
        slots,
        resourceLimit: options.resourceLimit,
      });
      writeOut(write, options.json || subcommand === 'wave' ? renderInspectJson(view) : renderCoordinatorText(view));
      return 0;
    }
    const view = command === 'handoff' || options.handoff
      ? buildHandoffV3(store, live, { taskId: options.task, handoffId: options.handoff })
      : buildInspectV3(store, live, { subjectId: options.subject });
    writeOut(write, options.json ? renderInspectJson(view) : renderInspectText(view));
    return 0;
  }
  throw new MemoryError('unsupported v3 command');
}
