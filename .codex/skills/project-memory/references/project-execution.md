# Project execution

Use this loop only for nontrivial implementation. Read-only queries, trivial edits, and no-ops inspect (or do nothing) and must not write memory.

Preferred store is schema v3 recipes. v1 `checkpoint` is compatibility for a v1 store only; see SKILL.md.

Identity: `--as` is actor **kind**. `--actor-id` and `--run-id` are the writer. Omit them and the helper still uses `actor-<kind>` and `run-cli`. Those defaults are not independent identities and cannot self-verify. `record assign --assignee` names the owned actor; the writer identity is separate.

## Truth axes

These axes are independent. None is computed from another `status` string.

| Axis | Meaning |
|------|---------|
| Attempt / report | `record start` opens a new Attempt. `record report` writes `attempt.reported`. That is not evidence. |
| Evidence | `record evidence` without `--exit-code` is `agent_report` (`authorizing: false`). Authorizing path: `--kind command` or `--kind test` with `--exit-code 0`. |
| Execution | Result `succeeded` requires at least one linked authorizing `command` or `test`. `succeeded` is not verification. |
| Verification | Independent `record verify` by a different `actorId` **and** `runId`, with explicit `--found --executed --passed --failed`. Passed is not freshness. |
| Freshness | Recomputed at inspect from live Git (HEAD, dirty worktree) and evidence. A historical PASS is not a current PASS. |
| Acceptance | Only `record accept --as user` / `record reject --as user --next "…"`. Stays `pending` otherwise. Fresh verified work is not accepted. |

Graphify is optional and never authorizes truth. A Coordinator process is optional and launches nothing. There is no daemon, network client, interview mode, or top-level `coordinate` command.

## Loop

After installation, resolve the installed helper, then:

Inspect + doctor → init v3 **only if** uninitialized → `record task --priority core --class function` (omitting `--class` stays `unclassified` and is not ready) → `inspect ready` → register agents if needed → packet → assign with `--assignee` plus writer `--actor-id`/`--run-id` → start → report → authorizing command/test evidence → result → independent verify with honest counts → context rollover / read-only `handoff` / new actor / new Attempt → release a still-held assignment → explicit user acceptance (`--as user` only).

Assignment is not completion. Attempt success is not verification. Verification is not freshness. Freshness is not user acceptance.

## Resolve the installed helper

Invoke the bundled `scripts/project-memory.mjs` from the installed skill. Global default:

```bash
node "%USERPROFILE%\.codex\skills\project-memory\scripts\project-memory.mjs" --version
```

A project-local copy is `.codex/skills/project-memory/scripts/project-memory.mjs` only when the current directory is the repository top-level. From a subdirectory, pass the caller-resolved path. Optional `--root` must name that exact top-level. The skill directory is not a project root and must not receive a runtime store.

Below, `path/to/project-memory/scripts/project-memory.mjs` denotes that resolved helper. The v3 template is `assets/init-v3.template.json` next to it.

## Start of a nontrivial task

```bash
node path/to/project-memory/scripts/project-memory.mjs doctor
node path/to/project-memory/scripts/project-memory.mjs inspect
node path/to/project-memory/scripts/project-memory.mjs inspect ready --json
```

1. Treat the output as a map. Re-check live sources, Git, and the environment.
2. `doctor` on an uninitialized store reports `journal=uninitialized` / `projection=missing` and does **not** create a store.
3. `init` only when the store is uninitialized. It refuses an initialized store and leaves the journal unchanged.
4. If `plan.missing` is nonempty, **stop assigning**. Supply Project, Goal, Criteria, and TaskAccumulator through authorized writes. `interview.offered` is always `false`.
5. Claim only authorized paths. Preserve unrelated WIP.

`inspect`, `inspect ready`, and `inspect wave` stay read-only: journal bytes, projection bytes, sequence, and lock presence must not change. They do not repair `CURRENT.json`. If `doctor` reports `projection=missing`, `stale`, or `invalid`, run `rebuild` (exclusive lock). That is the projection-repair seam, not a side effect of inspect.

Live Git freshness: inspect recomputes freshness from the current HEAD and dirty worktree. A stored PASS, a recorded `commit`, or a previous `inspect ready` value is not proof that evidence is still fresh.

