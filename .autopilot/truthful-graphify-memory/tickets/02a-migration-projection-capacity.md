# 02A — Bounded migration receipt and 50-record projection capacity

**Требования:** R02, R10, R13, R17i, R18i, R56, R92, R96, R98, D21, D28
**Blocked by:** 01Y, 00Q
**Волна:** 12
**Status:** review (blocked by 00Q; uncommitted and unaccepted)
**Зона:** `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/tests/core/migration-invariants.test.mjs`

## Build discovery и точный replan

Fresh synthetic public v1 checkpoint с 50 `activeWork` records является валидным и не truncated. Accepted T01Y fold принимает обязательный `migration.v1_imported` receipt + 49 records, но receipt + 50 records отклоняет `projection collection exceeds the schema bound`: heterogeneous `legacyImports[maxItems=50]` ошибочно расходует один record slot на receipt. T02 не может исправить это в migration-owned zone, повышать global bounds, терять пятидесятую запись или обходить fold/schema.

D21 разделяет receipt и records только в disposable projection: `legacyImportReceipt = MigrationReceiptState|null`, `legacyImports = LegacyImport[0..50]`. Journal event union, payloads, sequence, epoch, archive bytes/digests, `migration.v1_imported` sequence 2 и `migration.v1_records_imported` chunks остаются byte/semantic-compatible. Existing journals replay; old `CURRENT.json` может стать `stale|invalid` и восстанавливается только существующим authorized projection rebuild/checkpoint path. Нового event family, нового epoch, unbounded collection или active T03/T04 path нет.

## Amendment 2026-08-17 — candidate disposition

Три owned implementation paths уже содержат непринятый candidate и focused
RED→GREEN evidence, записанные в state. Это не current acceptance: fresh review не
выполнен, core suite был red из-за concurrent T03 candidate, security/user
acceptance false. Bytes сохраняются без reset/delete и проверяются заново.

Этот ticket остаётся узким v2 projection-capacity prerequisite перед T01Z. Он не
изобретает v3 contract: после fresh review/commit T01Z использует его как readable
legacy/migration baseline. Acceptance требует независимого diff/schema/domain
review, mutation-sensitive 0/49/50/51 fixture, deterministic rebuild, exact
three-path scope и явного отчёта, что unrelated T03/T04 WIP не стало PASS.
Fresh review starts only after committed T00Q makes bounded Git/pack package
validation reach tests; D29/D30 evidence and the gate commit do not accept these
three candidate paths.

## Что должно заработать

Один migration receipt и все 50 bounded legacy records одновременно fold-ятся в schema-valid deterministic projection без inference или потери данных. Receipt имеет singleton semantics, records сохраняют отдельные stable IDs и остаются `freshness=unknown`; 51-я record по-прежнему fail-closed.

## Из брифа, дословно

> «чтобы агенты в чате в новых чатах помнили что было сделано»
>
> «должен решить проблему с долгосрочной памятью»
>
> «агенты должны быть честны со мной на счет проделанной работы»

## Разделы спецификации

«Сущности проекции»; «Версионированная миграция и запрет inference»; D21; acceptance criteria 2, 4 и 21; «Безопасность, privacy и authority».

## Критерии приёмки

- [ ] Red-capable focused fixture сначала доказывает accepted-T01Y failure на receipt + exactly 50 schema-valid unique legacy records; production fix делает тот же fixture green.
- [ ] Projection имеет exact singleton `legacyImportReceipt` и bounded `legacyImports[0..50]`; receipt больше не является элементом records array, а 51-я record отклоняется.
- [ ] `migration.v1_imported` остаётся sequence 2 и exact existing event/payload; chunks, event union, event count, epoch and journal hashes не меняются.
- [ ] `foldV2` создаёт deterministic schema-valid projection для zero, 49 и 50 records; replay existing non-migration and migration journals не получает semantic rewrite.
- [ ] Старый disposable projection с прежней shape не считается authority и не переписывается read-only; rebuilt projection совпадает с новым canonical fold.
- [ ] All other projection collections retain existing max 50; no global bound increase, unbounded array, new event family, new epoch or continuity/Graphify edit.
- [ ] Exact diff contains only the three owned paths; event/schema/reducer sets and 45-family parity remain unchanged.

## Testing rules

Add the boundary rows to existing exported `migration-invariants.test.mjs` before production edits. Assert only public `foldV2` plus canonical projection schema, not reducer internals. Run its exported `run()` RED then GREEN, parse/compile the changed projection schema, run `--suite core` once after the final change, and record the exact unchanged T05-owned `npm run check` boundary only if the coordinator schedules that gate. No default suite/audit repetition before review.

## Non-goals

- No migration engine, marker/archive/resume/rollback implementation (T02).
- No `v2-contract.schema.json`, event payload, CLI/store/journal, inspect schema, continuity or Graphify change.
- No automatic projection rewrite, journal migration, retention increase beyond 50 records or semantic interpretation of legacy text/status.

## Security и WIP boundaries

Tests use only in-memory/synthetic data and never inspect a runtime store. Preserve T01Y behavior and active T03/T04 WIP. Missing need for a fourth path or any event/epoch change is `BLOCKED` and returns to the coordinator; do not broaden ownership.

## Expected commit scope

One atomic implementation commit after fresh review: exact `projection-v2.schema.json`, `domain-v2.mjs` and `migration-invariants.test.mjs`; no amend/push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
D21: <receipt singleton + 0/49/50/51 record verdict>
COMPATIBILITY: <event family/epoch/journal/rebuild verdict>
TESTS: <focused RED/GREEN, schema, core verdicts>
FILES: <exact three owned paths>
SECURITY/BOUNDS: <no global increase/no runtime store/no active-zone overlap>
BLOCKERS/CONCERNS: <none or exact fourth-path/event/epoch need>
```
