# 02 — Lossless v1/v2→v3 migration and prepared-state recovery

**Требования:** R02, R10, R13, R17i, R18i, R41, R56, R79, R82, R92, R96, R98, D04, D07, D09, D21, D27, D28
**Blocked by:** 02A, 01Z (historical 01/01U/01Y readable; failed 01R–01X не dependency)
**Волна:** 12
**Status:** pending
**Replanned:** `2026-08-17T15:57:12.046+03:00` after the accepted projection contract proved unable to preserve a valid 50-record v1 checkpoint plus its mandatory receipt
**Unblocked by:** T01Y `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`
**Зона:** `.codex/skills/project-memory/scripts/lib/migration/` · `.codex/skills/project-memory/scripts/tests/migration/`

## Retry contract и точные seams

Это новый запуск с нуля после reviewed T01Y и accepted prerequisite T02A, а не продолжение заблокированной wave-2 попытки, replanned wave-10 попытки или failed T01R/T01S/T01T/T01V/T01W/T01X. Исполнитель сначала проверяет current accepted T01+T01U+T01Y+T02A baseline и использует D04/D07/D09/D13/D17/D21: `options.migrationAction=start|resume|rollback`; `context.operation=migrate|validate-marker|validate-v1-archive|doctor-marker`; `storePaths(root).migrationMarker/historyV1/currentV1`; exact `MIGRATION.v1-to-v2.json`; `detectStoreVersion(...)=interrupted-migration`; `readV2Journal(...,{validateLegacyArchive})`; общий mutation barrier без bypass; archive validator разрешает success только синхронным literal `true`; `legacyImportReceipt` хранит единственный receipt отдельно от `legacyImports[0..50]`. Core `migrationCommandHandler` — только dispatch injection с production default `handleMigrationCommand`; T01Y fake-handler test доказывает routing/sentinel exit, но не закрепляет seeded stub status/message и не переносит migration engine/filesystem в core. Запрещены local argv parser, fallback `MIGRATION.json`, archive-as-marker heuristic, own doctor/validate dispatch или core/schema workaround. Если seam отсутствует/иначе назван либо в owned zone есть чужой незавершённый diff, вернуть `BLOCKED`; не reset/delete/overwrite WIP.

## Amendment 2026-08-17 — authoritative successor acceptance

Предыдущий v1→v2 текст выше сохраняет historical crash/marker requirements, но
delivery теперь `migrate --to 3` из v1 **и** v2. T01Z предоставляет versioned CLI/
journal/domain seams; local parser/schema/status inference запрещён.

Обязательный end-to-end:

- dry-run полностью проверяет source и пишет zero journal/projection/lock/temp/Git/
  worktree/external sentinel;
- source v1/v2 bytes архивируются byte-identical; source never renamed-overwritten;
- every original record ID is preserved byte-for-byte as the v3 record ID;
  malformed/unsafe/duplicate/colliding ID rejects before staging with no-effect;
  hashing, namespacing or synthesized replacement IDs are forbidden;
- MigrationReceiptV2 singleton отдельно от imported records и хранит versions,
  hashes, counts and ordered record mappings `{index,recordId,sourceSemanticSha256,
  importedSemanticSha256}`; equal IDs/hashes prove identity/count/order/meaning;
- bounded staging fully prevalidates and builds the complete candidate journal plus
  separate receipt and derived projection before one authoritative commit point;
  canonical history never receives record-by-record/chunk partial appends;
- every reported pre-commit error/rollback removes only attempt-owned staging/lock
  and mutation-sensitively preserves source, journal, projection, Git/worktree and
  external sentinel;
- the atomic commit installs/fsyncs only the complete valid journal. Projection
  failure after it returns success with `journalCommitted=true,projection=stale`
  and exact rebuild route, never rollback or partial-failure wording;
- crash recovery validates the installed full hash chain + terminal receipt to
  decide committed/not committed; it never exposes a prefix of subject records;
- every marker phase is schema-valid, diagnostic, resumable or pre-commit rollback-
  safe; unsupported/inconsistent/post-commit rollback fails without new effects;
- completed rerun returns already-migrated zero-write result;
- replay v3 after migration canonical-equals installed projection; 50 records
  lossless, 51st still bounded failure;
- registered `migration` suite не пуст, не stub, выполняет exact-ID/collision,
  start/dry-run/repeat/resume/rollback, every pre-commit failure, post-commit stale
  projection, crash-chain decision and no-partial-record cases with full counts.

Historical criteria mentioning `--to 2` are compatibility evidence only and do not
satisfy this successor ticket.

## Historical v1→v2 acceptance retained as source constraints

Валидный v1 store мигрируется только по явной команде: исходные bytes сохраняются в v1 archives, новый epoch начинается ordered bootstrap, legacy records chunked и остаются `legacy_unverified`. Каждая точка падения имеет закрытый marker phase; `doctor` только диагностирует, explicit resume продолжает consistent layout, ранний explicit rollback восстанавливает v1.

