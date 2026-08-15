# Development rules

- This repository is the canonical development source for the Project Memory Skill. Make Skill changes in `.codex/skills/project-memory/` and update the package documentation, examples, validation, and tests here when their contracts change.
- Keep the helper, schema, template, policy, documentation, examples, and tests mutually consistent. Install dependencies with `npm ci --ignore-scripts` when needed, then run `npm run check` and `npm run audit:dev` before committing.
- Treat consumer copies and the global installation at `~/.codex/skills/project-memory` as execution or distribution links/artifacts, not editable sources. Do not copy consumer repository content back into this repository.
- Never commit a runtime `.codex/project-memory/` store, consumer project data, secrets, personal data, raw logs, or other private operational material.
- Review the exact diff and create a separate atomic commit for each logical change. Do not include unrelated or pre-existing work, and do not rewrite existing history.
- Do not push commits or change GitHub repository settings unless the user explicitly authorizes it.

<!-- autopilot:start -->
# Project Memory Skill

Канонический исходный репозиторий Skill для проверяемой и ограниченной долгосрочной памяти проекта между чатами Codex.

## Команды

| Команда | Что делает |
|---------|------------|
| `npm ci --ignore-scripts` | Установить закреплённые зависимости без lifecycle-скриптов |
| `npm run check` | Проверить пакет и запустить тесты Skill |
| `npm run audit:dev` | Проверить dev-зависимости на уязвимости высокой серьёзности |

## Как здесь работает Autopilot

Сборка ведётся навыком `/autopilot`. Требования, спецификация и таски — в `.autopilot/`.
Прогресс — `.autopilot/dashboard.html`. Правило: требование из `manifest.md`
может снять только пользователь.

Если работа продолжается — скажи «продолжи автопилот»: состояние поднимется
из `.autopilot/state.js`, переспрашивать ничего не нужно.
<!-- autopilot:end -->
