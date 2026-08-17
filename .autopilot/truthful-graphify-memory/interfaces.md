# Интерфейсы: Project Memory v2

**Ярус:** T3 · **записей тасков:** 18 (3 done, 7 failed, 1 review blocked, 7 pending; T00P/T02A/T03/T04 candidate-WIP не принят) · **волны:** 17

> Amendment 2026-08-17 имеет приоритет для незавершённой работы. Исторические
> T01–T01Y seams ниже сохраняются как evidence; они не являются successor/user
> acceptance. Авторитетные новые seams и ownership находятся в последнем разделе.

Этот файл обязателен для каждого исполнителя. Таск не расширяет контракт и не редактирует чужую зону. Отсутствующая зависимость, несовместимый seam или потребность изменить shared-файл возвращается координатору как `BLOCKED`; исполнитель не делает произвольный install, не обходит контракт и не «чинит заодно» соседнюю зону.

## Границы, решённые в спецификации

| Модуль | Владеет | Выставляет | Прячет |
|---|---|---|---|
| `cli` | parsing, exit codes, stdout/stderr contract | `main(argv,{...,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?}) -> exitCode`; exactly three downstream handler injections, with defaults outside core; `io.clock` only for init/non-authorizing output, never record freshness; present own-data `clock`/`git` non-`undefined` values must be functions without reading unselected accessors | command routing и user-facing errors |
| `journal` | version detection, v1/v2 read, lock, append, atomic projection and migration-marker write barrier | `openStore(root)`, `assertMutationAllowed(root)`, `appendV2(root,draft)`; extra append options reject; direct append performs initial marker zero-draft-read → one stable snapshot/preflight → second marker recheck before store/lock, then stateful validation/persistence from snapshot with retained in-lock recheck; no migration engine/runner/renderer behavior | fsync order, file identities, hash chain, crash states |
| `domain-v2` | schemas, IDs, enums, transition invariants, deterministic fold | `validateDraft(draft,state)`, pure `validateInspectSemantics(value) -> same value`, `fold(events) -> ProjectState`; D21 projection uses singleton `legacyImportReceipt` plus record-only `legacyImports[0..50]` | event-specific payload rules, aggregate axes и shared post-schema cross-field truth |
| `freshness` | live source/time/Git comparison | `evaluate(evidence, live, now) -> fresh|stale|unknown|not_applicable` | predicate-specific drift rules |
| `render` | text and inspect JSON projections | `renderText(state,live)`, `renderInspectV1(state,live)` | stable ordering, warnings, truthfulness language |
| `graphify-adapter` | bounded observation and allowlisted subprocess query | `observe(options) -> Receipt`, `query(options) -> OrientationResult` | env filtering, timeout/caps, tolerant top-level probe |

Основной historical end-to-end seam — публичный v2 CLI в synthetic Git repositories. Process baselines: T01 core (`36ad329`), sole-file T01U fixture (`230646bfddcfb706527710883a0478228bce4ffa`) и exact-ten T01Y closure (`4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`). T01R/T01S/T01T/T01V/T01W/T01X и T00P terminal failed. T01Y security/user acceptance false. D29/T00P evidence остаётся non-authorizing; D30/D31 требует Git-first three-class T00Q package gate до fresh T02A review, затем T01Z successor contract. Preserved T00P/T02A/T03/T04 WIP остаётся candidate input. Historical three-handler v2 seam remains readable compatibility input, not a limit on the versioned successor CLI.

## Стек и версии

- Node.js ESM, `>=22 <25`; runtime без npm dependencies.
- Git CLI — repository/worktree/source identity и drift.
- npm `11.17.0` только как package command runner; Ajv `8.20.0` — dev-only schema/package validation.
- JSON Schema Draft 2020-12 для закрытых v2 event/projection/inspect contracts.
- SHA-256; v1 canonical hash остаётся совместимым, v2 epoch использует RFC 8785/JCS-compatible canonicalization для разрешённых JSON types.
- Windows, Linux, macOS; LF repository contract. Нельзя проектировать решение только под PowerShell.
- Static source first; never install Graphify or run lifecycle scripts. If locked npm dependencies are required, use only `npm ci --ignore-scripts`; missing Node/Git or failed locked setup is `BLOCKED: missing dependency <name>`.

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

Historical aggregator рекурсивно открывает files, но fresh D23 review доказал, что
28 files + 1 inline legacy register 0 `node:test` cases, не сообщают
found/executed/skipped и останавливаются на первом failure. Поэтому прежние
`23 passed / 0 failed` — file-level historical evidence, не current case PASS.
T01Z владеет finite registry/true registered cases и suites
`core|journal-races|migration|continuity|graphify|package`; T06 принимает только
case-level found/executed/passed/failed/skipped counts.

