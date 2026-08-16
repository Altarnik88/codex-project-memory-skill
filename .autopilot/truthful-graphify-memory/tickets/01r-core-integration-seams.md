# 01R — Core integration seams for migration, continuity and Graphify

**Требования:** R09, R10, R11, R13, R17i, R18i, D04, D05, D06
**Blocked by:** 01
**Волна:** 2
**Status:** failed (3 repair cycles + final blind review; no accepted commit)
**Superseded by:** 01S
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs`

## Terminal outcome

T01R remains the truthful record of the first shared-seam repair, but its result is not a frozen dependency. Three repair cycles were followed by a final blind review that found cross-contract gaps outside this four-file zone: direct journal mutation barrier, semantic projection/inspect coupling, v1 JSON compatibility, canonical Graphify receipt and robustness boundaries. No accepted T01R commit exists. Current changes in the four owned paths are preserved as WIP and transfer to fresh-context T01S without reset/delete.

Reviewer scope incident is bounded exactly: two read-only calls issued at workspace root returned exit 3 with a generic error, returned no store data and performed no writes. No further store access occurred. This is not evidence about store contents, validity or corruption.

## Что должно заработать

Завершённый T01 остаётся runnable v2 core. Этот historical repair попытался добавить недостающие integration seams, но не прошёл final review; критерии ниже сохраняются как evidence о первоначальном контракте, а авторитетный replacement находится в T01S. T02/T03/T04 не используют T01R напрямую.

## Из брифа, дословно

> «наш Skill также был совместим с https://github.com/Graphify-Labs/graphify»
>
> «чтобы главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать и критерии качества работы»
>
> «должен решить проблему с долгосрочной памятью»
>
> «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель»

## Разделы спецификации

«CLI и поведение» / «Новые команды»; «Канонический startup и handoff protocol»; «Версионированная миграция и запрет inference»; «Inspect и rendering» / «JSON inspect seam»; «Graphify: ограниченная совместимость» / «Query»; «Безопасность, privacy и authority»; «Границы модулей и швы»; критерии сборки 1–2, 4, 6, 9–10; «Привязка технических углублений».

## Обязательные frozen seams

### D04 — migration/prepared-state routing

```text
core/cli.mjs parsed context
  context.operation = "migrate" | "validate-marker" | "validate-v1-archive" | "doctor-marker"
  options.migrationAction = "start" | "resume" | "rollback"

core/store.mjs
  storePaths(root) -> {
    store, history, current,
    migrationMarker, historyV1, currentV1
  }
  migrationMarker basename is exactly "MIGRATION.v1-to-v2.json"
  detectStoreVersion(root) -> "uninitialized" | 1 | 2 | "interrupted-migration"
  readV2Journal(root,{allowEmpty?,validateLegacyArchive?}) -> JournalRead
  validateLegacyArchive({root,files,receiptEvent,state}) -> void | throws MemoryError(exit 3)
```

- `--resume` и `--rollback` парсятся ровно по одному, взаимно исключают друг друга и `--dry-run`, допустимы только для `migrate --to 2`; отсутствие action означает `start`.
- Exact prepared marker имеет приоритет при version routing: `inspect`/`validate` не попадают в legacy v1, `inspect` fail-closed exit 3, а `validate` и `doctor` вызывают migration handler с указанной `context.operation` и ничего не чинят.
- Для установленного v2 с `migration.v1_imported` команда `validate` вызывает `validate-v1-archive`; T02 использует callback `readV2Journal(...,{validateLegacyArchive})`. Core вызывает callback ровно один раз с receipt event и не интерпретирует migration payload сам.
- 01R не читает marker payload и не реализует resume/rollback/digest logic: это зона T02. Он лишь обнаруживает exact safe path, маршрутизирует операцию и предоставляет callback seam.

### D05 — closed inspect envelope and linked history routing

`references/inspect-v1.schema.json` становится канонической закрытой Draft 2020-12 schema из раздела «JSON inspect seam»: top level требует `inspectVersion:1`, `view`, `generatedAt`, structured `store`, `project`, `criteria`, `boundaries`, structured `attention`, `tasks`, `nextActions`, `handoffs`, `feedback`, `evidenceSummary`, `workspaceDrift`, `sourceDrift`, `graphifyReceipts`, `legacy`, `warnings`; все nested branches запрещают unknown fields. Она определяет точные `FinalGoal`, `Criterion`, `Task`, `TaskSummary`, `FailureSummary`, `ContradictionSummary`, `NextAction`, `Handoff`, `Feedback`, `EvidenceSummary`, drift, receipt, legacy и warning shapes из спецификации, включая coordinator/handoff conditional branches.

```text
v2 history without --subject
  core retains bounded direct sequence history
v2 history --subject <goalId|taskId>
  handleInspectCommand({...context, operation:"history"}, [])
v1 inspect/history
  existing legacy-v1 dispatch remains byte/behavior compatible
```

T03 обязан реализовать linked event traversal за существующим continuity handler. 01R не синтезирует связи простым top-level filter и не редактирует continuity. `isV2Invocation` маршрутизирует exact interrupted marker в v2 core, но корректный v1 без marker по-прежнему остаётся в legacy path.

### D06 — Graphify argv boundary

```text
handleGraphifyCommand(context,[subcommand])
  context.options.graph       = <repo-relative string|null>
  context.options.timeoutMs   = <integer 1000..30000; default 10000>
  context.options.passthrough = <tokens after the single `--` delimiter>
