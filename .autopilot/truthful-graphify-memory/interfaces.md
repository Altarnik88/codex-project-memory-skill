# Интерфейсы: Project Memory v2

**Ярус:** T2 · **записей тасков:** 7 (1 done, 1 failed, 5 pending) · **волны:** 5

Этот файл обязателен для каждого исполнителя. Таск не расширяет контракт и не редактирует чужую зону. Отсутствующая зависимость, несовместимый seam или потребность изменить shared-файл возвращается координатору как `BLOCKED`; исполнитель не устанавливает package, не обходит контракт и не «чинит заодно» соседнюю зону.

## Границы, решённые в спецификации

| Модуль | Владеет | Выставляет | Прячет |
|---|---|---|---|
| `cli` | parsing, exit codes, stdout/stderr contract | `main(argv,{...,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?}) -> exitCode`; exactly three downstream handler injections, with defaults outside core; `io.clock` only for init/non-authorizing output, never record freshness | command routing и user-facing errors |
| `journal` | version detection, v1/v2 read, lock, append, atomic projection and migration-marker write barrier | `openStore(root)`, `assertMutationAllowed(root)`, `appendV2(root,draft)`; extra append options reject; no migration engine/runner/renderer behavior | fsync order, file identities, hash chain, crash states |
| `domain-v2` | schemas, IDs, enums, transition invariants, deterministic fold | `validateDraft(draft,state)`, pure `validateInspectSemantics(value) -> same value`, `fold(events) -> ProjectState` | event-specific payload rules, aggregate axes и shared post-schema cross-field truth |
| `freshness` | live source/time/Git comparison | `evaluate(evidence, live, now) -> fresh|stale|unknown|not_applicable` | predicate-specific drift rules |
| `render` | text and inspect JSON projections | `renderText(state,live)`, `renderInspectV1(state,live)` | stable ordering, warnings, truthfulness language |
| `graphify-adapter` | bounded observation and allowlisted subprocess query | `observe(options) -> Receipt`, `query(options) -> OrientationResult` | env filtering, timeout/caps, tolerant top-level probe |

Основной end-to-end seam — публичный CLI в synthetic Git repositories. Core имеет ровно три downstream dispatch injections: `migrationCommandHandler`, `continuityCommandHandler`, `graphifyCommandHandler`; production defaults — соответственно out-of-zone `handleMigrationCommand`, `handleInspectCommand`, `handleGraphifyCommand`. T01S подменяет только command handler, чтобы доказать parser/dispatch по exact context/args/call count и arbitrary bounded sentinel exit; core tests не закрепляют временный stub status/message downstream-модуля. Ни `io`, ни передаваемый handler context не содержит migration engine, continuity renderer, `GraphifyRunner`, process, shell или network seam. T02/T03/T04 отдельно владеют поведением default handlers; T04 один владеет injectable `GraphifyRunner` **за** default handler для exact argv/env/timeout tests без Graphify и сети. Test aggregation создан T01 и после этого только обнаруживает suite-файлы рекурсивно; T01S завершает core seams в двух exact core test files, а T02/T03/T04 не редактируют aggregator.

## Стек и версии

- Node.js ESM, `>=22 <25`; runtime без npm dependencies.
- Git CLI — repository/worktree/source identity и drift.
- npm `11.17.0` только как package command runner; Ajv `8.20.0` — dev-only schema/package validation.
- JSON Schema Draft 2020-12 для закрытых v2 event/projection/inspect contracts.
- SHA-256; v1 canonical hash остаётся совместимым, v2 epoch использует RFC 8785/JCS-compatible canonicalization для разрешённых JSON types.
- Windows, Linux, macOS; LF repository contract. Нельзя проектировать решение только под PowerShell.
- Никакого package install/fetch. Если `node_modules`/Ajv/Node/Git отсутствует, вернуть `BLOCKED: missing dependency <name>`.

## Команды проверки