Accepted T01U не добавил runner или public runtime seam. Его public focused entry — exported fixture `run()`:

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs').then((m) => m.run())"
```

T01U сохранил этот public focused run, core suite и default runner baseline-compatible; focused/core/default/audit прошли, а `npm run check` остался red только на exact unchanged T05-owned allowlist gap. Это accepted D14 prerequisite evidence only и не принимает T01T/T01V/T01W/T01X/T01Y matrix.

## Accepted baselines и frozen contracts T01Y

T01 (`36ad329`) оставляет runnable core; T01U (`230646bfddcfb706527710883a0478228bce4ffa`) оставляет accepted sole-file D14 fixture. T01R/T01S/T01T/T01V/T01W/T01X завершены как **failed/unaccepted** с сохранённой repair/review evidence и без принятого core implementation commit. T01Y принял весь exact-ten candidate и только D20 delta в `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`; две fresh review CLEAN, core/default/audit/diff/static gates приняты, а check boundary остаётся T05-owned. Implementation accepted by process; security/user acceptance false. Следующие seams frozen для wave 10:

```text
core/store.mjs
  detectStoreVersion(root) -> "uninitialized"|1|2|"interrupted-migration"
  openStore(root,{mode:"read"|"write"}) -> StoreHandle
  storePaths(root) -> {store,history,current,migrationMarker,historyV1,currentV1}
  assertMutationAllowed(root) -> void | throws MemoryError(exit 3)
  readV2Journal(root,{allowEmpty?,validateLegacyArchive?}) -> JournalRead
  validateLegacyArchive(context) succeeds only by synchronous literal true
  false|undefined|other non-true|Promise/thenable|throw -> MemoryError(exit 3), no acceptance/write
  every bounded file read is open -> fstat/bound -> read same descriptor -> fstat/identity

core/domain-v2.mjs
  validateDraft(draft,state) -> ValidDraft | throws MemoryError
  state-independent terminal actor partition: goal.achieved=user|coordinator; task.completed=coordinator only
  validateInspectSemantics(value) -> same value | throws MemoryError(exit 3)
  value is exactly a schema-valid coordinator/handoff InspectView or canonical GraphifyReceiptV1
  pure post-schema checks own stable-ID/linkage/typed-branch/NFC/text-locator/commit relations; no local substitute
  foldV2(events) -> ProjectState
  D21 projection = legacyImportReceipt: MigrationReceiptState|null + legacyImports: LegacyImport[0..50]
  canonicalV2(value) -> string
  replay revalidates goal/failure/lesson/task/attempt/handoff ownership and explicit contradiction lifecycle
  task verification/acceptance recompute from criteria/evidence/user feedback, never execution/report cache

core/journal-v2.mjs
  initializeV2(root,input,{clock}) -> CommitReceipt
  appendV2(root,draft) -> CommitReceipt; exactly two public arguments; filesystem/freshness options reject
  direct append order = arity -> initial read-only assertMutationAllowed(root) with zero caller-draft reads -> one stable module-owned snapshot + terminal actor/shape preflight -> second read-only marker recheck -> openStore/Git-admin lock/stateful validation/write/fsync from snapshot; retained in-lock marker recheck remains required
  state-independent goal/task terminal actor authorization rejects before openStore/Git-admin lock/data mutation; hash-valid replay rejects before fold/projection mutation
  rebuildProjection(root) -> ProjectState
  every ordinary mutator invokes read-only assertMutationAllowed before its first mutation; direct append follows the stricter D18 order above
  projection temp write+fsync descriptor identity must equal temp path identity immediately before rename
  mismatch -> exit 3; prior canonical target unchanged; successful rename followed by directory fsync

core/legacy-v1.mjs
  existing raw inspect/history surface stays byte-compatible
  readLegacyInspectInput(root) -> validated bounded legacy fields (read-only)
  renderLegacyInspectV1(root,{clock,git}) -> schema-valid view="legacy-v1"
  legacy-v1 branch uses separate bounded permissive v1 refs, never v2 CanonicalText/typed/NFC refs

