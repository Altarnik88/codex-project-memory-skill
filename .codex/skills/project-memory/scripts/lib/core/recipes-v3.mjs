import { createHash, randomUUID } from 'node:crypto';

import { MemoryError } from './domain-v3.mjs';
import { appendV3 } from './journal-v3.mjs';

function slug(value) {
  const normalized = String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const base = normalized || 'item';
  return base.length < 2 ? `${base}0` : base;
}

function iso(clock) {
  const value = typeof clock === 'function' ? clock() : new Date();
  return (value instanceof Date ? value : new Date(value)).toISOString();
}

function draftJson(draft) {
  return `${JSON.stringify(draft)}\n`;
}

function sha(value) {
  return createHash('sha256').update(value).digest('hex');
}

function requireActive(store, kind) {
  if (kind === 'task') {
    const task = [...store.state.tasks].reverse().find((item) => item.execution === 'in_progress' || item.execution === 'planned');
    if (!task) throw new MemoryError('no active task; pass --task', 2);
    return task;
  }
  const attempt = [...store.state.attempts].reverse().find((item) => item.execution === 'in_progress');
  if (!attempt) throw new MemoryError('no active attempt; pass --attempt or run record start', 2);
  return attempt;
}

export function recipeTask(store, options, { clock } = {}) {
  const goalId = options.goal || store.state.finalGoalId;
  if (!goalId) throw new MemoryError('record task requires a final goal', 2);
  const criterionId = options.criterion || store.state.criteria[0]?.criterionId;
  if (!criterionId) throw new MemoryError('record task requires a criterion', 2);
  const taskId = options.id || `task-${slug(options.title || 'work')}-${randomUUID().slice(0, 8)}`;
  return draftJson({
    eventType: 'task.planned',
    occurredAt: iso(clock),
    actor: options.actor,
    subject: { type: 'task', id: taskId },
    goalId,
    taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      task: {
        taskId,
        goalId,
        title: options.title || 'Untitled task',
        scope: options.scope || options.title || 'Untitled task',
        owner: options.actor.id,
        criterionIds: [criterionId],
        userFacing: true,
      },
    },
  });
}

export function recipeStart(store, options, { clock } = {}) {
  const task = options.task
    ? store.state.tasks.find((item) => item.taskId === options.task)
    : requireActive(store, 'task');
  if (!task) throw new MemoryError('task is unknown', 2);
  const ordinal = task.attemptIds.length + 1;
  const attemptId = options.id || `attempt-${slug(task.taskId)}-${ordinal}`;
  return draftJson({
    eventType: 'attempt.started',
    occurredAt: iso(clock),
    actor: options.actor,
    subject: { type: 'attempt', id: attemptId },
    goalId: task.goalId,
    taskId: task.taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      attempt: {
        attemptId,
        taskId: task.taskId,
        ordinal,
        owner: options.actor.id,
        approachId: options.approachId || `approach-${slug(options.approach || 'default')}`,
        hypothesisId: options.hypothesisId || `hypothesis-${slug(options.approach || 'default')}`,
        approachSummary: options.approach || 'Continue the current approach',
      },
    },
  });
}

export function recipeEvidence(store, options, { clock } = {}) {
  const task = options.task
    ? store.state.tasks.find((item) => item.taskId === options.task)
    : store.state.tasks.at(-1);
  const evidenceId = options.id || `evidence-${randomUUID().slice(0, 12)}`;
  const actual = options.actual || options.stdout || 'observed';
  const expected = options.expected || 'command succeeds';
  const passed = options.exitCode === undefined || Number(options.exitCode) === 0;
  return draftJson({
    eventType: 'evidence.recorded',
    occurredAt: iso(clock),
    actor: options.actor,
    subject: { type: 'evidence', id: evidenceId },
    ...(task ? { taskId: task.taskId, goalId: task.goalId } : {}),
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      evidence: {
        evidenceId,
        kind: options.kind || 'command',
        source: options.source || options.command || 'manual',
        expected,
        actual: String(actual).slice(0, 500),
        observedAt: iso(clock),
        actor: options.actor,
        verifier: options.verifier || options.actor,
        method: options.method || 'command-capture',
        outcome: passed ? 'passed' : 'failed',
        criterionIds: options.criterion ? [options.criterion] : (task?.criterionIds ?? []),
        ...(task ? { taskId: task.taskId } : {}),
        ...(options.head ? { commit: options.head } : {}),
        authorizing: options.authorizing !== false && passed,
        limitations: options.limitations || ['Captured output is truncated and hashed; raw logs are not stored.'],
      },
    },
  });
}

