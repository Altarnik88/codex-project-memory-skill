# 01T — Closed executable core truth matrix after failed 01R and 01S

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13
**Blocked by:** 01, 01U
**Supersedes:** 01R, 01S (both terminal failed evidence; neither is a success dependency)
**Волна:** 5
**Status:** pending
**Started history:** entered `in-progress` at `2026-08-16T18:23:55+03:00`; exact ten-path WIP preserved
**Last outcome:** `blocked` / hard-stop before acceptance or implementation commit; D14 moved the single out-of-zone fixture to prerequisite 01U
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Почему это новый таск

T01R завершился failed после 3 repair cycles и final blind review; accepted implementation commit отсутствует. T01S завершился failed после 2 repairs, 1 fresh changed-approach retry и 3 fresh blind review passes; implementation commit также отсутствует. Его final blocker groups сохраняются дословно: `public fileSystem authority`, `validator false/non-success`, `temp rename identity`, `v1 schema compatibility/canonical text`, `task verification recompute`, `goal/failure/handoff ownership`, `manual contradiction lifecycle`.

Первый запуск T01T начался в `2026-08-16T18:23:55+03:00` и hard-stopped без acceptance/commit, когда exhaustive `all-event-paths.test.mjs` потребовал выровнять task-failure `approachId`/`hypothesisId` с exact attempt вне этой десятипутевой зоны. D14 передаёт ровно этот fixture pending prerequisite T01U. T01T возвращён в pending, сохраняет started/WIP history и не может возобновиться до accepted T01U; ни hard-stop, ни будущий T01U PASS не принимают строку matrix.

Это не третий point repair. D13 меняет единицу приёмки: один исполнитель в fresh context обязан reconciliate preserved ten-path WIP и закрыть одну executable core matrix, связывающую direct append validation, replay, bounded projection data semantics, inspect schema/semantic + injected-routing fixtures, v1 additive compatibility и frozen I/O access/side-effect contracts. Ни один row, focused PASS или локальная правка не принимается отдельно. Live freshness и actual `inspect/history` rendering/observations остаются T03 acceptance. T01R/T01S files и state остаются неизменяемой историей; WIP не reset/delete/restore и не объявляется implementation evidence.

## Что должно заработать

Accepted T01 baseline остаётся runnable. Поверх него core получает одну непротиворечивую truth boundary: caller не может подменить filesystem или freshness authority; append и replay применяют одинаковую domain validation; persisted task axes recompute из canonical events; failure/lesson/handoff ownership и manual contradiction lifecycle одинаковы в journal и bounded projection data; inspect покрывается только closed schema/pure semantics/injected routing fixtures; additive v1 сохраняет byte/additive compatibility отдельными permissive refs; reads и projection install имеют descriptor/identity-bound bounds and side effects. Только после полного matrix review этот контракт становится frozen для T02/T03/T04; T03 отдельно доказывает live freshness и actual inspect/history behavior.

## Из брифа, дословно

> «чтобы агенты в чате в новых чатах помнили что было сделано»
>
> «с какими задачами агент или агенты не справились и что именно произошло не так»
>
> «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель»
>
> «агенты должны быть честны со мной на счет проделанной работы»
>
> «делали выводы если что-то не получилось или мне не понравилось»

## Разделы спецификации

«Модель v2»; «Авторитетный schema contract»; «Полные state machines»; «Детерминированные противоречия»; «Условные инварианты переходов»; «Сущности проекции»; «CLI и поведение»; inspect schema/semantic seam; «Безопасность, privacy и authority»; «Границы модулей и швы»; «D13 — закрытая executable matrix core truth closure»; «D14 — отдельный exhaustive all-event lineage fixture»; «Решения восстановления D07–D14». «Live freshness и drift» и actual «Inspect и rendering» остаются T03 acceptance inputs, не T01T implementation ownership.

## Planned frozen seams — implementation ещё не принят