core/cli.mjs
  main(argv,{stdin,stdout,stderr,clock?,git,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?}) -> Promise<number>|number
  no caller-controlled fileSystem/freshness/runner/renderer/migration-engine argument or alias
  clock is observable only for init/non-authorizing output; record freshness always uses internal system observation
  migration context.operation = "migrate"|"validate-marker"|"validate-v1-archive"|"doctor-marker"
  options.migrationAction = "start"|"resume"|"rollback"
  continuity linked history = handleInspectCommand({...context,operation:"history"},[])
  v1 bare inspect/history and v1 inspect --json = legacy-v1; continuity is never called for a v1 store
  Graphify options = {graph,timeoutMs,passthrough}; passthrough begins after one required `--`
  handler defaults: migration->handleMigrationCommand, continuity->handleInspectCommand, graphify->handleGraphifyCommand
  each injected handler receives exact (context,args), is dispatch-only, and is one of the only three downstream injections
  handler context contains no filesystem/freshness authority, runner/process/shell/network, renderer or migration-engine object
  known option values are opaque even when beginning `-`; empty/Cf/control-only values and subject+handoff conflict fail exit 2
  present own data clock/git values are inspected without invoking user code; supplied non-undefined values must be functions
  accessor-backed clock/git remains lazy; unselected getter is unread, selected result validates before output/dispatch/mutation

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

T01Y accepted the bounded schemas and D13/D15–D20 matrix inherited from failed T01T/T01V/T01W/T01X in exact-ten commit `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`:

- `v2-contract.schema.json`: semantic FeedbackDef stays authoritative and the previously unreferenced legacy `GraphifyReceipt` `$def` is replaced by canonical `GraphifyReceiptV1`;
- `projection-v2.schema.json`: handoff state/report/decision coupling is closed; no journal format migration;
- `inspect-v1.schema.json`: three exact branches (`coordinator`, `handoff`, `legacy-v1`), goal-only failure attention, feedback/handoff coupling, full handoff detail and selected evidence locator shapes; it `$ref`s the canonical receipt. `legacy-v1` uses only v1-specific bounded permissive refs and never typed v2 canonical/NFC definitions. Draft 2020-12 owns closed shape/bounds/trim/control/path constraints but cannot prove Unicode NFC, primary stable-ID uniqueness, dynamic membership across arrays, typed-branch cross-field truth or commit-aligned equality. The single pure `domain-v2.validateInspectSemantics(value)` owns semantic-only NFC and those v2/receipt relations. Both schema and semantic layers are mandatory; T03/T04 call them in order and may not add a local substitute.

The old Graphify `$def` was not referenced by an event payload or projection field, so the planned replacement does not authorize a v2 journal rewrite. Projection/inspect artifacts are disposable only after replay/domain validation. D21 recuts only the projection representation: T02A separates the singleton receipt from 0..50 records in exactly `projection-v2.schema.json`, `core/domain-v2.mjs` and `tests/core/migration-invariants.test.mjs`; no event family, payload, epoch, inspect schema or global collection bound changes. D29/T00P is terminal failed evidence; D30's authoritative table below assigns the changed Git-first package architecture to T00Q, blocks T02A and preserves serialized T03/T04 inventory registration. A seam defect is `BLOCKED` and a coordinator re-cut, never a cross-zone edit.

## CLI/exit contract

- Existing v1 bare `inspect` and previously valid `history` invocations keep exact legacy behavior until explicit migration; additive v1 `inspect --json` yields only `view=legacy-v1`. V1 `--handoff|--subject` remain unsupported exit 2.
- V2 commands: `init --schema 2 --file`, `event template`, `event lint`, `record`, text/JSON `inspect`, subject/handoff `history`, `migrate --to 2`, `graphify observe|query`.
- Success `0`; schema/transition/security `2`; store/lock/path/migration integrity `3`; Graphify unavailable/failure `4`.
- JSON mode: exactly one JSON document on stdout; diagnostics only stderr; no ANSI.
- Read-only commands do not repair, truncate, checkpoint, query Graphify or raise freshness.
- Unknown flag/field/enum fails closed without echoing rejected content.
- Exact prepared marker blocks every mutation at CLI and direct journal-v2 seams; only explicit migration resume/rollback may write.
- Empty subject/value/positional tokens, Unicode `Cf`, and whitespace/control-only tokens are usage/schema exit 2. Simultaneous inspect `--subject` and `--handoff` is exit 2 before continuity dispatch. Malformed existing `.codex`/store components are integrity exit 3 before any mutation.
- `--graph -graph.json` consumes `-graph.json` as opaque `context.options.graph`; ordered post-delimiter tokens remain `context.options.passthrough`. Both reach the selected Graphify command handler unchanged. T01Y fake-handler tests execute zero filesystem/runner/process/shell/network calls; only T04 may forward them through the default handler to a runner.

## Zone ownership and waves

