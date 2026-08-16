# 01S — Core truth closure after failed 01R

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11
**Blocked by:** 01
**Supersedes:** 01R (terminal failed evidence; not a success dependency)
**Superseded by:** 01T
**Волна:** 3
**Status:** failed (2 repairs, 1 retry, 3 fresh blind review passes; no implementation commit)
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Terminal outcome — preserved failure history

T01S завершён как `failed`: выполнены ровно 2 repairs, 1 fresh changed-approach retry и 3 fresh blind review passes; implementation commit не создан. Focused exported `run()` evidence из repair остаётся историческим и не означает принятие, broad core/default/audit checks после final review не заявляются, а top-level accepted test state остаётся на последнем принятом T01 baseline.

Final blocker groups, verbatim:

- `public fileSystem authority`
- `validator false/non-success`
- `temp rename identity`
- `v1 schema compatibility/canonical text`
- `task verification recompute`
- `goal/failure/handoff ownership`
- `manual contradiction lifecycle`

Три fresh pass не дали `clean/clean`: changed-approach review показал, что эти группы пересекают append, replay, projection, inspect, v1 compatibility и I/O side effects. Поэтому point repair T01S не принимается, его exact ten-path WIP сохраняется без reset/delete, а новый T01T должен закрыть одну executable matrix D12. Ни один downstream таск не использует T01S как success dependency.

## Почему это новый таск

T01R прошёл три repair cycles и final blind review без accepted commit. Последний review обнаружил связанные противоречия, которые невозможно честно закрыть в прежней четырёхфайловой зоне: direct `appendV2` требует `journal-v2.mjs`; feedback/handoff semantics требуют `domain-v2.mjs` и projection schema; v1 additive JSON требует `legacy-v1.mjs`; Graphify receipt требует единственного `$def` в v2 contract. Продолжать четвёртый repair тем же контрактом запрещено. T01S стартует в fresh context, сохраняет текущий dirty T01R work как вход и не reset/delete/overwrite его вслепую. Repair-1 после T01S blind review уточняет только dispatch parity, pure semantic ownership и отклоняющие fixtures; 30 requirements, 15 paired rows, wave, zone и вся prior failure/reviewer evidence не меняются.

## Что должно заработать

Core имеет один непротиворечивый truth boundary до повторного запуска migration/continuity/Graphify: prepared marker блокирует любой общий mutation seam; inspect branches семантически закрыты; v1 legacy compatibility и fresh-chat JSON разделены; Graphify использует один receipt type; malformed paths и empty argv дают точные безопасные exit boundaries; leading-dash repo paths остаются opaque data.

## Из брифа, дословно

> «чтобы агенты в чате в новых чатах помнили что было сделано»
>
> «что сделано плохо»
>
> «главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать и критерии качества работы»
>
> «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель»
>
> «агенты должны быть честны со мной на счет проделанной работы»

## Авторитетные решения

### D07 — prepared marker как write barrier

- Exact safe marker — только `.codex/project-memory/MIGRATION.v1-to-v2.json`.
- `assertMutationAllowed(root)` выдаёт generic integrity exit 3 при marker и не имеет `force`, callback или caller-controlled bypass.
- CLI блокирует v1/v2 `init`, `checkpoint`, `record`, rebuild/repair и `migrate start`; `journal-v2` независимо блокирует direct/public `initializeV2`, `appendV2` и `rebuildProjection` после lock и до первого write.
- Только migration-owned explicit `--resume|--rollback` может mutate marker layout после его полной проверки. T01S не реализует сам recovery.

### D08 — semantic inspect closure