## New project

Need Git, Node.js `>=22 <25`, and an empty store.

```bash
node path/to/project-memory/scripts/project-memory.mjs doctor
node path/to/project-memory/scripts/project-memory.mjs init --schema 3 --file path/to/init-v3.template.json
node path/to/project-memory/scripts/project-memory.mjs inspect
node path/to/project-memory/scripts/project-memory.mjs inspect ready --json
```

The v3 template must already name a user-backed final goal and at least one criterion. After init, `inspect ready` still reports `plan.missing` including `taskAccumulator` until `record task`. Stop assigning until the plan is sufficient.

v1 compatibility for a new store: `init` with no `--schema` writes a generic source-less snapshot. Prefer v3.

## Existing project

Do not `init` again. Run `inspect` / `inspect ready`. Continue from the ready set, or stop if `plan.missing` is nonempty. Linked worktrees may read; mutating commands refuse them.

## Read-only query (no writes)

Allowed: `inspect`, `inspect ready`, `inspect wave`, `handoff`, `history`, `validate`, `doctor`.

Do not `record`, `checkpoint`, `rebuild`, `init`, or `migrate`. Do not create packets, assignments, attempts, evidence, or results. `rebuild` is a repair write, not a query.

## TaskAccumulator item

```bash
node path/to/project-memory/scripts/project-memory.mjs record task --title "Name the work" --priority core --size S --class function --as coordinator --actor-id <id> --run-id <run>
```

`record task` writes a classified TaskAccumulator item. `--class` is valid only on this recipe. Omitting it persists `unclassified` and `inspect ready` excludes the task until Build-First allows it. First-use core work must pass `--class function` (or `connector` / `blocker` / `handoff`). Unknown `--class` values are rejected with no journal effect. `documentation`, `tests`, `plugin`, and `cosmetic` stay blocked until a succeeded authorizing `core` `function` or `connector` result exists. Architecture, migration, and security classes stay isolated packets.

If `inspect ready` still reports `plan.missing`, stop. Empty ready is not permission to invent tasks.

## Agent registration

Independent verify and `record assign --assignee` require a registered capability-eligible actor. If the registry is empty, persist `agent.registered` drafts with `record --file` before assigning or verifying. Unknown fields and secret, credential, billing, or environment keys are rejected.

## Packet and assignment

```bash
node path/to/project-memory/scripts/project-memory.mjs inspect wave --json
node path/to/project-memory/scripts/project-memory.mjs record packet --task <id> --as coordinator --actor-id <writer-id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record assign --task <id> --assignee <executor-id> --as coordinator --actor-id <writer-id> --run-id <run>
```

`--assignee` is the owned actor. `--actor-id` / `--run-id` identify the writer of the assignment event. Passing only `--actor-id` does not assign that actor. Invalid, overlapping, or unregistered assigns are no-effect: nonempty stderr, empty stdout, unchanged journal.

Assignments are journal events with a generation token. Wall-clock expiry does not free a lease. Release explicitly while the assignment is still `held`:

```bash
node path/to/project-memory/scripts/project-memory.mjs record release --assignment <id>
```

A `context_handoff` also ends a still-held lease (`handed_off`). After that, `record release` of the same assignment is stale and no-effect. There is no assignment daemon.

## Attempt, report, evidence, result

Each Attempt is immutable. `record start` always starts a **new** Attempt (ordinal increases). After failure, partial handoff, or actor replacement, do not resume the old Attempt.

```bash
node path/to/project-memory/scripts/project-memory.mjs record start --task <id> --approach "One sentence" --as subagent --actor-id <id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record report --execution partial --as subagent --actor-id <id> --run-id <run>
```

`record report` writes `attempt.reported` and is never authorizing. `--execution partial` keeps the work unfinished.

`record evidence` without `--exit-code` is `agent_report` and does not authorize `succeeded`. Nonzero `--exit-code` is a failed observation, not success. Graphify receipts, `user_message`, and executor `report` cannot authorize.

Authorizing path:

```bash
node path/to/project-memory/scripts/project-memory.mjs record evidence --expected "check passes" --actual "exit 0" --kind command --exit-code 0 --as subagent --actor-id <id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record evidence --expected "tests pass" --actual "exit 0" --kind test --exit-code 0 --as subagent --actor-id <id> --run-id <run>
node path/to/project-memory/scripts/project-memory.mjs record result --expected "check passes" --actual "what happened" --as subagent --actor-id <id> --run-id <run>
```