| Ticket | Wave | Exclusive write zone |
|---|---:|---|
| T01 (done) | 1 | entrypoint; `scripts/lib/core/`; closed v2 schemas/template; test aggregator/helpers/core suite; seed-only `migration/index.mjs`, `continuity/index.mjs`, `graphify/index.mjs` |
| T01R (failed evidence) | 2 | historical dirty paths: exact `core/cli.mjs`, `core/store.mjs`, `references/inspect-v1.schema.json`, `tests/core/integration-seams.test.mjs`; no active ownership |
| T01S (failed evidence) | 3 | historical ten-path WIP; no active ownership and no implementation commit |
| T01U (done) | 4 | accepted exact `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs`; fixture data only, no production/schema/helper/aggregator path |
| T01T (failed evidence) | 5 | historical uncommitted exact ten-path candidate; no active ownership and no implementation commit |
| T01V (failed evidence) | 6 | historical uncommitted exact ten-path candidate; no active ownership and no implementation commit |
| T01W (failed evidence) | 7 | historical uncommitted exact ten-path candidate; no active ownership and no implementation commit |
| T01X (failed evidence; repairs 2/2) | 8 | historical uncommitted exact ten-path candidate; no active ownership and no implementation commit |
| T01Y (done; process-accepted `4bb55b3`) | 9 | exact `core/cli.mjs`, `core/store.mjs`, `core/journal-v2.mjs`, `core/domain-v2.mjs`, `core/legacy-v1.mjs`, `references/v2-contract.schema.json`, `references/projection-v2.schema.json`, `references/inspect-v1.schema.json`, `tests/core/integration-seams.test.mjs`, `tests/core/truth-closure.test.mjs` |
| T00P (failed evidence; repairs 2/2) | 10 | uncommitted recursive-scanner candidate only; no active ownership and no implementation commit |
| T00Q (pending) | 11 | root `scripts/package-inventory.mjs`, package validator/tests, package scripts; lockfile only mechanical |
| T02A (review blocked; candidate-WIP preserved) | 12 | exact `references/projection-v2.schema.json`; `scripts/lib/core/domain-v2.mjs`; `scripts/tests/core/migration-invariants.test.mjs` |
| T01Z (pending) | 13 | successor core input/journal/domain/CLI; v3 schemas/templates; core+journal-races registry/tests; no migration/continuity/Graphify/docs implementation |
| T02 (pending) | 14 | `scripts/lib/migration/`; `scripts/tests/migration/` |
| T03 (pending; candidate-WIP preserved) | 14 | continuity module/tests + mechanical accepted-path package inventory delta |
| T04 (pending; candidate-WIP preserved) | 15 | Graphify module/tests + mechanical accepted-path package inventory delta; serialized after T03 |
| T05 (pending) | 16 | Skill/package references, security, examples, validator/metadata; no runtime edits |
| T06 (pending, read-only) | 17 | integrated suites, OS evidence, independent/security review and manifest audit; findings return to owner |

T01, T01U and T01Y are historical done; T01R/T01S/T01T/T01V/T01W/T01X and T00P are terminal failed. Security/user acceptance remain false. T00P/T02A/T03/T04 bytes are candidate input only. Historical waves 1–10 remain unchanged. T00Q is wave 11; T02A fresh review is wave 12; T01Z is wave 13; T02/T03 are wave 14; T04 is wave 15 solely to serialize shared inventory after T03; T05/T06 are waves 16/17.

## Security and WIP rules

- Preserve all unrelated/pre-existing WIP. Stage and commit only exact ticket zone; never `git add -A`, reset, restore, rebase, amend, delete, push or publish.
- Never read or write a real `.codex/project-memory/` consumer store. Tests use synthetic temporary Git repositories and fake data only.
- Never store/echo secrets, PII, absolute paths, raw logs/diffs/stdout/stderr, DB/customer/order records, Graphify payloads or opaque blobs.
- Preserve v1 bounds, lock ownership, newline commit, fsync/atomic projection, hard-link/reparse/containment and primary-worktree mutation refusal.
- Graphify is an optional subprocess boundary: no install/import/internals/update/extract/watch/hooks/network.
- Every ticket is one logical atomic commit after exact diff review and required checks; no push.

## Plan validation: merge, payback, neighbour, G3

- **Merge:** 18 is justified by ten immutable done/terminal-history records plus
  eight current work units. Failed T00P cannot be erased or merged; T00Q cannot
  merge with T02A because its changed root package gate must commit
  before candidate review; T01Z cannot merge with T02A because candidate
  projection WIP needs independent disposition first; T02/T03/T04 are separate
  write/failure domains; T05 cannot document before runtime; T06 is read-only.
- **Payback:** T00Q proves a bounded Git-first exact package and actual pack payload; T01Z then delivers the smallest successor end-to-end path (bounded input
  → append/replay/rebuild → inspect contract → registered cases). T02A/T02 close
  lossless migration, T03 continuity, T04 optional Graphify, T05 package, T06 proof.
