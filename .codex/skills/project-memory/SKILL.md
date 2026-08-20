---
name: project-memory
description: Inspect, initialize, validate, diagnose, and checkpoint bounded, source-backed project continuity across fresh chats. Use at the start of nontrivial repository tasks to inspect durable goals, boundaries, active work, validation age, source drift, and Git drift; use at task close only when the coordinating agent must checkpoint material durable facts.
---

# Project Memory

Treat memory as a navigation aid, never as the source of truth. Agent words are not evidence. Only the user may accept or reject a result.

Install, update, uninstall: [installation.md](references/installation.md). Nontrivial implementation loop: [project-execution.md](references/project-execution.md).

## Inspect at task start

Resolve the bundled `scripts/project-memory.mjs` in the installed skill. The literal project-local path works only when the current directory is the repository top-level:

```bash
node .codex/skills/project-memory/scripts/project-memory.mjs inspect
node .codex/skills/project-memory/scripts/project-memory.mjs inspect ready --json
node .codex/skills/project-memory/scripts/project-memory.mjs doctor
```

From a subdirectory or a global install, invoke that same script through a caller-resolved or absolute helper path. Below, `path/to/project-memory/scripts/project-memory.mjs` denotes that path. The helper discovers the target repository top-level from the current directory; optional `--root` must name that exact top-level. Storage is always `<repo>/.codex/project-memory`, never the skill install directory.

Verify relevant claims against current sources, Git, and the environment. Historical validation is unverified until rerun. Preserve unrelated WIP. If `inspect ready` reports `plan.missing`, stop assigning. `interview.offered` is always `false`; do not invent requirements.

`inspect`, `inspect ready`, and `inspect wave` are read-only. They do not rewrite `CURRENT.json`. Use `rebuild` only to repair a missing, stale, or invalid projection. Freshness is recomputed from live Git and evidence.

Read [schema.md](references/schema.md) before v1 snapshot data and [security-workflow.md](references/security-workflow.md) before a checkpoint or lock diagnosis. Machine schema: [snapshot-v1.schema.json](references/snapshot-v1.schema.json).

## Bootstrap

Preferred v3. `init` refuses an already initialized store. Skip it when `doctor` already reports `store=v3`.

```bash
node path/to/project-memory/scripts/project-memory.mjs init --schema 3 --file path/to/init-v3.template.json
```

v1 compatibility (generic source-less snapshot): `init` with no `--schema`, then `snapshot template`, `source hash`, `lint`, and `checkpoint --dry-run`. Template: [init-v3.template.json](assets/init-v3.template.json). Empty `sourceRefs` may exist before the first commit; source refs require a committed `HEAD`.

## v3 recipes

Do not hand-write a 40-field event for ordinary work. `--as` is actor **kind**. `--actor-id` and `--run-id` are the writer identity. Omitting them defaults to `actor-<kind>` and `run-cli`; those defaults are not independent identities and cannot self-verify. `record assign` requires `--assignee` for the owned actor; writer `--actor-id` is not the assignee.

```bash
node path/to/project-memory/scripts/project-memory.mjs record task --title "Name the work" --priority core --class function
node path/to/project-memory/scripts/project-memory.mjs record assign --task <id> --assignee <actor-id> --as coordinator --actor-id <writer-id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record start --approach "One sentence" --as subagent --actor-id <id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record evidence --expected "check passes" --actual "exit 0" --kind command --exit-code 0
node path/to/project-memory/scripts/project-memory.mjs record accept --as user --result <id>
node path/to/project-memory/scripts/project-memory.mjs record reject --as user --result <id> --next "Different next step"
```

`record evidence` without `--exit-code` is `agent_report` and does not authorize `succeeded`. Authorizing path: `--kind command|test` with `--exit-code 0`. `accept`/`reject` require `--as user`. `record reject` requires `--next` and records a linked NextAction; do not invent evidence or acceptance. Graphify is optional and never authorizes truth. Read-only, trivial, and no-op tasks must not write memory.

## Coordinator protocol

Project Memory is the truth, history, and quality loop. A Coordinator is an optional execution loop and launches nothing. Memory does not start processes, daemons, network clients, or interviews. There is no top-level `coordinate` command. Coordinator does not edit `HISTORY.ndjson` or `CURRENT.json` except through this helper.

```bash
node path/to/project-memory/scripts/project-memory.mjs inspect ready --json
node path/to/project-memory/scripts/project-memory.mjs inspect wave --json
node path/to/project-memory/scripts/project-memory.mjs record packet --task <id>
node path/to/project-memory/scripts/project-memory.mjs record report --execution partial
node path/to/project-memory/scripts/project-memory.mjs record verify --as subagent --actor-id <verifier-id> --run-id <verifier-run> --result <id> --found 1 --executed 1 --passed 1 --failed 0
node path/to/project-memory/scripts/project-memory.mjs record release --assignment <id>
```

Independent verify needs a different `actorId` **and** `runId` plus explicit `--failed`. Assignment is not completion. Attempt/`report` is not evidence. `succeeded` is not verified. Verification is not freshness. Freshness is not user acceptance. A historical PASS is not current.

Details: [project-execution.md](references/project-execution.md), [coordination.md](references/coordination.md), [task-accumulator.md](references/task-accumulator.md), [scheduling.md](references/scheduling.md), [context-rollover.md](references/context-rollover.md), [verification-swarm.md](references/verification-swarm.md).

## Close a v1 store (compatibility)

Only the coordinating/main agent may checkpoint a v1 store, and only for durable material facts. Prefer v3 recipes for new work.

```bash
node path/to/project-memory/scripts/project-memory.mjs checkpoint --file <snapshot.json>
```

Never paste secrets, PII, raw records, raw diffs, or command output into a snapshot. The helper rejects structural violations and some detectable patterns; it does not sanitize input or prove safety.

`HISTORY.ndjson` is the authoritative append-only journal. `CURRENT.json` is a disposable projection: read-only commands derive state from the journal and report a missing, stale, or invalid projection without rewriting it. `rebuild` holds the exclusive lock and repairs the projection.

Mutating commands refuse linked worktrees. Public v1 uses one linear journal in the primary worktree.

## Diagnose

First-use-safe on an installed skill. These commands do not require `npm ci` or ajv:

```bash
node path/to/project-memory/scripts/project-memory.mjs validate
node path/to/project-memory/scripts/project-memory.mjs doctor
node path/to/project-memory/scripts/project-memory.mjs history --tail 10
```

Do not edit the store by hand. A lock conflict requires the stale-lock operator workflow; never delete it silently. Use `--version` to identify the helper.

The ajv-backed full suite (`npm test`, `npm run check`) is canonical-repo-dev-only after `npm ci --ignore-scripts`. It is not a first-use Diagnose command on an installed skill.
