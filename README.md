# Project Memory

Project Memory is an unofficial Codex Skill for bounded, evidence-sensitive project continuity across fresh chats. It keeps a small, checkable record next to the repository — goals, tasks, attempts, evidence, failures, and drift — and treats that record as navigation, not authority. Agent words are not evidence. Only the user may accept or reject a result.

A Coordinator is optional. It is a scheduling, packet, and verification protocol: it reads ready work and records packets, assignments, and independent verification. It is not a daemon, process runner, network client, or interview, and it launches nothing. There is no top-level `coordinate` command.

Anyone may download, install, use, modify, and redistribute this repository and Skill under the [MIT License](LICENSE). `package.json` stays `"private": true` so the package cannot be accidentally published to npm; distribution is GitHub, not the npm registry.

Публичная установка, использование, изменение и распространение с GitHub разрешены лицензией [MIT](LICENSE). `private: true` — только защита от публикации в npm.

This is not a release, not “ready”, and not affiliated with OpenAI.

Command marks: `[syntax]` = verified against the official installer source or helper usage/source. `[not executed]` = not run in a temp env. Remote GitHub install was **not** executed. Do not treat this as `REMOTE_INSTALL_VERIFIED`.

Literal `.codex/...` helper paths assume the current directory is the target Git repository top-level. From a subdirectory or a global install, pass the caller-resolved helper path. Optional `--root` must name that exact top-level.

## What it is

A new chat starts almost blank. Memory is not a substitute for sources, Git, or a rerun.

- Preferred writes are v3 recipes (`record …`). v1 `checkpoint` remains a compatibility path for a v1 store.
- `HISTORY.ndjson` is the authoritative append-only journal. `CURRENT.json` is a replaceable projection. `inspect ready` / `inspect wave` are read-only and do not repair it; `rebuild` is the projection-repair seam.
- Attempt/`report` is not evidence. Agent words are not evidence. Only the user may accept or reject a result (`--as user`).
- Graphify is optional. A Coordinator process is optional and launches nothing. There is no daemon, network client, interview, or top-level `coordinate` command.

This public package contains no real project memory, application sources, or user data. Runtime store: `<repo>/.codex/project-memory`. Skill files: `%CODEX_HOME%\skills\project-memory` after a global install (default `CODEX_HOME=%USERPROFILE%\.codex`). The npm package identity is `1.0.0`; helper `--version` prints `project-memory 2.0.0`. That split is the repository package vs the skill/helper contract — not a 1.0.0 product release and not user acceptance. User acceptance for this repository remains pending.

Details: [SKILL.md](.codex/skills/project-memory/SKILL.md), [installation.md](.codex/skills/project-memory/references/installation.md), [project-execution.md](.codex/skills/project-memory/references/project-execution.md).

Project sources, evidence, and user decisions enter Project Memory through validated recipes. The append-only journal is authoritative; `CURRENT.json` is a rebuildable projection. The optional Coordinator reads derived state and records packets, waves, and verification requests. It is not a daemon and launches nothing. Executors run outside the protocol and return through the same write path.

## Install from GitHub

Requires Git, Node.js `>=22 <25`, and the official Codex skill-installer already present under `%USERPROFILE%\.codex\skills\.system\skill-installer`.

Default `--ref main` is the older published **v1** tree, not this vNext work. Pass an explicit git ref that actually exists on GitHub. Unpushed local WIP is not installed by `--ref main`. Do not use `--url` with a slash-containing branch name (the URL parser takes only the first path segment). The installer aborts if the destination exists and leaves that directory unchanged. No `--force`. No backup. `SKILL.md` must exist in the skill directory. Do not copy a consumer or global skill tree back into this repository.

```text
python "%USERPROFILE%\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py" --repo Altarnik88/codex-project-memory-skill --path .codex/skills/project-memory --ref <git-ref>
```

`[syntax]` against local official installer source. `[not executed]`

After install, restart Codex (or start a new session) so `$project-memory` is rediscovered. Discovery is session-start, not a live watch.

Fallback when the installer cannot run: copy `.codex/skills/project-memory` into the destination only if that directory is absent. See [installation.md](.codex/skills/project-memory/references/installation.md). Public GitHub clone, install, and use are permitted by the [MIT License](LICENSE).

## Update

Remove **only** the installed skill directory, then reinstall with the intended `--ref`. Restart Codex after the new copy is in place.