- `attention.goalFailures` принимает только `FailureSummary.subject.type=goal`.
- Attention имеет ровно семь required arrays: `goalFailures`, `blocked`, `failed`, `verificationFailed`, `rejected`, `contested`, `stale`; каждый item имеет свой const discriminator, `maxItems:50`, stable-ID uniqueness и closed nested shape.
- Feedback couples `satisfied→accept`; `rejected→reject`; `dissatisfied→keep_pending|reject`. Rejected/dissatisfied требуют минимум одно из `lessonId|nextAction|correctionPlan`; никакой renderer path не ослабляет event contract.
- Coordinator branch использует bounded `HandoffSummary`. Handoff branch использует `HandoffDetail` со всеми полями `HandoffDef` плюс state/report/decision fields и отдельный non-empty `selectedEvidence[]` из closed `EvidenceLocator`, где `locator` обязателен.
- `reported|accepted|rejected` требуют `reportOutcome`; `accepted|rejected` требуют decision reason и non-empty coordinator evidence. `assigned` запрещает report/decision fields; `cancelled` требует reason/evidence и допускает report outcome только после reported state.
- Draft 2020-12 закрывает shape/cardinality, но не primary-ID uniqueness, dynamic membership и commit equality. T01S добавляет единственный exact owned `domain-v2.validateInspectSemantics(value)`: pure, deterministic, non-mutating, fixed-depth/linear over schema-bounded arrays, без rendering/I/O/store/Git/clock. Он принимает только schema-valid typed coordinator/handoff inspect object или canonical `GraphifyReceiptV1`, возвращает тот же object и mismatch даёт generic integrity exit 3 до emission/receipt acceptance. T03 и T04 обязаны вызвать этот shared seam после своей canonical schema; local substitute запрещён.
- Для coordinator/handoff `store.schemaVersion` равен `2`; coordinator всегда имеет typed `project.finalGoal` (`FinalGoal|null`, где `null` требует blocking warning), handoff — non-null `FinalGoal`. Seam проверяет uniqueness primary stable ID внутри каждого record array, uniqueness nested IDs/refs и field equality намеренно повторённой сущности между arrays; cross-array references не считаются duplicate сами по себе.
- Handoff branch связывает ровно один full handoff/task, exact criterion IDs и **каждый** emitted evidence summary: `selectedEvidence` и `evidenceSummary` имеют равные множества `evidenceId`, общие summary fields бит-в-бит равны, subject равен task/criterion, а criterion evidence входит в его `evidenceRefs`. Text обязан trim-stable NFC без Unicode `Cc|Cf`; locator дополнительно канонический bounded repo-relative forward-slash path без absolute/drive/UNC, empty, `.` и `..` segments.

### D09 — buildable v1 compatibility

- Bare v1 `inspect` и все прежде допустимые v1 `history` сохраняют byte/exit/stderr behavior через legacy dispatch.
- Additive v1 `inspect --json` остаётся целиком в owned `legacy-v1`: `renderLegacyInspectV1(root,{clock,git})` использует validated bounded input и возвращает schema-valid `view="legacy-v1"`; continuity handler не вызывается.
- Его closed branch `view="legacy-v1"` содержит project identity, boundaries, legacy records, drift и blocking warnings; typed final goal/tasks/criteria/acceptance/freshness не синтезируются.
- V1 `--subject|--handoff` отклоняются exit 2/no mutation. Typed handoff требует explicit migration и user-backed final goal.

### D10 — canonical Graphify receipt

- `v2-contract.schema.json#/$defs/GraphifyReceiptV1` — единственная форма; inspect schema `$ref`-ит её, T04 adapter output валидируется ею.
- Required common fields: `receiptId`, `adapterVersion=1`, `state`, `graphifyVersion`, `graphPath`, `repositoryHead`, `workspaceDirty`, `observedAt`, `scope`, `limitations`.
- `state` закрыт четырьмя значениями: `not_present|observed_unverified|commit_aligned_only|stale_known`. `current_for_scope` не эмитится в этом срезе.
- При `not_present` installed Graphify version, current repository HEAD и dirty observation сохраняются независимо; graph-derived `byteSize/rawSha256/builtAtCommit` отсутствуют. Найденный graph требует byteSize/raw hash. Любой Git ID — canonical lowercase hex ровно 40 или 64 chars; `commit_aligned_only` дополнительно требует comparable equal-width `repositoryHead`/`builtAtCommit` и exact string equality. Schema-valid receipt не принимается, пока shared semantic seam не пройден.
- Старый `$defs/GraphifyReceipt` не был связан ни с одним event/projection payload, поэтому это schema-definition migration + inspect projection rebuild, не journal rewrite.

### D11 — errors, paths and opaque argv

- Empty `--subject`, required option value или positional token — usage/schema exit 2 without echo; Unicode `Cf`, любой `Cc`, а также whitespace/control-only values invalid. `inspect --subject ... --handoff ...` — conflict exit 2 before continuity handler.
- Existing `.codex` и store directory components должны быть contained real directories ожидаемого типа, без file/symlink/reparse substitution. Malformed component — integrity exit 3 before mutation; init может создать только missing safe directories.
- Core `main(...,{migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?})` имеет только эти три downstream dispatch injections; defaults остаются out-of-zone handlers. Fake handlers получают exact `(context,args)`, возвращают arbitrary bounded sentinel code и не закрепляют seeded stub status/messages; runner, renderer, migration engine, process/shell/network не передаются ни в `io`, ни в handler context.
- Значение известного option поглощается как opaque следующий argv token даже при leading `-`: `--graph -graph.json` приходит fake `graphifyCommandHandler` как exact `context.options.graph`, post-delimiter tokens — как ordered `context.options.passthrough`. Самостоятельный неизвестный pre-delimiter flag остаётся exit 2; core context не содержит Graphify runner.