Существующие, сохраняемые:

```text
node .codex/skills/project-memory/scripts/project-memory.mjs --version
node .codex/skills/project-memory/scripts/test-project-memory.mjs
node scripts/validate-package.mjs
npm test
npm run validate
npm run check
npm run audit:dev
```

T01 добавляет стабильный targeted seam, которым пользуются остальные таски:

```text
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite migration
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite continuity
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite graphify
```

Aggregator рекурсивно открывает `.codex/skills/project-memory/scripts/tests/<suite>/*.test.mjs`; неизвестный/пустой suite отклоняется. Исполнитель запускает targeted suite после последнего изменения, затем перед commit — `npm run check` и `npm run audit:dev`. Не повторять неизменившийся check. Failure в чужой незавершённой wave-zone не чинить: зафиксировать имя check и вернуть coordinator-у.

## Публичные контракты T01 + T01S

T01 (`36ad329`) оставляет runnable core. T01R завершён как **failed/unaccepted** после трёх repair cycles и final blind review; его dirty exact-zone work — вход fresh-context T01S, а не frozen contract. Только после reviewed T01S commit следующие seams становятся frozen для wave 4:

```text
core/store.mjs
  detectStoreVersion(root) -> "uninitialized"|1|2|"interrupted-migration"
  openStore(root,{mode:"read"|"write"}) -> StoreHandle
  storePaths(root) -> {store,history,current,migrationMarker,historyV1,currentV1}
  assertMutationAllowed(root) -> void | throws MemoryError(exit 3)
  readV2Journal(root,{allowEmpty?,validateLegacyArchive?}) -> JournalRead

core/domain-v2.mjs
  validateDraft(draft,state) -> ValidDraft | throws MemoryError
  validateInspectSemantics(value) -> same value | throws MemoryError(exit 3)
  value is exactly a schema-valid coordinator/handoff InspectView or canonical GraphifyReceiptV1
  pure post-schema checks own stable-ID/linkage/typed-branch/text-locator/commit relations; no local substitute
  foldV2(events) -> ProjectState
  canonicalV2(value) -> string

core/journal-v2.mjs
  initializeV2(root,input,{clock}) -> CommitReceipt
  appendV2(root,draft) -> CommitReceipt; any extra options reject
  rebuildProjection(root) -> ProjectState
  every mutator invokes assertMutationAllowed after lock and before its first write

core/legacy-v1.mjs
  existing raw inspect/history surface stays byte-compatible
  readLegacyInspectInput(root) -> validated bounded legacy fields (read-only)
  renderLegacyInspectV1(root,{clock,git}) -> schema-valid view="legacy-v1"

core/cli.mjs
  main(argv,{stdin,stdout,stderr,clock?,git,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?}) -> Promise<number>|number
  clock is observable only for init/non-authorizing output; record freshness always uses internal system observation
  migration context.operation = "migrate"|"validate-marker"|"validate-v1-archive"|"doctor-marker"
  options.migrationAction = "start"|"resume"|"rollback"
  continuity linked history = handleInspectCommand({...context,operation:"history"},[])
  v1 bare inspect/history and v1 inspect --json = legacy-v1; continuity is never called for a v1 store
  Graphify options = {graph,timeoutMs,passthrough}; passthrough begins after one required `--`
  handler defaults: migration->handleMigrationCommand, continuity->handleInspectCommand, graphify->handleGraphifyCommand
  each injected handler receives exact (context,args), is dispatch-only, and is one of the only three downstream injections
  handler context contains no runner/process/shell/network, renderer or migration-engine object
  known option values are opaque even when beginning `-`; empty/Cf/control-only values and subject+handoff conflict fail exit 2

migration/index.mjs
  handleMigrationCommand(context,args) -> exitCode

continuity/index.mjs
  handleInspectCommand(context,args) -> exitCode
  createLiveContext(root,{clock,git}) -> LiveContext
  schema-validates each v2 coordinator/handoff view, then calls the shared validateInspectSemantics(view) before any text/JSON emission

graphify/index.mjs
  handleGraphifyCommand(context,args) -> exitCode
  schema-validates canonical GraphifyReceiptV1, then calls the shared validateInspectSemantics(receipt) before receipt acceptance/emission
  T04 alone owns runner/process invocation behind this default handler; GraphifyRunner is not a core main() injection
```

