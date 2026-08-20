## Project memory

- At the start of every nontrivial repository task, invoke `$project-memory` and run read-only `inspect` (v3: also `inspect ready`) before substantive work. `inspect ready` / `inspect wave` do not write or repair the projection.
- Treat memory as navigation, not authority: verify relevant claims against current sources, Git state, and the actual environment. Freshness is live Git plus evidence; a historical PASS is not current.
- If `inspect ready` reports `plan.missing`, stop assigning. Do not interview and do not invent requirements.
- Prefer v3 recipes for implementation. Core work: `record task --title "…" --priority core --class function`. Omitting `--class` stays unclassified and is not ready. `--as` is actor kind; `--actor-id` and `--run-id` are the writer. `record assign` requires `--assignee` for the owned actor. Defaults `actor-<kind>` / `run-cli` cannot self-verify.
- Attempt/`report` is not evidence. `record evidence` without `--exit-code` is `agent_report` and does not authorize `succeeded`. Authorizing path: `--kind command|test --exit-code 0`. Independent verify needs a different actorId and runId and explicit `--failed`.
- Only `--as user` may accept or reject a result. `record reject` requires `--next` and links a NextAction. Coordinator acceptance is rejected. Read-only, trivial, no-op, and inconclusive tasks must not write memory.
- v1 compatibility: only the coordinating/main agent may checkpoint a v1 store at close of truly durable work.
- After a write, run `validate` and `inspect`. Follow the bundled security workflow for any lock or recovery issue; never delete a lock silently.
- Full install and implementation loop: skill `references/installation.md` and `references/project-execution.md`.