- **Neighbour:** terminal T01R–T01X/T00P history and commits T01/T01U/T01Y remain intact.
  T00P/T02A/T03/T04 WIP is preserved as candidate bytes, not accepted or deleted.
- **G3 forward:** every live R01–R104 and D01–D31 maps in manifest to at least one
  done or pending ticket; no new requirement is `open`, `dropped` or orphaned.
- **G3 backward:** T00P preserves failed D29 evidence; T00Q pays D29/D30/D31 package-gate rows; T01Z pays D22/D23/D27 and the successor core rows; T02A/T02
  pay D21/D27/D28 and lossless migration; T03 pays continuity/filter/D28 rows;
  T04 pays Graphify coexistence D24/D25/D28; T05 pays progressive-disclosure
  package/docs; T06 pays D12/D23/D26/D28, the final matrix and review rows.
  Historical tickets retain original parents.
- **G3 complete:** state/interfaces/tickets publish 18 records and 17 waves. Wave 14
  T02/T03 zones are disjoint; T04 is serialized for shared inventory. Candidate/failed work is never acceptance.

## Из таска 01 — runnable v2 core

- Store/version seam: `detectStoreVersion(...)`, `openStore(...)`.
- Domain seam: `validateDraft(draft, state)`, `foldV2(events)`, `canonicalV2(value)`.
- Journal seam: `initializeV2(...)`, `appendV2(...)`, `rebuildProjection(...)`.
- T01Y preserves helper version `2.0.0` and freezes CLI extension only through `main(argv,{...,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?})`, preserving the v1 command surface without filesystem/freshness injection.
- Wave-2 module handlers are seeded in `scripts/lib/{migration,continuity,graphify}/index.mjs`; their owners replace only their own handler internals.
- Closed artifacts: v2 event contract, v2 projection, inspect v1 envelope and init-v2 template schemas.
- Test runner: `node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite <core|migration|continuity|graphify>`; no suite flag preserves the full v1 hardening path plus discovered suites.
- D29 supersedes the old T05-later assumption: `npm run check` is red before tests because the v1 whole-checkout package gate rejects committed HEAD paths. T00P then failed terminal review after repairs 2/2; D30 assigns its changed bounded Git-first replacement to T00Q before T02A. Historical core `23/0` and T00P `26/25/0/1` remain separate non-authorizing evidence.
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

The references to T01S above are preserved historical T01R outcome text; T01S later also failed and is not a frozen seam.

## Из failed таска 01S — evidence, не frozen seams

- Terminal accounting: 2 repairs, 1 fresh changed-approach retry, 3 fresh blind review passes, no implementation commit.
- Focused exported `run()` results remain historical repair evidence only. No broad post-review core/default/audit result is claimed; top-level accepted tests remain T01 `21 passed / 0 failed`.
- Final blocker groups are preserved verbatim: `public fileSystem authority`; `validator false/non-success`; `temp rename identity`; `v1 schema compatibility/canonical text`; `task verification recompute`; `goal/failure/handoff ownership`; `manual contradiction lifecycle`.
- These findings are coupled across core-owned append, replay, bounded projection data semantics, inspect schema/semantic fixtures, additive v1 and filesystem side effects. D13 therefore forbids accepting isolated point repairs or promoting one focused PASS; live freshness and actual inspect/history observations remain T03.
- Exact ten-path WIP is preserved without reset/delete and transfers to pending T01T as input only. T01T supersedes both failed attempts and is the sole planned owner of the matrix.

## Accepted T01U D14 one-file fixture

- **Only write path:** `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs`. Production, schemas, helpers, aggregator and all ten T01T paths remain read-only to T01U.
- **Lineage data:** each exhaustive task-failure fixture binds `attemptId`, `approachId` and `hypothesisId` to one exact attempt with coherent task/owner lineage; goal failure never invents an attempt.
- **Coverage:** all 45 previously covered event families and their accepting paths remain present; parity/error/positive assertions were not weakened.
- **Public baseline:** exported `run()`, core, default and audit passed; exact check result and sole-file diff were independently reviewed. This is prerequisite evidence only and never closes T01T/T01V/T01W/T01X/T01Y M01–M12.

Commit `230646bfddcfb706527710883a0478228bce4ffa` is accepted D14 implementation evidence only. It does not absorb or accept any exact ten-path core candidate.

## Failed T01T/T01V/T01W/T01X evidence and accepted T01Y D13/D15–D20 seams