## Из брифа, дословно

> «чтобы агенты в чате в новых чатах помнили что было сделано»
>
> «должен решить проблему с долгосрочной памятью»
>
> «агенты должны быть честны со мной на счет проделанной работы»

## Разделы спецификации

«Версионированная миграция и запрет inference»; migration payloads/chunks в «Авторитетный schema contract»; bootstrap invariant 1; `MigrationReceiptState`/`LegacyImport` в «Сущности проекции»; D21; CLI exit contract; security/lock/fsync boundaries; acceptance criteria 1–3, 8–9, 21.

## Критерии приёмки

- [ ] `migrate --to 2 --dry-run` validates full v1 journal/projection/path identities/partial-tail absence and writes nothing.
- [ ] Migration preserves byte-identical `HISTORY.v1.ndjson` and optional `CURRENT.v1.json`; receipt digests, event count and final event hash are exact.
- [ ] New journal order is sequence 1 `project.initialized(migration)`, sequence 2 `migration.v1_imported`, then contiguous bounded chunks covering the latest v1 snapshot exactly once.
- [ ] D21 remains executable: the mandatory `migration.v1_imported` receipt occupies `legacyImportReceipt`, while every valid v1 checkpoint with exactly 50 legacy records occupies `legacyImports[0..50]` losslessly; a 51st record still fails the existing bounded contract.
- [ ] No v1 `stableGoals` chooses final goal; no free status becomes passed/completed/accepted; `checkedAt` imports historical/unknown; source hash proves bytes only.
- [ ] Marker schema/path/all six phase forms match spec and every marker/temp/archive passes containment, regular-file, one-link and reparse checks; each valid form keeps public v1 `checkpoint` at exit 3 with byte/tree-identical zero mutation.
- [ ] Fault injection at every phase produces a diagnosable consistent/interrupted layout; read-only inspect/validate exit 3 and never mutate it.
- [ ] Marker-present public/direct non-recovery mutations остаются blocked by accepted T01Y guard; only explicit valid resume/rollback enters migration-owned write path and no generic bypass exists.
- [ ] `doctor` reports phase/layout/action without repair; `--resume` advances only verified consistent state.
- [ ] `--rollback` works only before canonical v2 journal installation, restores exact v1 bytes and refuses later/unknown/inconsistent phases.
- [ ] Repeated migration without marker is rejected; old v1 helper fails closed after v2 install rather than opening a divergent journal.
- [ ] Full v2 validate rechecks v1 archive digest; tamper/missing archive fails closed.
- [ ] Migration remains primary-worktree-only and under the existing exclusive writer lock.

## Testing rules

Use T01 synthetic repositories, reviewed T01Y D04/D07/D09/D13/D17 routing/callback/barrier/I-O seams and accepted T02A D21 projection capacity plus migration-owned fault injection. Exercise T02 behavior through production-default `handleMigrationCommand`; the core fake-handler seam is routing evidence only, and no T02 test may depend on or freeze the former seeded stub status/message. Add fixtures for empty/current-missing/exactly-50-record v1, partial tail, stale/invalid projection, hard links, reparse paths, each schema-valid marker phase and checkpoint refusal on each. Run `--suite migration`; before commit run `npm run check` and `npm run audit:dev`. Never touch aggregator/core/schema when a contract is missing: return `BLOCKED`.

## Non-goals

- No automatic migration, semantic/LLM inference, downgrade after v2 journal installation or silent repair.
- No rollover/archive pruning, multi-journal merge, linked-worktree mutation or union merge driver.
- No inspect/freshness/startup UI (T03), Graphify (T04), docs/package edits (T05).
- No changes to T01/T01R/T01S/T01T/T01V/T01W/T01X/T01Y/T02A core, schemas, CLI routing or test aggregator; no duplicate parser/marker routing fallback.

## Security и WIP boundaries

Write only migration module/tests. Tests use fake stores under temp dirs; never inspect the repository's real runtime store. Do not expose archive contents/digests in prose beyond synthetic assertions. No arbitrary install/lifecycle script; if locked dependencies are indispensable use only `npm ci --ignore-scripts`. No unrelated staging, history rewrite or push. Missing/mismatched T01Y D04/D07/D09/D13/D17 or T02A D21 seam = `BLOCKED`; no workaround.

## Expected commit scope

One atomic commit: `Migrate v1 and v2 atomically to v3`. Only migration module/tests; exact diff, required checks, no amend/push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
MIGRATION CONTRACT: <dry-run/bootstrap/marker/resume/rollback verdict>
PRESERVATION: <archive byte/hash and non-inference verdict>
TESTS: <migration, npm check, audit verdicts>
FILES: <only migration zone>
SECURITY: <lock/path/crash-state verdict>
BLOCKERS/CONCERNS: <none or exact missing T01Y D04/D07/D09/D13/D17/T02A D21 seam/dirty-zone overlap>
```