```text
core/cli.mjs
  main(argv,{stdin,stdout,stderr,clock?,git,
             migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?})
  no public fileSystem/freshness/runner/renderer/migration-engine injection

core/store.mjs + core/journal-v2.mjs
  appendV2(root,draft) -> CommitReceipt; exactly two public arguments
  readV2Journal(root,{allowEmpty?,validateLegacyArchive?}) -> JournalRead
  validateLegacyArchive(context) must synchronously return literal true
  false | undefined | other non-true | Promise/thenable | throw -> MemoryError(exit 3)
  internal bounded reads: open -> fstat identity/bound -> read same descriptor -> fstat identity
  projection temp: write+fsync descriptor -> path identity equals retained descriptor -> rename -> fsync directory

core/domain-v2.mjs
  validateDraft(draft,state) -> ValidDraft
  validateInspectSemantics(value) -> same value
  foldV2(events) -> state recomputed only from validated events
  v2 canonical schema checks and semantic-only NFC checks are separate and both mandatory

core/legacy-v1.mjs + inspect-v1.schema.json
  bare valid v1 inspect/history retain byte/exit/stderr compatibility
  renderLegacyInspectV1(...) -> view="legacy-v1" via v1-specific bounded permissive refs
  legacy-v1 never uses typed v2 NFC/linkage semantics and never invents goal/task/freshness/handoff
```

No public caller-controlled filesystem object is accepted, even for tests. Tests use real synthetic temporary repositories, CLI subprocesses, the three downstream command-handler fakes already in contract, and externally coordinated filesystem identity races. Public extra options fail closed; they are not silently ignored. Internal descriptor/identity mechanics remain hidden implementation, but their observable access and side-effect contract is frozen by matrix rows below.

## Closed executable acceptance matrix

Every row is mandatory. Each row has at least one accepting fixture, one rejecting fixture and one exact core observation. A row is not green if only schema, imported function, ordinary `node --test` discovery or one side of the pair passed. T01T is not accepted until one fresh reviewer evaluates the whole matrix and a second fresh adversarial reviewer evaluates access/no-side-effect rows against the same candidate. No row claims live freshness or actual continuity `inspect/history` output; those remain T03.

| ID | Coupled surfaces | Accepting fixture | Rejecting fixture | Required observation |
|---|---|---|---|---|
| M01 | CLI/direct append authority | public `record` and `appendV2(root,draft)` accept one valid clean synthetic draft | third append argument, caller `fileSystem`, caller freshness evaluator/context or hidden alias | rejection before lock/write; no caller filesystem call; canonical tree identical |
| M02 | append schema/domain/transition | linked valid evidence→failure/lesson/attempt/handoff event appends once | unknown field/ref, wrong authority, forbidden transition, owner/task/attempt mismatch | same validator verdict through CLI and direct append; generic non-echo; zero writes on reject |
| M03 | archive validation/replay | migrated-v2 replay calls validator once; synchronous literal `true` permits result | `false`, `undefined`, `0`, object, Promise/thenable or throw | every non-true/non-sync result is exit 3; no journal/projection rewrite or success receipt |
| M04 | descriptor-bound bounded reads | safe regular journal/projection/marker/archive/legacy file is read from one validated descriptor under cap | pre-open unsafe type/link, post-open path swap, descriptor growth over cap, identity change or partial read | fail closed from descriptor evidence; no second path-open authority; read-only tree identical |
| M05 | replay semantic parity | canonical T01 history replays and full validate succeeds | hash-valid/schema-valid event with invalid lineage, task axis transition or contradiction membership | replay invokes the same domain invariants as append and rejects before trusting cached projection |
| M06 | bounded projection data semantics/task axes | delete/rebuild yields canonical-identical bytes; persisted evidence/feedback recomputes task verification/acceptance while execution stays historical | projection carries stale cached verification/acceptance, derives either from execution/report alone, or materializes live freshness | rebuilt bounded ProjectState/projection equals event-derived oracle; live freshness absent and deferred to T03 |
| M07 | projection temp install | retained temp descriptor identity still matches temp path at rename and target installs atomically | external helper swaps/relinks temp after fsync and before rename | mismatch exit 3; old canonical projection bytes/identity remain; only owned temp cleanup allowed |
| M08 | inspect schema/semantic + injected-routing fixtures | schema-valid coordinator/handoff object links goal failure, lesson, task attempt, assignment owner, terminal report outcome and selected evidence; fake handler receives exact context | wrong goal/task owner, lesson failure, attempt task/owner/outcome, reduced handoff or unequal evidence set/fields | canonical schema and pure shared semantic seam reject without mutation; injected core fixture proves routing only, not actual stdout/render/history |
| M09 | v1 raw/additive compatibility | existing valid v1 bare inspect/history exact goldens; additive JSON validates only its `legacy-v1` branch | continuity dispatch, typed goal/task/freshness/handoff inference or v2 canonical ref reused by legacy branch | raw bytes/exits unchanged; additive output bounded; invalid subject/handoff exit 2/no mutation |
| M10 | canonical schema vs NFC | v2 trim-stable, control-free, bounded NFC text/path passes schema then semantics | bounds/trim/`Cc|Cf`/path violations; separately, decomposed but otherwise schema-valid Unicode | first class rejected by schema; second rejected only by semantic NFC; both mandatory and distinguishable in test |
| M11 | manual contradiction data lifecycle | explicit `claim.disputed` over 2..50 unique active same-key claims creates durable contested ProjectState/projection set; explicit evidenced supersede/retract produces deterministic resolved data state | latest timestamp/authority, duplicate/1/51 IDs, cross-key/member mismatch, missing evidence or implicit active-claim disappearance | append/replay/bounded projection agree and retain adverse journal records; actual contested inspect/history observation remains T03 |
| M12 | full read/write side effects | successful append/install follows lock→validate→same-descriptor write/fsync→identity check→rename→directory fsync | marker, unsafe identity, validation/archive failure, inspect/replay failure | all rejects leave canonical journal/projection/archive bytes and identities unchanged; read-only commands create no store/lock/temp |