- **T01T terminal result:** two repairs exhausted; `implementationAccepted=false`; `implementationCommit=null`.
- **Final review finding:** the first required fresh blind contract/schema review returned `NEEDS REPAIR` because `main` inspected allowed keys/descriptors but did not reject already present invalid `clock`/`git` value types.
- **Exact reproduction:** fresh synthetic repository, valid v2 init input, valid callable clock and own data `git: 0` returned exit 0 and created the store.
- **Evidence boundary:** truth exported `run()` passed but was insufficient because it lacked this regression. The second adversarial/access review and broad final gates were not run after the first review blocked acceptance.
- **T01V terminal result:** two repairs exhausted; `implementationAccepted=false`; `implementationCommit=null`. Final adversarial review returned `CLEAN` and integration exported `run()` exit 0, but final contract/schema/craft review returned `NEEDS REPAIR` and truth exported `run()` exit 1 on the unsynchronized descriptor-growth fixture.
- **D16 finding:** descriptor growth used a timer instead of synchronizing after the first real descriptor read. V2/v1 pre-rename fixtures asserted only failure/restored end-state, so removal of immediate old-CURRENT/rollback recheck still passed after later rollback cleanup.
- **T01W terminal result:** two repairs exhausted; `implementationAccepted=false`; `implementationCommit=null`. Repair2 truth/integration exports and one core suite passed, but both fresh final rereviews returned `NEEDS REPAIR`.
- **T01W adversarial finding:** public `appendV2` materialized/wrote/fsynced the Git-admin lock before state-independent goal/task actor rejection; cleanup was after mutation. Its pure oracle covered only subagent, not the full five-actor/public-append/hash-valid-replay surface.
- **T01W contract/craft finding:** production actor partition was coherent, but manual feedback state lacked projection-required `disposition`, `statement` and `derivedFromEventIds`; the oracle was not mutation-sensitive for five actors, append and replay. Focused PASS is preserved as candidate evidence only; no security or user acceptance is claimed.
- **T01X terminal result:** repairs `2/2` exhausted; `implementationAccepted=false`; `securityAccepted=false`; `userAccepted=false`; `implementationCommit=null`. Final behavior rereview was `CLEAN`, truth exported `run()` exit 0, integration exported `run()` exit 0 and all other cumulative D13–D19 paths clean. Final I/O rereview returned `NEEDS REPAIR` solely because the retained in-lock append marker recheck lacked a mutation-sensitive oracle: the D19 getter-created marker always rejected at the second pre-lock check, so deleting only the later guard stayed green.
- **Ownership:** T01Y exact-ten commit `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec` accepts the cumulative D13/D15–D19 candidate plus only D20 deterministic post-lock/pre-recheck marker oracle. No subset, matrix row or T01T/T01V/T01W/T01X executor report is accepted independently.

