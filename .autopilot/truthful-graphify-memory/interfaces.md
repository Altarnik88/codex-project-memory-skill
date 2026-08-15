# Интерфейсы: Project Memory v2

**Ярус:** T2 · **тасков:** 6 · **волны:** 4

Этот файл обязателен для каждого исполнителя. Таск не расширяет контракт и не редактирует чужую зону. Отсутствующая зависимость, несовместимый seam или потребность изменить shared-файл возвращается координатору как `BLOCKED`; исполнитель не устанавливает package, не обходит контракт и не «чинит заодно» соседнюю зону.

## Границы, решённые в спецификации

| Модуль | Владеет | Выставляет | Прячет |
|---|---|---|---|
| `cli` | parsing, exit codes, stdout/stderr contract | `main(argv, io) -> exitCode`; `io.clock` only for init/non-authorizing output, never record freshness | command routing и user-facing errors |
| `journal` | version detection, v1/v2 read, lock, append, atomic projection, migration | `openStore(root)`, `appendV2(root,draft)`, `migrateV1DryRun()`, `migrateV1()`; extra append options reject | fsync order, file identities, hash chain, crash states |
| `domain-v2` | schemas, IDs, enums, transition invariants, deterministic fold | `validateDraft(draft,state)`, `fold(events) -> ProjectState` | event-specific payload rules и aggregate axes |
| `freshness` | live source/time/Git comparison | `evaluate(evidence, live, now) -> fresh|stale|unknown|not_applicable` | predicate-specific drift rules |
| `render` | text and inspect JSON projections | `renderText(state,live)`, `renderInspectV1(state,live)` | stable ordering, warnings, truthfulness language |
| `graphify-adapter` | bounded observation and allowlisted subprocess query | `observe(options) -> Receipt`, `query(options) -> OrientationResult` | env filtering, timeout/caps, tolerant top-level probe |

Основной end-to-end seam — публичный CLI в synthetic Git repositories. Единственный внешний injectable seam — `GraphifyRunner`; он нужен для exact argv/env/timeout tests без Graphify и сети. Test aggregation создан T01 и после этого только обнаруживает suite-файлы рекурсивно; T01R добавляет ровно один targeted core seam test, а T02/T03/T04 не редактируют aggregator.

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

## Публичные контракты T01 + T01R

Завершённый T01 оставляет runnable core, а T01R закрывает только подтверждённые integration gaps. После reviewed T01R commit эти seams frozen для wave 3:

```text
core/store.mjs
  detectStoreVersion(root) -> "uninitialized"|1|2|"interrupted-migration"
  openStore(root,{mode:"read"|"write"}) -> StoreHandle
  storePaths(root) -> {store,history,current,migrationMarker,historyV1,currentV1}
  readV2Journal(root,{allowEmpty?,validateLegacyArchive?}) -> JournalRead

core/domain-v2.mjs
  validateDraft(draft,state) -> ValidDraft | throws MemoryError
  foldV2(events) -> ProjectState
  canonicalV2(value) -> string

core/journal-v2.mjs
  initializeV2(root,input,{clock}) -> CommitReceipt
  appendV2(root,draft) -> CommitReceipt; any extra options reject
  rebuildProjection(root) -> ProjectState

core/cli.mjs
  main(argv,{stdin,stdout,stderr,clock?,git,graphifyRunner?}) -> Promise<number>|number
  clock is observable only for init/non-authorizing output; record freshness always uses internal system observation
  migration context.operation = "migrate"|"validate-marker"|"validate-v1-archive"|"doctor-marker"
  options.migrationAction = "start"|"resume"|"rollback"
  continuity linked history = handleInspectCommand({...context,operation:"history"},[])
  Graphify options = {graph,timeoutMs,passthrough}; passthrough begins after one required `--`

migration/index.mjs
  handleMigrationCommand(context,args) -> exitCode

continuity/index.mjs
  handleInspectCommand(context,args) -> exitCode
  createLiveContext(root,{clock,git}) -> LiveContext

graphify/index.mjs
  handleGraphifyCommand(context,args) -> exitCode
```

