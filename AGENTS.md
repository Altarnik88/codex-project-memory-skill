# Development rules

- This repository is the canonical development source for the Project Memory Skill. Make Skill changes in `.codex/skills/project-memory/` and update the package documentation, examples, validation, and tests here when their contracts change.
- Keep the helper, schema, template, policy, documentation, examples, and tests mutually consistent. Install dependencies with `npm ci --ignore-scripts` when needed, then run `npm run check` and `npm run audit:dev` before committing.
- Treat consumer copies and the global installation at `~/.codex/skills/project-memory` as execution or distribution links/artifacts, not editable sources. Do not copy consumer repository content back into this repository.
- Never commit a runtime `.codex/project-memory/` store, consumer project data, secrets, personal data, raw logs, or other private operational material.
- Review the exact diff and create a separate atomic commit for each logical change. Do not include unrelated or pre-existing work, and do not rewrite existing history.
- Do not push commits or change GitHub repository settings unless the user explicitly authorizes it.