- **Authority:** public `main`/store/journal/legacy exports expose no caller-controlled filesystem or freshness authority. `appendV2(root,draft)` accepts exactly two arguments; extra options reject.
- **D15 option values:** `main` rejects an own data `clock`/`git` supplied non-`undefined` non-function before route effects, including valid init plus `git: 0`; it checks the descriptor value without invoking user code. Accessor-backed dependencies remain lazy, unselected getters remain unread, and a selected result validates before output/dispatch/mutation. Fresh-repo regression requires zero store/lock/temp/output effects and mutation sensitivity.
- **D16 descriptor growth:** fixture observes the first real descriptor read, then deterministically grows that same file over cap before the protected path completes, without timer/sleep. Generic fail-closed and a safe companion are required; removing the descriptor recheck must fail the test.
- **D16 pre-rename phase:** v2/v1 fixtures synchronize after temp `1n` and prior CURRENT/rollback `2n`, add alias `3n`, then prove post-rename/install phase was never reached and prior bytes/identity were never replaced. Removing immediate recheck must reach a forbidden observable phase and fail; a merely restored final state is insufficient.
- **D17 actor preflight:** after D18 initial read-only marker authority, state-independent `goal.achieved` actor partition (`user|coordinator`) and `task.completed` partition (`coordinator` only) validate on the D19 snapshot and reject before second marker recheck, `openStore`, Git-admin lock/write/fsync and canonical-store/fold/projection mutation. State-dependent feedback/evidence/criteria/lineage rules remain transition validation on that same snapshot and are not overclaimed as state-free preflight.
- **D17 executable paths:** schema-complete matrices cover `user|coordinator|subagent|tool|migration`; forbidden public append on safe real root proves no lock/data mutation and canonical tree/identity unchanged, while hash-valid replay snapshots each envelope once and rejects before fold/projection mutation. Every actor/path row must fail when its guard is removed.
- **D18 marker-first prefix:** direct append starts arity → read-only `assertMutationAllowed(root)` with zero caller-draft reads. Exact hostile/malformed-root direct-append fixture observes zero draft reads, not zero root reads; the real-root no-lock/data/tree-identity oracle remains load-bearing. D19 owns the subsequent snapshot/second-marker order.
- **D19 stable snapshot:** caller draft/envelope is non-authoritative until one stable module-owned snapshot; shape/actor/hash/full transition/reducer/persistence consume only that validated snapshot. Accessor-mutation and hash-valid fold/replay matrices fail on validate-then-clone, discarded validated return, repeated caller access or reducer/persistence input from the caller object.
- **D19 marker rechecks:** append runs initial marker → snapshot/preflight → second read-only marker recheck → `openStore`/lock → retained in-lock marker recheck → stateful validation/write. A getter-created marker rejects on the second check before lock/data mutation; that fixture does not prove the retained in-lock branch.
- **D20 retained in-lock oracle:** deterministic append fixture creates the prepared marker after second pre-lock check and exact owned lock acquisition but before retained recheck. A phase observer proves that branch executed; rejection precedes journal/projection write, HISTORY/CURRENT/repository bytes and identities remain unchanged, marker is retained, cleanup is lock-ownership-safe, and deleting only the retained recheck makes the fixture red. Existing test barrier is preferred; no production hook unless diagnosis proves it unavoidable.
- **Archive validator:** `validateLegacyArchive(context)` is synchronous and succeeds only on literal `true`. `false`, `undefined`, any other non-true value, Promise/thenable or throw is integrity exit 3 and cannot authorize replay/projection.
- **Reads:** bounded journal/projection/marker/archive/legacy reads bind type, link count, cap and identity to one open descriptor; post-read descriptor identity must still match. Reopening the path cannot replace that authority.
- **Projection install:** temp bytes are written and fsynced through a retained descriptor; immediately before rename the temp path identity must equal that descriptor identity. Mismatch leaves the prior canonical projection unchanged; success fsyncs the directory.
- **V1 additive:** `legacy-v1` uses separate bounded permissive schema refs and retains raw goldens. It never references typed v2 canonical/NFC definitions or enters continuity/shared v2 semantic validation.
- **Canonical split:** JSON Schema owns closed shape, bounds, trim/control/path checks; domain semantics separately owns Unicode NFC. Both must pass for v2, and tests distinguish their failure boundaries.
- **Task axes:** replay/fold recomputes persisted verification from active criteria/evidence and acceptance from user feedback; execution and handoff report never supply those values. Freshness is not persisted in projection and its live computation/observation remains T03.
- **Lineage:** append and replay enforce coherent goal/failure/lesson/task/attempt/handoff subject and owner links plus terminal report outcome equality.
- **Contradictions:** `claim.disputed` creates durable contested ProjectState/projection state; only explicit evidenced supersede/retract events may resolve it. Recency, authority or disappearance during fold never resolves it silently. Actual inspect/history visibility remains T03 acceptance.

- **T03 boundary:** T01Y freezes closed inspect schemas, pure semantic validators, bounded projection data and injectable core routing fixtures only. It does not render continuity output, read live Git/source/clock freshness, or prove actual `inspect/history` observations.

The T01Y bullets are frozen by process through exact-ten commit `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`, two wholly fresh CLEAN reviews, both exported review runs, core/default/audit and static/scope gates, with only the declared T05 package-validator boundary red. This is implementation acceptance, not independent security acceptance or the user's acceptance.

## Amendment 2026-08-17 — authoritative successor seams

| Owner | Public seam | Must remain hidden / forbidden |
|---|---|---|
| T01Z `input-v3` | public `appendV3(root,textOrBytes)`; internal branded frozen snapshot only | caller object/Proxy/accessor reads, unbounded clone/stringify, caller fs/freshness authority |
| T01Z `journal-v3` | `appendV3`, `replayV3`, `rebuildV3({dryRun})` | marker/lock/fsync/identity/JCS order and test barriers |
| T01Z `domain-v3` | exact Result/17 entities/enums/actors/evidence/freshness schemas + reducer; first-class `NextActionV1` | registry parity, actor/transition/authorizing-evidence rules |
| T01Z `cli-v2` | ten top-level commands, exact filters/exits, bounded atomic output | no partial stdout, network, install, daemon/background |
| T01Z/T06 `test-registry` | suites `core|journal-races|migration|continuity|graphify|package`; case counts | no zero-case/file-PASS/first-fail false green |
| T00Q `package-gate` | bounded Git-first union of exact distributable/repo-only/repository-metadata sets + bounded actual npm-pack payload + counted cases | metadata exactly `package-lock.json`; pack equals distributable only; no recursive enumeration; bidirectional missing/extra/untracked rejection |
| T02A/T02 `migration` | v1/v2→v3 dry-run/start/resume/rollback + MigrationReceiptV2 | exact original IDs, full-journal bounded staging, one atomic commit, phase/idempotence/no-inference |
| T03 `continuity` | coordinator inspect, top-level handoff, history/entity drill-down/filter closure | unrelated records, raw payloads, local shadow schema/validator |
| T04 `graphify` | observe + version-qualified `query|path|explain` | Graphify authority, sidecars, generic argv, credentials, PM writes |
| T05 `package` | short SKILL + exact nine references + examples/validator | extra Skill README/CHANGELOG, duplicated authority, runtime data |
| T06 verification | integrated/OS evidence, independent and security review, manifest audit | implementation edits; findings return to owning ticket |