```powershell
Remove-Item -Recurse -Force (Join-Path ($env:CODEX_HOME) 'skills\project-memory')
# if CODEX_HOME is unset: Join-Path $env:USERPROFILE '.codex\skills\project-memory'
```

```bash
rm -rf "${CODEX_HOME:-$HOME/.codex}/skills/project-memory"
```

`[syntax]` against installer abort-if-exists. `[executed in temp CODEX_HOME]` for dest-exists refuse of a temp skill copy.

Do not delete `<repo>/.codex/project-memory`.

## Uninstall

Delete only `%CODEX_HOME%\skills\project-memory` (default `%USERPROFILE%\.codex\skills\project-memory`). Never delete the consumer store `<repo>/.codex/project-memory`. A project-local skill copy at `<repo>/.codex/skills/project-memory` is separate from the store.

```powershell
Remove-Item -Recurse -Force (Join-Path ($env:CODEX_HOME) 'skills\project-memory')
# if CODEX_HOME is unset: Join-Path $env:USERPROFILE '.codex\skills\project-memory'
```

```bash
rm -rf "${CODEX_HOME:-$HOME/.codex}/skills/project-memory"
```

`[syntax]` against installer dest path. `[not executed]`

## First use

From the **target** Git worktree, after install and a Codex restart. Skip writes for read-only, trivial, or no-op tasks.

```bash
node "%USERPROFILE%\.codex\skills\project-memory\scripts\project-memory.mjs" doctor
```

`[syntax]` against helper usage/source. `[not executed]`

- Uninitialized: `doctor` reports `journal=uninitialized` and does not create a store. Then `init --schema 3 --file` with the bundled `assets/init-v3.template.json`.
- Already initialized: `doctor` reports `store=v3`. Do not `init` again.
- `init` refuses an initialized store (no-effect).

```bash
node "%USERPROFILE%\.codex\skills\project-memory\scripts\project-memory.mjs" inspect
node "%USERPROFILE%\.codex\skills\project-memory\scripts\project-memory.mjs" inspect ready --json
```

If `inspect ready` reports `plan.missing`, stop assigning; the helper does not interview. Core work: `record task --title "…" --priority core --class function`. Omitting `--class` stays `unclassified` and is not ready. `--as` is actor kind; `--actor-id` and `--run-id` are the writer (defaults `actor-<kind>` / `run-cli` cannot self-verify). `record assign` requires `--assignee`.

v1 compatibility: `init` without `--schema` still writes a generic source-less snapshot. Prefer v3 recipes. Implementation loop: [project-execution.md](.codex/skills/project-memory/references/project-execution.md).

A task moves through plan → packet → assignment → attempt → report → independent verification → live freshness → user acceptance. Each transition is a guarded write. A rejected transition leaves the journal and projection unchanged. Context rollover starts a new actor, run, and attempt.

## Existing initialized project

Do not `init` again. Start with `inspect` / `inspect ready`. Continue only from the ready set. Stop assigning when `plan.missing` is nonempty. Mutating commands refuse linked worktrees.

```bash
node path/to/project-memory/scripts/project-memory.mjs inspect
node path/to/project-memory/scripts/project-memory.mjs inspect ready --json
node path/to/project-memory/scripts/project-memory.mjs validate
```

`[syntax]` `[executed in temp CODEX_HOME]` for inspect / inspect ready; helper `validate` not re-run in this package task.

## Safety boundaries

- Do not store secrets, tokens, PII, raw diffs, logs, stdout/stderr, or absolute paths.
- `validate` checks journal/chain/projection/path safety. It is not a secret scanner, DLP, or proof that content is safe.
- The helper is not tamper-proof, not a backup, and not an authorization system.
- Successful `lint`, dry-run, or `validate` does not prove safety. Historical PASS is a dated fact until rerun.
- Lock conflicts: never delete a lock silently. Follow [security-workflow.md](.codex/skills/project-memory/references/security-workflow.md).
- Uninstall/update never touch the consumer store.

## Verification vs freshness vs acceptance

These axes are independent:

| Axis | Meaning |
|------|---------|
| Attempt / report | `record start` / `record report` are not evidence |
| Execution | What the Attempt/Result claims happened (`succeeded` needs authorizing `command`/`test` evidence) |
| Verification | Independent check by a different `actorId` **and** `runId`; `record verify` requires `--failed` |
| Freshness | Live recomputation from Git HEAD, dirty worktree, and evidence; a historical PASS is not a current PASS |
| Acceptance | Only `record accept --as user` / `record reject --as user --next "…"`; stays `pending` otherwise |

`record evidence` without `--exit-code` is `agent_report` and does not authorize `succeeded`. Authorizing path: `--kind command|test --exit-code 0`. Graphify never authorizes truth. Executor `record report` is not evidence. `inspect ready` / `inspect wave` do not repair `CURRENT.json`.

`inspect wave` is read-only. The Coordinator derives a ready pool, isolates overlapping ownership, batches 2–4 compatible tasks, and keeps XL unassigned. It only plans and records; external agents execute.

## Troubleshooting

- **Installer: destination already exists** — remove only `%CODEX_HOME%\skills\project-memory`, then reinstall. No `--force`.
- **Skill not listed after install** — restart Codex or open a new session.
- **`--url` with a branch like `feat/foo`** — ref becomes `feat`. Use `--repo` + `--path` + `--ref`.
- **`--ref main` installed old behavior** — that default is published v1, not this vNext work. Unpushed WIP is not on GitHub.
- **`current location is not inside a Git worktree`** — run from the target repo; `--root` must be that top-level.
- **`authoritative HISTORY.ndjson is missing` / `journal=uninitialized`** — store not initialized. Use `init` only for a new store.
- **`inspect ready` `plan.missing`** — stop assigning. Supply Project, Goal, Criteria, and tasks. No interview mode.
- **`--actor-id` / `--run-id` / `--assignee` / `--kind` / `--exit-code` / `--next` / `--class`** — supported public flags. `--as` is kind only. `--assignee` is the owned actor on `record assign`; writer `--actor-id` is not the assignee. Distinct `--actor-id` and `--run-id` are required for independent verification; omitted they default to `actor-<kind>` / `run-cli` and cannot self-verify. `--kind command|test --exit-code 0` is the authorizing evidence path; without `--exit-code` the record is `agent_report`. `record reject --as user` requires `--next` and links a NextAction. `--class` is valid only on `record task`; omitting it stays `unclassified`.
- **Lock conflict** — operator recovery in the security workflow; then `doctor`, `validate`, dry-run.
- **Linked worktree mutation refused** — write only from the primary worktree.
- **8 MiB v1 journal** — v1 fail-closed; no automatic rollover.

## Development checks

Canonical development repo only, after `npm ci --ignore-scripts`. This is the ajv-backed full suite, not first-use Diagnose on an installed skill. `npm run check` runs validate, skill tests, package tests (including PKG-014 local stub dest-exists smoke), and `test:forward` (FWD-000/FWD-001). PKG-014 is not remote GitHub install proof.

```bash
npm ci --ignore-scripts
npm run check
npm run audit:dev
```

`[syntax]` against `package.json`. `[not executed]` in this documentation task.

For isolated installer tests, set `CODEX_HOME` to a temp directory; see [installation.md](.codex/skills/project-memory/references/installation.md). Never commit a runtime `.codex/project-memory/` store.

## License and status

The repository and Skill are public under the [MIT License](LICENSE). Anyone may download, install, use, modify, and redistribute them. `package.json` `"private": true` is npm accidental-publish protection; this package is GitHub-distributed and is not published to the npm registry.

This is an unofficial community project. It is not affiliated with, endorsed by, or supported by OpenAI. “Codex” and “OpenAI” are used only to describe compatibility.

## English summary

Project Memory is bounded, evidence-sensitive project continuity across fresh Codex chats. Coordinator is an optional scheduling/packet/verification protocol, not a daemon or process runner. Install with the official skill-installer (`--repo Altarnik88/codex-project-memory-skill --path .codex/skills/project-memory --ref <git-ref>`); default `--ref main` is older v1 and does not contain unpushed WIP. Restart Codex, then `doctor` and `inspect` / `inspect ready` from the target worktree. Prefer v3 recipes. Treat memory as navigation: `validate` checks structure, `inspect` reports live Git drift, verification/freshness/acceptance stay separate, and only `--as user` accepts. MIT permits public GitHub install and use; see [LICENSE](LICENSE). This tree is not a verified remote install or a “ready” release. User acceptance remains pending.