export function recipeResult(store, options, { clock } = {}) {
  const attempt = options.attempt
    ? store.state.attempts.find((item) => item.attemptId === options.attempt)
    : requireActive(store, 'attempt');
  if (!attempt) throw new MemoryError('attempt is unknown', 2);
  const task = store.state.tasks.find((item) => item.taskId === attempt.taskId);
  const resultId = options.id || `result-${randomUUID().slice(0, 12)}`;
  const execution = options.execution || 'succeeded';
  const evidenceIds = options.evidence ? [options.evidence] : store.state.evidence
    .filter((item) => item.taskId === task.taskId && item.authorizing)
    .slice(-1)
    .map((item) => item.evidenceId);
  return draftJson({
    eventType: 'result.recorded',
    occurredAt: iso(clock),
    actor: options.actor,
    subject: { type: 'result', id: resultId },
    goalId: task.goalId,
    taskId: task.taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: evidenceIds,
    sensitivity: 'internal',
    payload: {
      result: {
        resultId,
        goalId: task.goalId,
        criterionIds: task.criterionIds,
        taskId: task.taskId,
        attemptId: attempt.attemptId,
        actor: options.actor,
        expected: options.expected || 'Task meets its criteria',
        actual: options.actual || 'Recorded result',
        execution,
        verification: options.verification || 'unverified',
        acceptance: 'pending',
        evidenceIds,
        verificationMethod: options.method || 'command-or-test-evidence',
      },
    },
  });
}

export function recipeFail(store, options, { clock } = {}) {
  const attempt = options.attempt
    ? store.state.attempts.find((item) => item.attemptId === options.attempt)
    : requireActive(store, 'attempt');
  if (!attempt) throw new MemoryError('attempt is unknown', 2);
  const task = store.state.tasks.find((item) => item.taskId === attempt.taskId);
  const nextActionId = `next-${randomUUID().slice(0, 12)}`;
  const lessonId = `lesson-${randomUUID().slice(0, 12)}`;
  const failureId = `failure-${randomUUID().slice(0, 12)}`;
  const occurredAt = iso(clock);
  const nextAction = draftJson({
    eventType: 'next_action.recorded',
    occurredAt,
    actor: options.actor,
    subject: { type: 'next_action', id: nextActionId },
    goalId: task.goalId,
    taskId: task.taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      nextAction: {
        nextActionId,
        goalId: task.goalId,
        criterionIds: task.criterionIds,
        taskId: task.taskId,
        attemptId: attempt.attemptId,
        actor: options.actor,
        ownerActor: options.actor,
        action: options.next || 'Change approach after the recorded failure',
        rationale: options.why || 'The current attempt failed',
        expectedOutcome: options.expected || 'A different approach unblocks the task',
        verificationMethod: 're-run the failed check',
        execution: 'planned',
        sourceLessonIds: [lessonId],
      },
    },
  });
  const lesson = draftJson({
    eventType: 'lesson.recorded',
    occurredAt,
    actor: options.actor,
    subject: { type: 'lesson', id: lessonId },
    taskId: task.taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      lesson: {
        lessonId,
        summary: options.why || 'The attempt failed',
        nextActionId,
      },
    },
  });
  const failure = draftJson({
    eventType: 'failure.recorded',
    occurredAt,
    actor: options.actor,
    subject: { type: 'task', id: task.taskId },
    goalId: task.goalId,
    taskId: task.taskId,
    supersedes: [],
    contradicts: [],
    evidenceRefs: [],
    sensitivity: 'internal',
    payload: {
      failure: {
        failureId,
        subject: { type: 'task', id: task.taskId },
        attemptId: attempt.attemptId,
        owner: attempt.owner,
        terminal: options.blocked ? 'blocked' : 'failed',
        approachId: attempt.approachId,
        hypothesisId: attempt.hypothesisId,
        symptom: options.why || 'Attempt failed',
        impact: options.impact || 'The task is not complete',
        unchanged: [options.unchanged || 'Repository sources outside the attempted change'],
        rootCause: { state: options.rootCause || 'unknown', summary: options.why || 'Cause not yet confirmed' },
        evidenceIds: options.evidence ? [options.evidence] : [],
        lessonId,
        nextActionId,
      },
    },
  });
  return { nextAction, lesson, failure };
}

export function recipeAccept(store, options, { clock } = {}) {
  if (options.actor.kind !== 'user') throw new MemoryError('only the user may accept a result', 2);
  const resultId = options.result || store.state.results.at(-1)?.resultId;
  if (!resultId) throw new MemoryError('accept requires --result', 2);
  const feedbackId = `feedback-${randomUUID().slice(0, 12)}`;
  const evidenceId = `evidence-user-${randomUUID().slice(0, 8)}`;
  const occurredAt = iso(clock);
  const evidence = recipeEvidence(store, {
    ...options,
    id: evidenceId,
    kind: 'user_message',
    source: 'user',
    expected: 'explicit user acceptance',
    actual: options.why || 'accepted',
    authorizing: false,
    exitCode: 0,
  }, { clock });
  const feedback = draftJson({
    eventType: 'feedback.recorded',
    occurredAt,
    actor: options.actor,
    subject: { type: 'result', id: resultId },
    supersedes: [],
    contradicts: [],
    evidenceRefs: [evidenceId],
    sensitivity: 'internal',
    payload: {
      feedback: {
        feedbackId,
        subjectId: resultId,
        disposition: options.reject ? 'rejected' : 'satisfied',
        acceptance: options.reject ? 'rejected' : 'accepted',
        statement: options.why || (options.reject ? 'rejected' : 'accepted'),
        evidenceId,
      },
    },
  });
  return { evidence, feedback };
}

export function applyRecipes(root, drafts, options) {
  const receipts = [];
  for (const draft of drafts) {
    receipts.push(appendV3(root, draft, options));
  }
  return receipts;
}

export { sha };
