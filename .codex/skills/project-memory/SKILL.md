---
name: project-memory
description: Inspect, initialize, validate, diagnose, and checkpoint bounded, source-backed project continuity across fresh chats. Use at the start of nontrivial repository tasks to inspect durable goals, boundaries, active work, validation age, source drift, and Git drift; use at task close only when the coordinating agent must checkpoint material durable facts.
---

# Project Memory

Treat memory as a navigation aid, never as the source of truth.

## Inspect at task start

Resolve the bundled `scripts/project-memory.mjs` in the installed skill. The literal project-local path works only when the current directory is the repository top-level:

```bash
node .codex/skills/project-memory/scripts/project-memory.mjs inspect
node .codex/skills/project-memory/scripts/project-memory.mjs doctor
```

From a repository subdirectory or a global installation, invoke the same script through a caller-resolved or absolute helper path. In the commands below, `path/to/project-memory/scripts/project-memory.mjs` denotes that resolved path. The helper discovers the target repository top-level from the current directory; `--root` is optional and must name that exact top-level. It never defaults storage to the skill installation directory.

Verify relevant claims against current sources, Git state, and the actual environment. Historical validation remains unverified until rerun. Preserve unrelated WIP and claim only authorized task paths.

Read [schema.md](references/schema.md) before preparing data and [security-workflow.md](references/security-workflow.md) before a checkpoint or lock diagnosis. The machine schema is [snapshot-v1.schema.json](references/snapshot-v1.schema.json).

## Bootstrap safely

```bash
node path/to/project-memory/scripts/project-memory.mjs init
node path/to/project-memory/scripts/project-memory.mjs snapshot template
node path/to/project-memory/scripts/project-memory.mjs source hash <repo-relative-path>
node path/to/project-memory/scripts/project-memory.mjs lint --file <snapshot.json>
node path/to/project-memory/scripts/project-memory.mjs checkpoint --dry-run --file <snapshot.json>
```

`init` writes a generic source-less first snapshot and refuses an initialized store. It can run before the first commit because empty `sourceRefs` need no `HEAD`; source refs require a committed `HEAD`. The bundled template is [snapshot-v1.template.json](assets/snapshot-v1.template.json). `source hash` accepts Windows separators but emits canonical forward-slash paths.

## Close a task

Only the coordinating/main agent may checkpoint. Do so only when the task produced durable, material context that will help a fresh chat. Read-only, trivial, no-op, and inconclusive tasks must not write memory.

Prepare a complete bounded JSON snapshot and run one of:

```bash
node path/to/project-memory/scripts/project-memory.mjs checkpoint --file <snapshot.json>
node path/to/project-memory/scripts/project-memory.mjs checkpoint --stdin < <snapshot.json>
```

Never paste secrets, PII, raw records, raw diffs, or command output into a snapshot. These are prohibited by policy. The helper rejects structural violations and some detectable patterns; it does not sanitize input or prove that a snapshot is safe.

`HISTORY.ndjson` is the authoritative append-only journal. `CURRENT.json` is a disposable projection: read-only commands derive the latest state from the journal and report a missing, stale, or invalid projection without rewriting it. A later checkpoint reconciles the projection while holding the exclusive lock.

Mutating commands refuse linked worktrees. Public v1 uses one linear journal in the primary worktree; it does not merge divergent journals, and union merge drivers are unsafe for hash-chained NDJSON.

## Diagnose

```bash
node path/to/project-memory/scripts/project-memory.mjs validate
node path/to/project-memory/scripts/project-memory.mjs doctor
node path/to/project-memory/scripts/project-memory.mjs history --tail 10
node path/to/project-memory/scripts/test-project-memory.mjs
```

Run the direct test command after changing the helper, schema, policy, or template. Do not manually edit the store. A lock conflict requires the stale-lock operator workflow in the security reference; never delete it silently. Use `--version` to identify the helper.