Closed schemas delivered by T01:

```text
references/v2-contract.schema.json
references/projection-v2.schema.json
assets/init-v2.template.json
```

T01S owns the one bounded schema migration required by final review:

- `v2-contract.schema.json`: semantic FeedbackDef stays authoritative and the previously unreferenced legacy `GraphifyReceipt` `$def` is replaced by canonical `GraphifyReceiptV1`;
- `projection-v2.schema.json`: handoff state/report/decision coupling is closed; no journal format migration;
- `inspect-v1.schema.json`: three exact branches (`coordinator`, `handoff`, `legacy-v1`), goal-only failure attention, feedback/handoff coupling, full handoff detail and selected evidence locator shapes; it `$ref`s the canonical receipt. Draft 2020-12 cannot prove primary stable-ID uniqueness by a property, dynamic membership across `tasks`, `criteria`, `handoffs`, `evidenceSummary` and `selectedEvidence`, typed-branch cross-field truth, or commit-aligned equality. The single pure `domain-v2.validateInspectSemantics(value)` owns those post-schema relations for coordinator/handoff views and canonical receipts. T03 and T04 must call it after their canonical schema succeeds and before emission/receipt acceptance; neither may add a local substitute.

The old Graphify `$def` was not referenced by an event payload or projection field, so replacing it does not rewrite an existing v2 journal. Projection/inspect artifacts are disposable and rebuild under the new contract. Wave-4 implementations may fill their own module but may not change function names, schemas, CLI routing, exit codes or aggregator. A seam defect is `BLOCKED` and a coordinator re-cut, never a cross-zone edit.

## CLI/exit contract

- Existing v1 bare `inspect` and previously valid `history` invocations keep exact legacy behavior until explicit migration; additive v1 `inspect --json` yields only `view=legacy-v1`. V1 `--handoff|--subject` remain unsupported exit 2.
- V2 commands: `init --schema 2 --file`, `event template`, `event lint`, `record`, text/JSON `inspect`, subject/handoff `history`, `migrate --to 2`, `graphify observe|query`.
- Success `0`; schema/transition/security `2`; store/lock/path/migration integrity `3`; Graphify unavailable/failure `4`.
- JSON mode: exactly one JSON document on stdout; diagnostics only stderr; no ANSI.
- Read-only commands do not repair, truncate, checkpoint, query Graphify or raise freshness.
- Unknown flag/field/enum fails closed without echoing rejected content.
- Exact prepared marker blocks every mutation at CLI and direct journal-v2 seams; only explicit migration resume/rollback may write.
- Empty subject/value/positional tokens, Unicode `Cf`, and whitespace/control-only tokens are usage/schema exit 2. Simultaneous inspect `--subject` and `--handoff` is exit 2 before continuity dispatch. Malformed existing `.codex`/store components are integrity exit 3 before any mutation.
- `--graph -graph.json` consumes `-graph.json` as opaque `context.options.graph`; ordered post-delimiter tokens remain `context.options.passthrough`. Both reach the selected Graphify command handler unchanged. T01S fake-handler tests execute zero runner/process/shell/network calls; only T04 may later forward them through the default handler to a runner.

## Zone ownership and waves