### Lineage oracle required by M02/M05/M08

- Task failure has task subject, exact current attempt, exact task owner and terminal outcome; goal failure has goal subject and explicit owner/responsible boundary without invented task.
- `LessonDef.failureId`, failure `lessonId`, task/goal subject and retry `respondsToFailureId` form one coherent lineage; mismatched task/goal ownership rejects at append and replay.
- Handoff assignment task/owner equals report attempt task/owner; report outcome equals terminal attempt outcome; accepted/rejected decision remains coordinator-owned and cannot mutate task verification by itself.
- Persisted task `verification` recomputes from latest authoritative evidence for every active non-waived criterion; `acceptance` recomputes from user feedback; neither is copied from task execution or handoff report. Freshness is absent from persisted projection and T03 alone computes/observes it from live context.

### Manual contradiction oracle required by M11

`claim.disputed` may only bind 2..50 unique existing active claims that form one compatible manual dispute set. It creates/retains a durable contradiction; authority and recency never resolve it. Resolution requires explicit evidenced `claim.superseded`/`claim.retracted` events naming the affected claims. Fold marks resolved only when those explicit events leave the set unambiguous; replay must reproduce the same bounded data lifecycle and journal retains both disputed claims plus resolution events. T03 separately proves their actual inspect/history visibility.

### Canonical/legacy split required by M09/M10

- V2 schema owns closed shape, bounds, enums, trim stability, `Cc|Cf` rejection and canonical repo-relative path syntax.
- V2 domain semantics owns Unicode NFC because Draft 2020-12 cannot express normalization. A decomposed string may be structurally schema-valid and still must fail semantic validation.
- `legacy-v1` additive definitions are separate bounded permissive refs matching the historically valid v1 data alphabet/shape. They do not `$ref` v2 `CanonicalText`/typed entity definitions and do not pass through `validateInspectSemantics`.
- Permissive means compatibility-only, not unbounded: size, array, object closure and the existing v1 safety/non-echo constraints remain.

## Testing rules

