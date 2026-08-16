# 01 — Runnable v2 core: schemas, journal, fold and command seams

**Требования:** R01, R02, R04, R05, R06, R07, R08, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D01, D02, D03
**Blocked by:** none
**Волна:** 1
**Status:** done (`36ad329`)
**Зона:** `.codex/skills/project-memory/scripts/project-memory.mjs` · `.codex/skills/project-memory/scripts/lib/core/` · `.codex/skills/project-memory/scripts/test-project-memory.mjs` · `.codex/skills/project-memory/scripts/tests/core/` · `.codex/skills/project-memory/scripts/tests/helpers/` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/assets/init-v2.template.json` · seed-only `.codex/skills/project-memory/scripts/lib/{migration,continuity,graphify}/index.mjs`

## Что должно заработать

В чистом synthetic Git repository пользователь создаёт v2 store явным `init --schema 2`, записывает типизированные события через `record`, получает hash-chained journal и детерминированный `CURRENT.json`, удаляет projection и восстанавливает те же bytes. Existing v1 commands продолжают работать через version dispatch. Закрытые schemas, полный reducer и стабильные module/test seams делают следующие три таска независимыми.

## Из брифа, дословно

> «проанализировать наш Skill и найти лучшие решения для создания и сохранения лучшей памяти проекта»
>
> «какая конечная цель, какие задачи у проекта»
>
> «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель»
>
> «агенты должны быть честны со мной на счет проделанной работы»

## Разделы спецификации

«Конечная цель»; «Решение»; «Модель v2» целиком; «Авторитетный schema contract»; «Точные enums»; «Полные state machines»; «Детерминированные противоречия»; «Условные инварианты»; «Сущности проекции»; «CLI и поведение»; «Безопасность, privacy и authority»; «Границы модулей и швы».

## Deliverables

- Closed Draft 2020-12 event/projection/inspect schemas and valid init template, including every exact payload branch, migration marker/chunk types, goal/task failures, feedback lessons/actions and Graphify receipt shape.
- Refactored thin entrypoint plus core version dispatch, v1-compatible reader/commands, v2 validator/state machine/fold/JCS hash/journal/projection.
- Runnable v2 `init`, `event template`, `event lint`, `record`, `validate`, `doctor`, `history` core path with specified exit/stdout/stderr behavior.
- Recursive suite aggregator and synthetic repository helpers.
- Stable stub exports for migration/continuity/Graphify, routed without implementing their behavior; after commit those directories transfer ownership to T02/T03/T04.

## Критерии приёмки

- [ ] Every event type exists exactly once in schema `oneOf`, template registry, reducer handler and transition table; meta-test rejects drift.
- [ ] `init --schema 2 --file` atomically records `project.initialized` then user-backed `goal.declared`; invalid/missing final goal leaves no store.
- [ ] `record` validates schema, reference existence, authority and all allowed/forbidden transitions including four independent axes, adverse retention, contradiction keys and retry linkage.
- [ ] Task and goal `FailureDef`, dissatisfaction/rejection lesson/action constraints and auditable retry fields are accepted/rejected exactly per spec; no semantic-difference claim is produced.
- [ ] v2 events use JCS-compatible canonical SHA-256, sequential IDs/hashes, LF commit, fsync, 64 KiB event and 8 MiB journal bounds.
- [ ] `CURRENT.json` uses last-event `projectedAt`, no rebuild clock; delete/rebuild is canonical-byte-identical.
- [ ] Existing valid v1 fixtures/commands retain their outputs and safety; v2 dispatch never reinterprets a v1 status.
- [ ] Projection corruption is read-only-diagnosed; no inspect/validate repair. Append under lock repairs only according to defined write workflow.
- [ ] Partial tails, hard links, reparse/symlink escape, linked-worktree mutation, unsafe strings, unknown fields and sensitive needles fail closed without echo.
- [ ] Test aggregator discovers all four named suites; missing/unknown/empty suite fails. Wave-2 stub imports load successfully.
- [ ] `--version` reports 2.x while v1 store compatibility remains covered.
- [ ] `TaskDef.requiredForGoal` controls goal completion independently of `userFacing`; the closed schema and fold reject missing/ambiguous mandatory scope.
- [ ] Task-owned criteria are representable without dangling refs through planned-task `task.revised`, and every revised owner/ref already exists.
- [ ] Only internally observed journal/CLI live context can authorize a completion append; frozen or caller-supplied evaluators remain diagnostic and untrusted.
- [ ] `appendV2(root,draft)` rejects extra options; CLI clock remains test-observable only on init/non-authorizing output and cannot affect record freshness.

## Testing rules

1. Run existing direct test before refactor once; preserve its verdict as baseline.
2. Develop through `--suite core`; add table-driven transition tests, canonical hash vectors, golden fold and synthetic filesystem attacks.
3. Exercise actual CLI subprocesses for end-to-end init→record→validate→rebuild, not only imported functions.
4. Do not use the real runtime store or network. Inputs are synthetic and non-sensitive.
5. After the last change run targeted core, then `npm run check` and `npm run audit:dev`; do not repeat unchanged checks.

## Non-goals

- No v1 migration execution, prepared-state recovery or archive rename (T02).
- No live freshness, inspect rendering/startup/handoff implementation (T03); only closed schema and stub.
- No Graphify detection/query implementation (T04); only receipt schema and stub.
- No README/SKILL/security/examples/rationale/package-validator rewrite (T05).
- No rollover, multi-writer/worktree merge, remote sync, encryption, signing, vector/RDF memory or model-compliance guarantee.

## Security и WIP boundaries

Only exact zone. Preserve v1 fail-closed controls rather than replacing them wholesale. Do not read `.codex/project-memory/`, install dependencies, edit docs/state/manifest/research, stage unrelated WIP or push. A required change outside the zone is `BLOCKED` with the missing contract named.

## Expected commit scope

One atomic commit: `Implement runnable typed v2 memory core`. It contains only the listed core/schema/template/aggregator/stub paths after exact diff review and green required checks. No amend or push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
PUBLIC CONTRACT: <exact exported seams and CLI paths>
SCHEMAS: <event count, projection/inspect validation verdict>
TESTS: <core, npm check, audit verdicts>
FILES: <only owned paths>
SECURITY: <v1 guard regression verdict>
BLOCKERS/CONCERNS: <none or exact dependency; no raw output>
```
