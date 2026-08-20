# Installation

This Skill is MIT-licensed. Anyone may download, install, use, modify, and redistribute it; the repository root [LICENSE](../../../../LICENSE) is the grant. `package.json` `"private": true` is npm accidental-publish protection; distribution is GitHub, not the npm registry.

Marks: `[syntax]` = verified against the official installer source or helper usage/source. `[not executed]` = not run in a temp env. Remote GitHub install was **not** executed here. Do not treat this as `REMOTE_INSTALL_VERIFIED`. PKG-014 is only a local stub official-installer dest-exists smoke. This unpublished vNext tree is not a release and is not what `--ref main` installs.

## Official installer (preferred)

Syntax verified against the official installer at `%USERPROFILE%\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py` (POSIX: `$HOME/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py`; argparse `--repo` / `--path` / `--ref`; default dest `$CODEX_HOME/skills/<basename>`; abort if dest exists; `SKILL.md` required). Not remotely executed.

Default `CODEX_HOME` is `%USERPROFILE%\.codex` (POSIX: `~/.codex`). Destination is `%CODEX_HOME%\skills\project-memory`.

```text
python "%USERPROFILE%\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py" --repo Altarnik88/codex-project-memory-skill --path .codex/skills/project-memory --ref <git-ref>
```

`[syntax]` `[not executed]`

- There is no `--force` and no backup. If the destination exists, the installer aborts and leaves that directory unchanged.
- Do not use `--url` with a slash-containing branch name: the URL ref parser takes only the first path segment (`tree/feat/foo/...` becomes ref `feat`).
- Default `--ref main` is the older published **v1** tree, not this vNext work. Pass an explicit git ref for a branch or commit that actually contains the files you want. Unpushed local WIP is not available from GitHub.
- `--name` and `--dest` exist on the installer; ordinary installs should keep the default skill name `project-memory`.

Do not copy a consumer repository skill tree or a global install back into the development source. Those copies are execution or distribution links, not editable sources.

After install, restart Codex (or start a new session) so `$project-memory` is rediscovered. Discovery is session-start, not a live watch on the skill directory.

Then invoke the helper from the **target Git worktree**, not from the skill directory:

```bash
node "%USERPROFILE%\.codex\skills\project-memory\scripts\project-memory.mjs" --version
```

`[syntax]` against helper usage/source (`project-memory 2.0.0`). `[not executed]` as a post-install check.

The npm package identity is `1.0.0` in `package.json`. Helper `--version` prints `project-memory 2.0.0` (skill/helper contract). That is not a 1.0.0 product release and not user acceptance.

The global skill directory is not the runtime store. The store is always `<repo>/.codex/project-memory`.

## Local path copy (fallback)

Use only when the official installer cannot run. Confirm `.codex/skills/project-memory` is absent in the destination first. Abort if it exists; do not overwrite.

PowerShell, from the target repository top-level:

```powershell
$packageRoot = Resolve-Path 'C:\authorized\path\codex-project-memory-skill'
New-Item -ItemType Directory -Force .codex\skills | Out-Null
Copy-Item -Recurse (Join-Path $packageRoot '.codex\skills\project-memory') .codex\skills\
node .codex\skills\project-memory\scripts\project-memory.mjs doctor
```

POSIX:

```bash
package_root=/authorized/path/codex-project-memory-skill
mkdir -p .codex/skills
cp -R "$package_root/.codex/skills/project-memory" .codex/skills/
node .codex/skills/project-memory/scripts/project-memory.mjs doctor
```

`[syntax]` against existing package docs/source. `[not executed]` for this vNext tree.

Global fallback copy is the same tree into `%USERPROFILE%\.codex\skills\project-memory` (or `$HOME/.codex/skills/project-memory`). Do not overwrite an existing skill directory. Do not copy that destination back into this repository.

## Update

The official installer cannot overwrite. Remove **only** the installed skill directory, then reinstall.

PowerShell:

```powershell
Remove-Item -Recurse -Force (Join-Path $env:CODEX_HOME 'skills\project-memory')
# if CODEX_HOME is unset: Join-Path $env:USERPROFILE '.codex\skills\project-memory'
```

POSIX:

```bash
rm -rf "${CODEX_HOME:-$HOME/.codex}/skills/project-memory"
```

Then rerun the official installer with the intended `--ref`. Restart Codex after the new copy is in place. `[syntax]` against installer abort-if-exists behavior. `[not executed]`

Do not delete `<repo>/.codex/project-memory`. Do not delete other skills.

## Uninstall

Delete only `%CODEX_HOME%\skills\project-memory` (default `%USERPROFILE%\.codex\skills\project-memory`).

```powershell
Remove-Item -Recurse -Force (Join-Path ($env:CODEX_HOME) 'skills\project-memory')
# if CODEX_HOME is unset: Join-Path $env:USERPROFILE '.codex\skills\project-memory'
```

```bash
rm -rf "${CODEX_HOME:-$HOME/.codex}/skills/project-memory"
```

`[syntax]` against installer dest path. `[not executed]`

Never delete the consumer runtime store `<repo>/.codex/project-memory`. Never delete `<repo>/.codex` as a whole. A project-local fallback copy lives at `<repo>/.codex/skills/project-memory`; removing that copy still must not touch `<repo>/.codex/project-memory`.

## Temp `CODEX_HOME` for tests

Point `CODEX_HOME` at an empty temp directory so tests do not touch the real user skill dir. `[syntax]` against installer `_codex_home()`. `[not executed]`

PowerShell:

```powershell
$env:CODEX_HOME = Join-Path $env:TEMP 'codex-pm-skill-test'
New-Item -ItemType Directory -Force $env:CODEX_HOME | Out-Null
python "$env:USERPROFILE\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py" --repo Altarnik88/codex-project-memory-skill --path .codex/skills/project-memory --ref <git-ref>
```

POSIX:

```bash
export CODEX_HOME="$(mktemp -d)"
python "$HOME/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py" --repo Altarnik88/codex-project-memory-skill --path .codex/skills/project-memory --ref <git-ref>
```

Remove that temp `CODEX_HOME` after the test. Do not use it as a consumer project store.

## First helper use after install

From the target repository top-level. Restart Codex first so the skill is discovered. `[syntax]` against helper usage/source. `[not executed]`

```bash
node path/to/project-memory/scripts/project-memory.mjs doctor
```

- Uninitialized store: `doctor` reports `journal=uninitialized` and does not create a store. Then `init --schema 3 --file path/to/init-v3.template.json`.
- Already initialized v3 store: `doctor` reports `store=v3`. Do not `init` again; start at `inspect` / `inspect ready`.
- `init` refuses an initialized store and leaves the journal unchanged.

```bash
node path/to/project-memory/scripts/project-memory.mjs inspect
node path/to/project-memory/scripts/project-memory.mjs inspect ready --json
```

If `inspect ready` reports `plan.missing`, stop assigning; the helper does not interview. Execution loop: [project-execution.md](project-execution.md).

## Troubleshooting

- **Installer: destination already exists** — remove only `%CODEX_HOME%\skills\project-memory`, then reinstall. No `--force`.
- **Skill not listed after install** — restart Codex or open a new session. Discovery happens at session start.
- **`--url` with a branch like `feat/foo`** — ref becomes `feat`. Use `--repo` + `--path` + `--ref`.
- **`--ref main` installed old behavior** — that default is published v1, not this vNext work. Unpushed local WIP is not on GitHub.
- **`current location is not inside a Git worktree`** — run from the target repo; `--root` must be that top-level. The skill install directory is not a project root.
- **`authoritative HISTORY.ndjson is missing` / `journal=uninitialized`** — store not initialized. Use `init` only for a new store.
- **`inspect ready` `plan.missing`** — stop assigning. Supply Project, Goal, Criteria, and tasks. No interview mode.
- **Lock conflict** — operator recovery in the security workflow; then `doctor`, `validate`, dry-run.
- **Linked worktree mutation refused** — write only from the primary worktree.