## Критерии приёмки — positive и negative в каждой строке

- [ ] Clean synthetic store принимает public `record` и direct `appendV2`; тот же store с exact prepared marker отклоняет оба exit 3 и остаётся byte/tree-identical.
- [ ] Explicit valid `migrate --to 2 --resume|--rollback` достигает injected fake `migrationCommandHandler` с exact action/context и sentinel exit; каждая из шести schema-valid marker phase forms заставляет `checkpoint` exit 3. `init`, `checkpoint`, `record`, rebuild и `migrate start` при marker не достигают write handler и ничего не создают/чинят; core не фиксирует downstream stub text/status.
- [ ] Safe missing `.codex/project-memory` может быть создан только init; `.codex`-as-file, store-as-file, symlink/reparse/outside component отклоняются exit 3/no mutation для read и write paths.
- [ ] Goal-subject failure проходит `attention.goalFailures`; task-subject failure там отклоняется и остаётся доступен только в соответствующем task/failure view.
- [ ] Event-envelope fixtures для `feedback.satisfied|dissatisfied|rejected|correction` проходят только event-specific payload schema с matching disposition/correction supersession: `satisfied+accept`, `rejected+reject+lesson/action/plan` и допустимый dissatisfied pair проходят; generic-`FeedbackDef` mismatch, `satisfied+reject`, `rejected+accept` и rejected/dissatisfied без response field отклоняются schema и reducer.
- [ ] Typed coordinator/handoff fixtures требуют `store.schemaVersion=2` и required `project.finalGoal` property (coordinator `FinalGoal|null` с blocking warning при null; handoff non-null). Coordinator `HandoffSummary` minimum/maximum проходят; wrong schemaVersion, missing finalGoal, null handoff goal, full-only/unknown summary fields отклоняются.
- [ ] Schema-valid handoff view с exact full `HandoffDef`, одной linked task, exact assignment/task criterion IDs и каждым evidence summary, связанным с exact selected subject/summary/canonical locator, проходит `validateInspectSemantics`; duplicate stable ID/ref, crossed task/criterion IDs, unequal evidence ID sets/fields, unrelated subject, non-canonical text/locator или missing locator отклоняются exit 3 before stdout. Direct seam tests доказывают pure deterministic same-reference return, input immutability и bounded traversal.
- [ ] `handoff.reported` проходит только когда report `attemptId` существует, его task/owner равны assigned handoff и attempt terminal outcome равен report outcome. Reported/accepted/rejected требуют outcome, accepted/rejected — decision reason/evidence; assigned outcome, open/wrong-task/wrong-owner/mismatched-outcome report и missing decision data отклоняются.
- [ ] Existing valid v1 bare inspect/history golden bytes/exits не меняются; additive `inspect --json` выдаёт schema-valid `legacy-v1` только через owned legacy renderer и никогда не вызывает continuity. V2 subject/history routing достигает fake `continuityCommandHandler` с exact context/args/sentinel без renderer; v1 subject/handoff flags дают exit 2/no mutation без invented final goal.
- [ ] `not_present` receipt с detected version, real HEAD и truthful dirty flag проходит без graph-derived keys; receipt с `not_present` плюс byte/hash/built commit отклоняется.
- [ ] Present graph receipt с bounded byte size/raw hash и canonical 40/64-char lowercase Git IDs проходит shared semantic seam; `commit_aligned_only` проходит только при exact equal-width/equal commit. Missing graph facts, short/long/non-hex/mixed-case Git ID, unequal aligned commits, `current_for_scope`, unknown state/field или >50 limitations отклоняются; inspect and adapter use the same `$id/$ref` и shared seam.
- [ ] Non-empty valid subject/positionals проходят; empty, Unicode `Cf`, any `Cc`, whitespace/control-only subject/required positional token, а также simultaneous inspect subject+handoff дают exit 2 before handler, generic non-echo и zero writes.
- [ ] `--graph -graph.json` и post-delimiter leading-dash tokens достигают injected fake `graphifyCommandHandler(context,[subcommand])` как exact opaque `options.graph` и ordered `options.passthrough`, returning its sentinel code; standalone unknown pre-delimiter flag и missing value отклоняются before handler. Context не имеет runner/process/shell/network, все такие spies zero-call; core не фиксирует adapter/stub output.
- [ ] Все семь attention arrays принимают только свой discriminator и ≤50 unique primary stable IDs; every coordinator/handoff record array и nested ID/ref array сохраняет свою uniqueness. `ContradictionSummary`/projection contradiction требуют 2..50 unique `claimIds`; wrong discriminator, duplicate ID/ref, 1/51 claim ID, item 51 и unknown category/field отклоняются.
- [ ] Existing semantically valid T01 v2 journal validates and rebuilds projection under tightened contracts; event union/payload/reducer parity включает event-specific feedback branches и linked terminal handoff report. Schema migration не меняет journal bytes, а intentionally invalid semantic fixture fails closed instead of being normalized.