| Ticket | Wave | Exclusive write zone |
|---|---:|---|
| T01 (done) | 1 | entrypoint; `scripts/lib/core/`; closed v2 schemas/template; test aggregator/helpers/core suite; seed-only `migration/index.mjs`, `continuity/index.mjs`, `graphify/index.mjs` |
| T01R (failed evidence) | 2 | historical dirty paths: exact `core/cli.mjs`, `core/store.mjs`, `references/inspect-v1.schema.json`, `tests/core/integration-seams.test.mjs`; no active ownership |
| T01S | 3 | exact `core/cli.mjs`, `core/store.mjs`, `core/journal-v2.mjs`, `core/domain-v2.mjs`, `core/legacy-v1.mjs`, `references/v2-contract.schema.json`, `references/projection-v2.schema.json`, `references/inspect-v1.schema.json`, `tests/core/integration-seams.test.mjs`, `tests/core/truth-closure.test.mjs` |
| T02 | 4 | `scripts/lib/migration/`; `scripts/tests/migration/` |
| T03 | 4 | `scripts/lib/continuity/`; `scripts/tests/continuity/` |
| T04 | 4 | `scripts/lib/graphify/`; `scripts/tests/graphify/` |
| T05 | 5 | Skill/package documentation, rationale, security, examples, `.graphifyignore`, package validator/metadata; no runtime module/schema edits |

T01 is complete. T01R is terminal failed evidence, not a success dependency; T01S is blocked by accepted T01, is serialized after the terminal T01R attempt by an explicit `supersedes: 01R` edge, and takes exclusive ownership of the dirty T01R paths without reset/delete. Its additional five exact paths are the minimum required for direct append guarding, semantic fold validation, v1 JSON adaptation and one canonical schema family. After reviewed T01S, T02/T03/T04 restart fresh in wave 4, own directory-disjoint zones and may only read core/schemas/aggregator. T05 starts only after all three wave-4 commits and may read runtime/tests but not edit them.

## Security and WIP rules

- Preserve all unrelated/pre-existing WIP. Stage and commit only exact ticket zone; never `git add -A`, reset, restore, rebase, amend, delete, push or publish.
- Never read or write a real `.codex/project-memory/` consumer store. Tests use synthetic temporary Git repositories and fake data only.
- Never store/echo secrets, PII, absolute paths, raw logs/diffs/stdout/stderr, DB/customer/order records, Graphify payloads or opaque blobs.
- Preserve v1 bounds, lock ownership, newline commit, fsync/atomic projection, hard-link/reparse/containment and primary-worktree mutation refusal.
- Graphify is an optional subprocess boundary: no install/import/internals/update/extract/watch/hooks/network.
- Every ticket is one logical atomic commit after exact diff review and required checks; no push.

## Plan validation: merge, payback, neighbour, G3

- **Merge pass:** seven records remain because T01/T01R are immutable execution history. Among five pending tickets, T01S cannot merge with T02/T03/T04: it owns their shared frozen seams and must be reviewed before they fly; T02/T03/T04 remain separate independent failure domains; T05 must follow actual runtime behavior. No pending ticket is a boundary-only stub.
- **Payback:** T01S owns 15 paired acceptance checks across five core files, three schemas and two targeted tests; downstream tickets each still deliver a runnable end-to-end behavior with 8+ checks.
- **Neighbour:** T01R→T01S overlap is intentional and sequential after a terminal failed attempt. T02/T03/T04 share no wave-4 write path and have different public outcomes; T05 is wave 5 and owns no runtime/schema path.
- **G3 forward:** every live R01–R18i maps to at least one accepted or pending implementation ticket; D04–D11 map to T01S and their downstream owner; D12 is already recorded as plan/state evidence. No live requirement is orphaned.
- **G3 backward:** T01, T01S, T02, T03, T04 and T05 each cite direct R requirements; failed T01R remains only as requirement-linked historical evidence. No ticket or owned path is free-floating.
- **G3 complete:** every pending ticket has blocker, immutable wave, exclusive zone and contract return. Wave 4 zones are disjoint, `interfaces.md` is authoritative before restart, and state/manifest are published with the same seven records/five waves.

## Из таска 01 — runnable v2 core