Closed schemas delivered by T01:

```text
references/v2-contract.schema.json
references/projection-v2.schema.json
assets/init-v2.template.json
```

T01R closes `references/inspect-v1.schema.json` against the complete structured envelope in the spec, including coordinator/handoff branches and all element definitions. Wave-3 implementations may fill their own stub module but may not change function names, schema files, CLI routing, exit codes or aggregator. A seam defect is `BLOCKED` and a coordinator re-cut, never a cross-zone edit.

## CLI/exit contract

- Existing v1 commands keep behavior until explicit migration.
- V2 commands: `init --schema 2 --file`, `event template`, `event lint`, `record`, text/JSON `inspect`, subject/handoff `history`, `migrate --to 2`, `graphify observe|query`.
- Success `0`; schema/transition/security `2`; store/lock/path/migration integrity `3`; Graphify unavailable/failure `4`.
- JSON mode: exactly one JSON document on stdout; diagnostics only stderr; no ANSI.
- Read-only commands do not repair, truncate, checkpoint, query Graphify or raise freshness.
- Unknown flag/field/enum fails closed without echoing rejected content.

## Zone ownership and waves

| Ticket | Wave | Exclusive write zone |
|---|---:|---|
| T01 (done) | 1 | entrypoint; `scripts/lib/core/`; closed v2 schemas/template; test aggregator/helpers/core suite; seed-only `migration/index.mjs`, `continuity/index.mjs`, `graphify/index.mjs` |
| T01R | 2 | exact `core/cli.mjs`, `core/store.mjs`, `references/inspect-v1.schema.json`, `tests/core/integration-seams.test.mjs`; no other core/schema/test path |
| T02 | 3 | `scripts/lib/migration/`; `scripts/tests/migration/` |
| T03 | 3 | `scripts/lib/continuity/`; `scripts/tests/continuity/` |
| T04 | 3 | `scripts/lib/graphify/`; `scripts/tests/graphify/` |
| T05 | 4 | Skill/package documentation, rationale, security, examples, `.graphifyignore`, package validator/metadata; no runtime module/schema edits |

T01 is complete. T01R is the only remaining sequential shared-seam writer and is blocked by T01; its four exact paths intentionally overlap only the earlier, finished T01 zone. After reviewed T01R, T02/T03/T04 restart from the current T01+T01R baseline in wave 3, own three directory-disjoint zones and may only read `core/`, schemas and aggregator. They do not reuse or work around a failed earlier wave-2 implementation; pre-existing overlap in an owned zone is `BLOCKED`, not permission to reset/delete it. T05 starts only after all three wave-3 commits and may read runtime/tests but not edit them.

## Security and WIP rules

- Preserve all unrelated/pre-existing WIP. Stage and commit only exact ticket zone; never `git add -A`, reset, restore, rebase, amend, delete, push or publish.
- Never read or write a real `.codex/project-memory/` consumer store. Tests use synthetic temporary Git repositories and fake data only.
- Never store/echo secrets, PII, absolute paths, raw logs/diffs/stdout/stderr, DB/customer/order records, Graphify payloads or opaque blobs.
- Preserve v1 bounds, lock ownership, newline commit, fsync/atomic projection, hard-link/reparse/containment and primary-worktree mutation refusal.
- Graphify is an optional subprocess boundary: no install/import/internals/update/extract/watch/hooks/network.
- Every ticket is one logical atomic commit after exact diff review and required checks; no push.

## Plan validation: merge, payback, neighbour, G3