Reconcile preserved WIP only inside the ten exact paths; do not reset, restore, delete or import it as authority. Accepted T01U is a prerequisite baseline only: do not edit its `all-event-paths.test.mjs` path or claim its PASS as an M01–M12 verdict. Add/modify tests only in the two owned core files. Use public CLI subprocesses, direct public exports, real synthetic temp Git repositories, exact tree byte+identity snapshots, controlled helper processes for path/temp substitution and three command-handler fakes. No public filesystem injection, real runtime store, Graphify binary, network, secrets or consumer data.

Focused modules export `run()`; ordinary `node --test` discovery is not evidence. After the last implementation change run exactly:

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs').then((m) => m.run())"
node -e "import('./.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs').then((m) => m.run())"
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs
npm run check
npm run audit:dev
```

Before any T01T implementation commit, every T01T-focused check, both exported `run()` checks, the core suite, the default runner and `npm run audit:dev` must be green. `npm run check` must also always be executed and its exact result reported. If its only failure is the exact unchanged known T05-owned package-validator/allowlist gap, that result remains red and explicitly recorded, but by itself neither blocks the T01T commit nor becomes a green claim; T01T does not edit an eleventh path to repair it. Any additional or different `npm run check` failure blocks T01T. Do not inherit PASS from historical T01S output. Run each unchanged broad command once only after matrix-focused acceptance changed the candidate. Review returns matrix row IDs, not prose-only findings. Any unresolved matrix row means `FAILED`; do not shrink scope or start T02/T03/T04.

## Non-goals

- No migration engine/bytes/resume/rollback implementation (T02).
- No continuity renderer/live freshness/linked history implementation beyond frozen core routing and semantic contract (T03).
- No Graphify observation/query/runner behavior (T04); core only parses and dispatches bounded context.
- No Skill/README/security/examples/package/Autopilot implementation-state edits inside the implementation commit (T05/coordinator).
- No new event family, v2 epoch rewrite, public filesystem injection, hidden bypass, automatic repair, Graphify install/update/watch or model-compliance guarantee.

## Security и WIP boundaries

Never read/write a real `.codex/project-memory/` store. Do not touch the pre-existing `AGENTS.md` change. Exact ten-path ownership only; D14/T01U already owns the prerequisite all-event fixture, and any other eleventh implementation path is `BLOCKED` and requires another replan. Preserve failed T01R/T01S evidence, the T01T hard-stop/WIP history and all unrelated WIP; no reset, restore, delete, broad stage, amend, rebase or push. Errors remain generic and never echo rejected path/token/payload. No implementation commit exists until T01U is accepted, both fresh T01T reviews are clean and the full matrix/check contract is actually green.

## Expected commit scope

One fresh atomic implementation commit only after full matrix acceptance; all T01T-focused/exported-run/core/default/audit checks are green; and `npm run check` has executed and been reported: `Close Project Memory executable truth matrix`. The sole non-blocking exception is the exact unchanged known T05-owned package-validator/allowlist failure from `npm run check`: it stays explicitly red, is never reported as green, and remains for T05. Any additional/different `npm run check` failure or any failure in the required green checks blocks the commit. The commit contains exactly the ten owned paths, does not amend T01, and does not create commits for failed T01R/T01S. Planning edits are a separate logical change owned by the coordinator; no push.

## Contract return

```text
STATUS: DONE | FAILED | BLOCKED
COMMIT: <fresh sha or none>
MATRIX: M01..M12 each PASS|FAIL with paired-fixture verdict
AUTHORITY: <no public filesystem/freshness injection verdict>
REPLAY/PROJECTION: <same validation, task-axis recompute, temp identity verdict>
SCHEMA/LINEAGE: <typed inspect fixtures + goal/failure/lesson/handoff ownership; no actual inspect/history claim>
V1/CANONICAL: <raw/additive refs + schema/NFC split verdict>
CONTRADICTIONS: <explicit disputed/resolution lifecycle verdict>
I/O SIDE EFFECTS: <descriptor bounds, archive literal-true, zero-mutation verdict>
TESTS: <two exported run(), core, default, npm run check, npm run audit:dev; exact results, no inherited PASS>
FILES: <exact ten paths>
BLOCKERS/CONCERNS: <none or exact matrix row/out-of-zone seam>
```