### Normative operation and delivery boundaries

- `inspect|history|handoff|validate|doctor|rebuild --dry-run|migrate --dry-run`
  use bounded selected-input reads only: no mutation lock, temp/marker/store/Git/
  worktree/external write, network or Graphify discovery/execution. Adapter or
  irrelevant platform-security failure cannot obstruct an ordinary safe command.
- Migration preserves each original record ID exactly. Unsafe/duplicate/colliding
  ID rejects no-effect. It prevalidates/builds the complete candidate journal and
  separate receipt in bounded staging, then has one atomic authoritative commit.
  Pre-commit errors are no-effect; post-commit projection failure is success with a
  stale projection/rebuild route. Recovery trusts only the complete journal chain
  and terminal receipt, never partial subject records.
- Static official source comes first. No untrusted binary/lifecycle/third-party code
  executes without recorded necessity/version/hash/scope/containment. Required
  lockfile setup is only `npm ci --ignore-scripts`; Graphify is never installed.
- Every executor first proves the smallest E2E. Two failed fixes under one
  hypothesis force a changed approach; three non-progress actions force replan.
  Intermediate updates always contain `CHANGED`, `VERIFIED`, `EVIDENCE`, `FAILURES`,
  `UNKNOWNS`, `NEXT`; none of those fields implies acceptance.
- T06 final output enumerates architecture, files, every-row matrix, evidence/test
  results and counts, limitations, unconfirmed claims, migration, handoff, Graphify
  status/version and honest overall status, then separate `USER_ACCEPTANCE`.

### T00Q Git-first package authority

T00P is terminal failed evidence: repairs `2/2`, no implementation commit, and
implementation/security/user acceptance false. Its `26 found / 25 passed / 0
failed / 1 Windows EPERM symlink SKIP` author result did not detect a tracked
contract-omitted extra and did not bound recursive enumeration before 2048.

T00Q removes recursive filesystem enumeration. It captures bounded NUL output from
`git ls-files -z --cached --others --exclude-standard` through argv array,
`shell:false`, minimal credential-free environment, timeout and byte/path/name
caps; exact bidirectional equality with the union of distributable, exact repo-only
run/provenance, and exact repository-metadata paths rejects missing, extra and
untracked paths. Repository metadata is initially exactly `package-lock.json` and
never a glob/prefix. It directly `lstat`s the forbidden runtime root even
when ignored, validates safe components/contained real paths/link counts/reparse
state for every returned path, and reads only immutable fixtures through retained
bounded descriptors. A separately bounded
`npm pack --dry-run --json --ignore-scripts` observation must enumerate exactly the
distributable set and no repo-only or repository-metadata path. Neither observation may install, run
lifecycle scripts, write a tarball, use network, or authorize another truth axis.

### T01Z bounded JSON authority

`appendV3` performs marker authority before any input read, then primitive/UTF-8
cap, iterative lexical depth/item/token/duplicate-key/Unicode/safe-int scan,
JSON.parse, iterative freeze/brand/JCS, second marker check and only then store/lock.
Replay uses the same bounded line capture. Unbranded object/Proxy/accessor rejects
without property reads. No-effect oracle snapshots journal/projection/lock/temp/Git/
worktree/external sentinel; only actually executed OS surface may be PASS.

### T04 version-qualified runner

For verified Graphify v0.9.45, exact argv contracts are `query <question>
[--dfs] [--context X] [--budget N]`, `path <source> <target>
[--directed|--undirected]`, `explain <node>`. Runner uses a module-owned graph-only
snapshot so explain sees no learning/source sidecars; pre/post detects
`cache/last_query_stamp`. Receipt requires nodes and links|edges counts, separates
CLI version from unknown producer version and is always non-authorizing. Output cap
is exit 4 with zero partial stdout; process tree is terminated.

### Verification boundary

Historical `23/0` is file-level evidence only. Current acceptance requires nonzero
registered case counts and exact found/executed/passed/failed/skipped totals. OS-
specific unavailable cases are explicit SKIP; absent and poisoned-PATH Graphify
must leave every ordinary Project Memory command equivalent.
