# 01U — Exhaustive all-event task-failure lineage fixture

**Требования:** R13, R18i, D13, D14
**Blocked by:** 01
**Unblocks:** 01T
**Волна:** 4
**Status:** pending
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

- [ ] Для каждого task failure fixture assertion доказывает, что failure `attemptId`, `approachId` и `hypothesisId` разрешаются к одной exact attempt и совпадают с её task/owner lineage; deliberate cross-attempt mismatch отклоняется fixture oracle.
- [ ] Все event families, которые exhaustive fixture покрывал до T01U, по-прежнему присутствуют и выполняют их существующие accepting paths; coverage/parity assertion не удалён, не ослаблен и новый event type не введён.
- [ ] Module сохраняет публичный exported `run()`; exact focused invocation завершается успешно и существующие core suite/default runner остаются baseline-compatible без изменения их кода.
- [ ] Exact diff содержит только `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs`; production, schemas, helpers, aggregator и десять T01T paths byte-unchanged относительно входа T01U.
- [ ] Fresh review подтверждает data-only correction и отсутствие T01T acceptance claim. T01T остаётся pending до собственной полной M01–M12 matrix, reviews и checks.

## Проверка будущего implementation change

После последней fixture-правки исполнитель запускает один раз:

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs').then((m) => m.run())"
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs
npm run check
npm run audit:dev
```

Focused `run()`, core suite, default runner и `npm run audit:dev` обязаны быть green до commit. `npm run check` всегда исполняется и возвращается с exact result. Только exact unchanged известный T05-owned package-validator/allowlist failure может остаться red и сам по себе не блокирует test-only T01U commit; он никогда не называется green. Любой дополнительный или иной failure блокирует. Historical T01/T01S/T01T output не наследуется как текущий PASS.

## Non-goals и boundaries

- Нет production/schema/helper/aggregator/core-matrix изменений и нет нового event family.
- Нет исправления T01T matrix, live freshness, actual inspect/history, migration, Graphify, docs/package allowlist или runtime store.
- Не читать и не писать реальный `.codex/project-memory/`; только synthetic fixture data.
- Preserve unrelated WIP и AGENTS change; no reset, restore, delete, broad stage, amend, rebase, push or publish.

## Expected commit scope

Один fresh atomic test-fixture commit после exact diff review и требуемых checks: `Align exhaustive failure lineage fixture`. Commit содержит только owned file. Planning change отдельный; текущий ticket не утверждает, что implementation или commit уже существуют.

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
