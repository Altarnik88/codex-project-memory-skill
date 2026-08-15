# Интерфейсы: Project Memory v2

**Ярус:** T2 · **тасков:** 5 · **волны:** 3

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

Основной end-to-end seam — публичный CLI в synthetic Git repositories. Единственный внешний injectable seam — `GraphifyRunner`; он нужен для exact argv/env/timeout tests без Graphify и сети. Test aggregation создаётся T01 и после этого только обнаруживает suite-файлы рекурсивно; T02/T03/T04 не редактируют aggregator.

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

## Публичные контракты T01

T01 обязан оставить эти seams runnable и frozen для wave 2:

```text
core/store.mjs
  detectStoreVersion(root) -> "uninitialized"|1|2|"interrupted-migration"
  openStore(root,{mode:"read"|"write"}) -> StoreHandle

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
references/inspect-v1.schema.json
assets/init-v2.template.json
```

Wave-2 implementations may fill their own stub module but may not change function names, schema files, CLI routing, exit codes or aggregator. A seam defect is `BLOCKED` and a coordinator re-cut, never a cross-zone edit.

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
| T01 | 1 | entrypoint; `scripts/lib/core/`; closed v2 schemas/template; test aggregator/helpers/core suite; seed-only `migration/index.mjs`, `continuity/index.mjs`, `graphify/index.mjs` |
| T02 | 2 | `scripts/lib/migration/`; `scripts/tests/migration/` |
| T03 | 2 | `scripts/lib/continuity/`; `scripts/tests/continuity/` |
| T04 | 2 | `scripts/lib/graphify/`; `scripts/tests/graphify/` |
| T05 | 3 | Skill/package documentation, rationale, security, examples, `.graphifyignore`, package validator/metadata; no runtime module/schema edits |

T01 is the only sequential shared-seam writer. After its reviewed commit, ownership of the three stub directories transfers to T02/T03/T04. In wave 2 the zones are directory-disjoint; they may only read `core/`, schemas and aggregator. T05 starts only after all three wave-2 commits and may read runtime/tests but not edit them.

## Security and WIP rules

- Preserve all unrelated/pre-existing WIP. Stage and commit only exact ticket zone; never `git add -A`, reset, restore, rebase, amend, delete, push or publish.
- Never read or write a real `.codex/project-memory/` consumer store. Tests use synthetic temporary Git repositories and fake data only.
- Never store/echo secrets, PII, absolute paths, raw logs/diffs/stdout/stderr, DB/customer/order records, Graphify payloads or opaque blobs.
- Preserve v1 bounds, lock ownership, newline commit, fsync/atomic projection, hard-link/reparse/containment and primary-worktree mutation refusal.
- Graphify is an optional subprocess boundary: no install/import/internals/update/extract/watch/hooks/network.
- Every ticket is one logical atomic commit after exact diff review and required checks; no push.

## Plan validation: merge, payback, neighbour, G3

- **Merge pass:** five → five. T01 is a runnable vertical core and the only prerequisite; combining migration, continuity or Graphify would destroy safe wave-2 parallelism and mix independent failure domains. T05 must follow all runtime results to document only what exists.
- **Payback:** each ticket owns a complete end-to-end behavior with 8+ acceptance checks; none is smaller than its fresh-context cost.
- **Neighbour:** adjacent tickets have distinct zones and different public outcomes. T02/T03/T04 share no wave-2 write path. T01 seed overlap is sequential and explicit; T05 is wave 3.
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