- Store/version seam: `detectStoreVersion(...)`, `openStore(...)`.
- Domain seam: `validateDraft(draft, state)`, `foldV2(events)`, `canonicalV2(value)`.
- Journal seam: `initializeV2(...)`, `appendV2(...)`, `rebuildProjection(...)`.
- CLI baseline is extended only by T01S to `main(argv,{...,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?})`; helper reports version `2.0.0` while preserving the v1 command surface.
- Wave-2 module handlers are seeded in `scripts/lib/{migration,continuity,graphify}/index.mjs`; their owners replace only their own handler internals.
- Closed artifacts: v2 event contract, v2 projection, inspect v1 envelope and init-v2 template schemas.
- Test runner: `node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite <core|migration|continuity|graphify>`; no suite flag preserves the full v1 hardening path plus discovered suites.
- Known concern: `npm run check` stays red until T05 updates the package allowlist/hash contract for intentional new files; `npm run audit:dev` is green.
- Discovered contract D01: `TaskDef.requiredForGoal` is the only goal-completion membership flag; `userFacing` is presentation only.
- Discovered contract D02: planned `task.revised` attaches newly declared task-owned criteria without dangling references; it preserves task goal/owner/visibility/requiredness and is forbidden after start.
- Discovered contract D03: public callers cannot inject freshness authority into persistence; append/complete transitions re-observe live state through the internal journal/CLI seam.
- D03 signature rule: `appendV2(root,draft)` rejects extra options. CLI `io.clock` remains observable for init/non-authorizing paths only and is ignored neither silently nor for record freshness.

## Из failed таска 01R — evidence, не frozen seams

- Three repair cycles and a final blind review did not produce an accepted commit. The four-file dirty result is preserved for T01S to reconcile; it is not authority for downstream code.
- D04 migration routing remains required: parser exposes only `migrationAction=start|resume|rollback`; exact marker is `.codex/project-memory/MIGRATION.v1-to-v2.json`; marker-present `validate`/`doctor` route to migration operations, marker-present `inspect` fails exit 3, and migrated-v2 full validation uses the `readV2Journal(...,{validateLegacyArchive})` callback.
- D04 store paths: `storePaths(root)` adds `migrationMarker`, `historyV1`, `currentV1`; neither `MIGRATION.json` nor archive presence alone is treated as the prepared marker.
- D05 inspect contract: `inspect-v1.schema.json` is the closed structured envelope from the spec with exact coordinator/handoff conditional branches; narrative arrays cannot substitute for typed attention/failure/feedback/evidence/drift fields. Schema owns shape/bounds; final D08 assigns every remaining stable-ID, linkage, evidence, typed-branch and receipt-commit relation to the single pure `validateInspectSemantics(value)` seam after canonical schema success and before emission/acceptance.
- D05 history routing: v2 `history --subject` calls `handleInspectCommand({...context,operation:"history"},[])`; plain v2 history remains core and every valid v1 command remains on `legacy-v1` dispatch.
- D06 Graphify routing: core parses repo-relative `--graph`, integer `--timeout-ms` (1000–30000, default 10000) and one required query delimiter `--`; only post-delimiter tokens become `options.passthrough` and unknown pre-delimiter flags still fail closed. Injectable `graphifyCommandHandler` proves this dispatch without crossing into T04; production default is `handleGraphifyCommand`, whose future runner remains T04-owned.
- Final review additionally found D07–D11, outside T01R's authority: direct append barrier, semantic inspect, v1 dual surface, canonical receipt and robustness closure. T01S owns the complete correction.
- Reviewer scope incident is recorded only as observed: two read-only calls at workspace root returned generic exit 3, no data and no writes; no further store access occurred. It is not evidence of store contents or corruption.
- T02/T03/T04 consume only reviewed T01S seams in wave 4. They may not reinterpret option names, add fallback parsing, edit core/schema, or salvage a workaround from the failed attempt.
