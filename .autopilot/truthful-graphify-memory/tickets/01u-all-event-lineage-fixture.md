# 01U — Exhaustive all-event task-failure lineage fixture

**Требования:** R13, R18i, D13, D14
**Blocked by:** 01
**Unblocked:** 01T (later terminal failed)
**Accepted dependency for:** 01V
**Волна:** 4
**Status:** done
**Finished:** `2026-08-16T20:50:32+03:00`
**Commit:** `230646bfddcfb706527710883a0478228bce4ffa`
**Зона:** `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs`

## Почему это отдельный prerequisite

T01T вошёл в работу в `2026-08-16T18:23:55+03:00`, затем hard-stopped до acceptance и implementation commit: exhaustive all-event fixture требовал contract-aligned task-failure lineage, но его единственный файл находится вне exact ten-path зоны T01T. D14 не разрешает одиннадцатый путь. T01U получает ровно один test-only path; preserved ten-path WIP T01T не reset/delete/restore и остаётся непринятым input после этого prerequisite.

T01U исправляет только данные exhaustive fixture. Он не меняет event/schema/domain semantics, не добавляет event family и не доказывает ни одну строку D13 matrix. Его accepted outcome означает лишь, что общий all-event baseline больше не противоречит уже запланированному lineage contract и T01T может возобновиться в прежней зоне.

## Fixture contract

- Каждый task-subject failure с linked attempt использует `approachId` и `hypothesisId` exact той же AttemptDef; запрещено брать любой из этих IDs из предыдущей, следующей или другой task attempt.
- Failure task/attempt/owner/outcome linkage остаётся coherent с существующими event references. Goal-subject failure не получает выдуманную task attempt.
- Exhaustive table продолжает исполнять каждую уже существующую event family и её текущий accepting path. Нельзя удалить family/row/assertion, ослабить expected error или превратить fixture в выборочный lineage-only test.
- Публичный focused seam — exported `run()` этого же модуля. Он не зависит от ordinary `node --test` discovery и остаётся совместим с существующими core/default runners.
- Изменение production code, schema, helper, aggregator либо второго test file является `BLOCKED`, а не основанием расширить ticket.

## Acceptance criteria

- [x] Для каждого task failure fixture assertion доказывает, что failure `attemptId`, `approachId` и `hypothesisId` разрешаются к одной exact attempt и совпадают с её task/owner lineage; deliberate cross-attempt mismatch отклоняется real `foldV2` oracle.
- [x] Все 45 event families по-прежнему присутствуют и выполняют существующие accepting paths; exact parity/positive assertions не удалены, не ослаблены и новый event type не введён.
- [x] Module сохраняет публичный exported `run()`; exact focused invocation, core suite и default runner прошли без изменения runner code.
- [x] Exact committed diff содержит только `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs`; production, schemas, helpers, aggregator и десять T01T paths не вошли в commit.
- [x] Fresh independent rereview подтвердил data-only correction и отсутствие T01T acceptance claim. Последующий failure T01T не изменяет принятую узкую D14 fixture evidence.

## Выполненная проверка implementation change

После последней fixture-правки исполнитель запускает один раз:

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs').then((m) => m.run())"
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs
npm run check
npm run audit:dev
```

Результат принятого запуска: focused exported `run()` PASS exit 0; core PASS 21 files; default runner PASS; `npm run audit:dev` PASS, 0 vulnerabilities; `npm run check` red только на exact unchanged T05-owned unexpected package files и tests не достигнуты. Cumulative diff был 10 additions/5 deletions; independent rereview подтвердил exact `MemoryError` instance + exact membership в двух известных lineage messages, 45/45 parity, mutation sensitivity и sole-file scope. Этот результат не принимает T01T/T01V.

## Non-goals и boundaries

- Нет production/schema/helper/aggregator/core-matrix изменений и нет нового event family.
- Нет исправления T01T matrix, live freshness, actual inspect/history, migration, Graphify, docs/package allowlist или runtime store.
- Не читать и не писать реальный `.codex/project-memory/`; только synthetic fixture data.
- Preserve unrelated WIP и AGENTS change; no reset, restore, delete, broad stage, amend, rebase, push or publish.

## Expected commit scope

Atomic test-fixture commit создан после exact diff review: `230646bfddcfb706527710883a0478228bce4ffa` (`Align exhaustive failure lineage fixture`). Commit содержит только owned file; planning changes отдельны.

## Contract return

```text
STATUS: DONE | FAILED | BLOCKED
COMMIT: <fresh sha or none>
LINEAGE: <task failure attempt/approach/hypothesis exact-match verdict>
EVENT FAMILIES: <complete existing-family coverage verdict>
FOCUSED/BASELINE: <exported run(), core, default exact results>
CHECK/AUDIT: <npm run check exact result; npm run audit:dev exact result>
FILES: .codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs
PRODUCTION CHANGES: none
T01T ACCEPTANCE: not claimed
BLOCKERS/CONCERNS: <none or exact out-of-zone/contract blocker>
```