Default result execution is `succeeded` and is rejected without authorizing evidence (no-effect). Use `--execution partial` or `record fail` when the work is not done. Result `acceptance` stays `pending` until the user accepts. `verification` stays `unverified` until an independent verifier records counts.

## Independent verification

After a Result exists, a **different** registered actor that is capability-eligible for the task/risk records verification. Verifier `actorId` **and** `runId` must both differ from the Result actor and the Attempt owner. Prefer a different model family when eligible; family difference is not evidence.

```bash
node path/to/project-memory/scripts/project-memory.mjs record verify --as subagent --actor-id <verifier-id> --run-id <verifier-run> --result <id> --found 1 --executed 1 --passed 1 --failed 0
```

`--failed` is required. Pass the real counts; do not invent a successful set. A pass needs `found >= 1`, `executed >= 1`, `passed >= 1`, and `failed === 0`. Same actor or same run is rejected with no journal effect. Details: [verification-swarm.md](verification-swarm.md).

Passed verification does not freeze freshness. Dirty the worktree or move HEAD and `inspect ready` will recompute; the inspect itself still writes nothing.

## Failure and retry

```bash
node path/to/project-memory/scripts/project-memory.mjs record fail --why "what broke" --impact "what is stuck" --next "different next step"
```

Failure records symptom, impact, lesson, and a next action. Retry is a **new** Attempt with a different approach/hypothesis. Do not hide failed verification behind `succeeded` execution.

## Context rollover and handoff

Do not wait for a full context window. Stop assigning at a trustworthy 65% used ratio, or after one complex / one medium / 2–4 small packets. Finish a safe atomic step, record evidence or `partial`, release if the assignment is still held, then:

```bash
node path/to/project-memory/scripts/project-memory.mjs record context --next "Exact next step"
node path/to/project-memory/scripts/project-memory.mjs handoff
node path/to/project-memory/scripts/project-memory.mjs record start --task <id> --approach "Different next step" --as subagent --actor-id <new-id> --run-id <new-run>
```

`handoff` itself is read-only. The successor must not inherit or close the previous Attempt. `record start` after a partial handoff needs explicit `--task`. Continue with a new `--actor-id` and `--run-id`. See [context-rollover.md](context-rollover.md).

## Explicit user acceptance

Only `--as user` may accept or reject:

```bash
node path/to/project-memory/scripts/project-memory.mjs record accept --as user --result <id>
node path/to/project-memory/scripts/project-memory.mjs record reject --as user --result <id> --next "Different next step"
```

`record reject` requires `--next` and atomically records a NextAction linked from the rejected feedback. Coordinator and subagent acceptance or rejection are unauthorized no-effect writes. Passed verification does not accept. Fresh evidence does not accept. This development repository's user acceptance remains pending; do not invent it.

## Single-agent vs multi-agent

One actor may inspect, take one ready task, assign with `--assignee` pointing at itself, start one Attempt, implement, and record evidence/result. It still cannot independently verify its own Result, and it cannot accept work.

If the same CLI defaults (`actor-coordinator` / `run-cli`) would be reused, the run is not independent. Pass distinct `--actor-id` and `--run-id`, or write a complete `record --file` draft.

Coordinator (optional process; Memory does not start it) reads `inspect ready` / `inspect wave`, records packets and assigns with `--assignee`, and does not launch a verifier process. Executors `record start`, implement, record evidence/result/`fail`/`report`. File ownership stays in the assignment; do not overlap held paths.

## Ready set

A task is ready only under the rules in [scheduling.md](scheduling.md): dependencies succeeded or superseded, not blocked, not cyclic, not already held, no path-ownership collision, Build-First phase allows it, not `XL`, priority not `backlog`, and some eligible agent if a registry is supplied.

`inspect ready` reports `plan.sufficient`, `plan.missing`, `availableTasks`, `interview.offered=false`, `userAcceptance`, `graphifyRequired=false`, and `daemon=false`. Missing `project`, `goal`, `criteria`, or `taskAccumulator` means **stop assigning**.