```

`--graph` и `--timeout-ms` до delimiter парсятся core и разрешаются только соответствующей Graphify command. Один `--` завершает core parsing только для `graphify query`; delimiter обязателен, passthrough не пуст, а все tokens после него передаются как data без shell interpretation. Unknown flags до delimiter, duplicate flags, delimiter в другой command и trailing tokens без delimiter остаются fail-closed. T04 валидирует allowlisted `query|path|explain`, arg/count/size/path/env/timeout boundaries и вызывает только injected `GraphifyRunner`; 01R не запускает Graphify.

## Критерии приёмки

- [ ] Existing T01 core suite остаётся green; `--version`, v2 init/record/fold и корректный v1 dispatch не регрессируют.
- [ ] CLI принимает только валидные `migrate --to 2 [--dry-run|--resume|--rollback]` combinations, выставляет exact `migrationAction`, а duplicate/conflicting/misplaced flags отклоняет exit 2 без echo значения.
- [ ] `storePaths()` возвращает exact marker/archive paths; единственным marker для interrupted routing является `MIGRATION.v1-to-v2.json`, а прежний выдуманный `MIGRATION.json` не имеет authority.
- [ ] Marker-present `inspect` fail-closed exit 3; `validate` и `doctor` достигают только exact migration handler operations и не читают/чинят marker как v1/v2 store.
- [ ] V2 full validate с `migration.v1_imported` достигает `validate-v1-archive`; `readV2Journal` вызывает supplied archive callback ровно один раз и распространяет generic exit-3 integrity failure.
- [ ] Closed inspect schema принимает minimum и maximum valid coordinator/handoff fixtures с каждым required structured field и отклоняет missing/unknown/narrative-only substitutes во всех element families.
- [ ] Correct v1 inspect/history по-прежнему dispatch-ится в `legacy-v1`; interrupted migration не ошибочно dispatch-ится туда.
- [ ] V2 `history --subject` делегируется continuity с `operation:"history"`; plain bounded v2 history остаётся core, и простой top-level subject filter больше не выдаётся за linked history.
- [ ] Graphify observe/query получают exact `graph`, default/explicit `timeoutMs` и delimiter `passthrough`; tokens после `--` сохраняют порядок и не проходят повторный core flag parsing.
- [ ] Missing/duplicate delimiter, unknown pre-delimiter flag, out-of-range timeout, Graphify flags в другой command и passthrough без query fail-closed; неизвестные флаги глобально не ослабляются.
- [ ] Targeted seam tests используют public CLI и различимые exit boundaries существующих T01 stubs, доказывают, что injected `GraphifyRunner` не вызывается core, и не требуют Graphify, сети или consumer store; exact downstream context дополнительно принимается T02/T03/T04 suites.
- [ ] Exact diff содержит только четыре owned paths; никаких edits migration/continuity/graphify internals, entrypoint, schemas кроме inspect-v1, aggregator, docs, state или manifest.

## Testing rules

Добавить только `scripts/tests/core/integration-seams.test.mjs` с synthetic Git repositories и fake bounded inputs. Проверить parser/dispatch через observable public CLI outcomes и существующие stub exit boundaries, callback count/error propagation и Ajv validation closed inspect schema; не добавлять test-only handler injection и не дублировать T02 crash-state, T03 rendering/freshness или T04 subprocess semantics. Запустить `node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core`; затем перед commit — `npm run check` и `npm run audit:dev`. Если текущий aggregator не обнаруживает exact test file, вернуть `BLOCKED`, не редактировать aggregator.

## Non-goals

- No migration bytes, marker schema parsing/phases, resume/rollback actions or archive digest calculation (T02).
- No inspect rendering, freshness/drift evaluation, bounded handoff construction or linked history traversal implementation (T03).
- No graph observation, subprocess/query execution, environment filtering, output capture or receipts (T04).
- No entrypoint, event/projection schema, reducer, journal append, module stub, aggregator, documentation, package, research or Autopilot state/manifest edits.
- No package install, automatic repair, semantic inference, Graphify install/update/extract/watch or model-compliance guarantee.

## Security и WIP boundaries

Parser и dispatch ошибки остаются generic и не echo-ят rejected values. Marker/archive paths проходят существующие containment, regular-file, one-link и reparse guards; callback получает только bounded parsed receipt metadata, не raw archive bytes. Delimiter означает argv data boundary, не shell boundary: core и downstream никогда не используют shell. Tests не читают реальный `.codex/project-memory/`, env credentials, Graphify output или private data. Preserve unrelated/pre-existing WIP; stage только exact zone, без broad add/reset/restore/amend/rebase/push. Missing T01 seam или dirty overlap в owned paths = `BLOCKED`.

## Historical expected commit scope (не достигнут)

Планировался atomic commit `Add core integration seams for Project Memory v2`, но accepted commit не создан. Не commit-ить и не amend-ить этот failed ticket; T01S создаёт отдельный fresh commit только после полного truth closure.

## Contract return

```text
STATUS: FAILED
COMMIT: none accepted
REPAIR CYCLES: 3
FINAL BLIND REVIEW: contract contradictions remained; T01S required
FILES: four-path WIP preserved, not accepted or reset
REVIEWER SCOPE INCIDENT: two read-only workspace-root calls -> exit 3 generic; no data; no writes; no further store access
DOWNSTREAM: T02/T03/T04 must wait for reviewed T01S
```