## Backward compatibility и migration boundary

- V1 persisted bytes и legacy raw surface не мигрируют и не переписываются. Additive JSON is read-only and explicitly legacy.
- Exact v2 event envelope/hash/JCS version remains 2. Feedback/handoff changes close validation/projection semantics without rewriting valid journal events.
- The old Graphify receipt `$def` was unreferenced persisted schema surface. T01S replaces it in place and rebuilds only disposable inspect/projection outputs; no automatic data inference or v2 journal migration is authorized.
- Prepared migration layouts are never repaired by T01S. T02 alone implements resume/rollback after T01S freezes the barrier and routing.

## Testing rules

Reconcile the current four T01R dirty paths; do not reset them. Update only existing `integration-seams.test.mjs` and add only `truth-closure.test.mjs`. Use public CLI subprocesses plus direct exported `appendV2`/`validateInspectSemantics`, synthetic temp Git repositories, fake `migrationCommandHandler`, `continuityCommandHandler`, `graphifyCommandHandler` and snapshot-before/after tree digests. Each fake records only exact context/args/call count and returns a distinct bounded sentinel exit; tests must not assert seeded downstream stub status/message. No runner/renderer/migration engine is injected or present in handler context; runner/process/shell/network spies remain untouched. Test the semantic seam with frozen schema-valid inspect/receipt objects, same-reference return, input deep-equality before/after, boundary-size arrays and renderer/I/O/store/Git/clock spies that remain untouched. No real runtime store, Graphify binary, network or secrets. Run `node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core`; after the last change run `npm run check` and `npm run audit:dev`. Exact diff must contain only the ten owned paths.

## Non-goals

- No migration bytes/phases/resume/rollback implementation (T02).
- No continuity renderer/freshness/history traversal beyond frozen routing and schemas (T03).
- No Graphify file observation, GraphifyRunner, process, shell or network behavior (T04); T01S owns parsed handler dispatch only.
- No Skill/README/security/examples/package/state/manifest/research edits in the implementation commit (T05/coordinator).
- No new event family, v2 epoch rewrite, Graphify refresh/install/update/extract/watch/hooks, automatic repair or model-compliance guarantee.

## Security и WIP boundaries

Never read/write a real `.codex/project-memory/` store. Preserve current T01R WIP exactly until reconciled inside owned paths; no reset, restore, delete, broad stage, amend, rebase or push. Errors are generic and do not echo rejected path/token/payload. Missing seam outside the ten paths is `BLOCKED` with exact contract named; do not expand the zone.

## Historical expected commit scope (not achieved)

Планировался fresh atomic commit `Close Project Memory core truth contracts` из десяти exact owned paths, но implementation commit не создан. T01 и failed T01R не изменялись; T01T наследует только WIP и требования, не успешный результат.

## Terminal contract return

```text
STATUS: FAILED
COMMIT: none
REPAIRS: 2
RETRIES: 1
FRESH BLIND REVIEW PASSES: 3
FINAL BLOCKERS: public fileSystem authority; validator false/non-success; temp rename identity; v1 schema compatibility/canonical text; task verification recompute; goal/failure/handoff ownership; manual contradiction lifecycle
TESTS: focused exported run() evidence only; no broad post-review claim; top-level state remains T01 baseline
FILES: exact ten-path WIP preserved, not accepted or reset
DOWNSTREAM: T02/T03/T04 must wait for reviewed T01T
```