- **Merge pass:** six → six. T01R is justified by three confirmed shared-seam blockers and is the smallest single repair because splitting `cli/store/inspect-schema` would create mutually dependent core commits. Combining it with T02, T03 or T04 would reintroduce cross-zone writes; combining migration, continuity and Graphify would mix independent failure domains. T05 must follow all runtime results to document only what exists.
- **Payback:** each ticket owns a complete end-to-end behavior with 8+ acceptance checks; T01R closes D04–D06 together because all are shared CLI/schema routing, while downstream tickets each repay a fresh context with a runnable behavior.
- **Neighbour:** T01→T01R is deliberate sequential overlap on four exact paths. T02/T03/T04 share no wave-3 write path and have different public outcomes; T05 is wave 4 and owns no runtime/schema path.
- **G3 forward:** R01–R18i all appear in at least one ticket; no live requirement is orphaned.
- **G3 backward:** every ticket cites direct R requirements plus the attached architecture decisions from the spec; no free-floating subsystem.
- **G3 complete:** every ticket has blocker, wave, exclusive zone and contract return. Interfaces are seeded before execution. State/manifest publication is deliberately not performed here because the parent task explicitly forbids edits to those files.

## Из таска 01 — runnable v2 core

- Store/version seam: `detectStoreVersion(...)`, `openStore(...)`.
- Domain seam: `validateDraft(draft, state)`, `foldV2(events)`, `canonicalV2(value)`.
- Journal seam: `initializeV2(...)`, `appendV2(...)`, `rebuildProjection(...)`.
- CLI seam: `main(argv, io)`; helper reports version `2.0.0` while preserving the v1 command surface.
- Wave-2 module handlers are seeded in `scripts/lib/{migration,continuity,graphify}/index.mjs`; their owners replace only their own handler internals.
- Closed artifacts: v2 event contract, v2 projection, inspect v1 envelope and init-v2 template schemas.
- Test runner: `node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite <core|migration|continuity|graphify>`; no suite flag preserves the full v1 hardening path plus discovered suites.
- Known concern: `npm run check` stays red until T05 updates the package allowlist/hash contract for intentional new files; `npm run audit:dev` is green.
- Discovered contract D01: `TaskDef.requiredForGoal` is the only goal-completion membership flag; `userFacing` is presentation only.
- Discovered contract D02: planned `task.revised` attaches newly declared task-owned criteria without dangling references; it preserves task goal/owner/visibility/requiredness and is forbidden after start.
- Discovered contract D03: public callers cannot inject freshness authority into persistence; append/complete transitions re-observe live state through the internal journal/CLI seam.
- D03 signature rule: `appendV2(root,draft)` rejects extra options. CLI `io.clock` remains observable for init/non-authorizing paths only and is ignored neither silently nor for record freshness.

## Из таска 01R — frozen integration seams

- D04 migration routing: parser exposes only `migrationAction=start|resume|rollback`; exact marker is `.codex/project-memory/MIGRATION.v1-to-v2.json`; marker-present `validate`/`doctor` route to migration operations, marker-present `inspect` fails exit 3, and migrated-v2 full validation uses the `readV2Journal(...,{validateLegacyArchive})` callback.
- D04 store paths: `storePaths(root)` adds `migrationMarker`, `historyV1`, `currentV1`; neither `MIGRATION.json` nor archive presence alone is treated as the prepared marker.
- D05 inspect contract: `inspect-v1.schema.json` is the closed structured envelope from the spec with exact coordinator/handoff conditional branches; narrative arrays cannot substitute for typed attention/failure/feedback/evidence/drift fields.
- D05 history routing: v2 `history --subject` calls `handleInspectCommand({...context,operation:"history"},[])`; plain v2 history remains core and every valid v1 command remains on `legacy-v1` dispatch.
- D06 Graphify routing: core parses repo-relative `--graph`, integer `--timeout-ms` (1000–30000, default 10000) and one required query delimiter `--`; only post-delimiter tokens become `options.passthrough` and unknown pre-delimiter flags still fail closed.
- T02/T03/T04 consume these exact seams in wave 3. They may not reinterpret option names, add fallback parsing, edit core/schema, or salvage a workaround from the blocked earlier attempt.
