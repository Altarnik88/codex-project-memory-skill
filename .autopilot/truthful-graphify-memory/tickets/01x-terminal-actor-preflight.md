# 01X — State-independent terminal actor preflight after failed 01W

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13, D15, D16, D17, D18, D19
**Blocked by:** 01, 01U
**Supersedes:** 01W (terminal failed evidence; no implementation commit)
**Superseded by:** 01Y
**Волна:** 8
**Status:** failed
**Started:** `2026-08-17T02:45:52.214+03:00`
**Finished:** `2026-08-17T14:44:39.283+03:00`
**Repairs:** 2/2 (`2026-08-17T04:06:52.488+03:00`; exhausted, implementation unaccepted, no implementation commit)
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Почему это отдельный successor

T01W исчерпал два repair cycles и завершился `failed` без implementation commit. После repair2 focused truth/integration и один core suite прошли, но два fresh final rereview независимо отклонили executable closure. Adversarial reviewer доказал, что `appendV2` создаёт, пишет и fsync-ит Git-admin lock до actor guard в `validateDraftForPersistence`; cleanup после отказа не выполняет reject-before-mutation. Contract reviewer подтвердил production actor partition, но manual oracle использовал projection-schema-incomplete feedback и не был mutation-sensitive для всех пяти actors, public append и replay.

Весь exact ten-path uncommitted candidate, D13 matrix M01–M12, D15, D16 и repair evidence переходят T01X без reset, restore, delete или частичного принятия. При создании successor T01X добавил только D17 state-independent terminal actor preflight и executable actor-path matrix. Repair1 не расширил capability или зону: он уточнил D17 до pre-lock/no-mutating-store boundary и добавил ровно один ordering delta D18. Final repair2 также сохраняет зону/граф и добавляет ровно один новый delta D19 — stable module-owned snapshot и второй marker recheck. Никакой новый event family, downstream behavior, public authority, runtime store path или одиннадцатый implementation path не разрешён.

## Исходный successor delta — D17

State-independent terminal actor/shape authorization для `goal.achieved` и `task.completed` выполняется после D18 initial read-only marker authority на D19 stable module-owned snapshot, но до второго marker recheck, `openStore`, получения или материализации Git-admin lock, write/fsync и любых canonical-store/fold/projection mutations:

- `goal.achieved` разрешён только `user|coordinator`; `subagent|tool|migration` отклоняются;
- `task.completed` разрешён только `coordinator`; `user|subagent|tool|migration` отклоняются;
- public `appendV2` с каждым запрещённым actor на safe real root отклоняется до появления lock или data mutation; canonical synthetic tree, bytes и identities остаются неизменными;
- hash-valid replay с каждым запрещённым actor отклоняется до fold/projection mutation;
- executable schema-complete matrix имеет positive и negative path для каждого actor и ломается при удалении соответствующего actor/path guard.

D17 preflight относится только к state-independent actor/event-family shape/partition. State-dependent feedback, evidence, criteria freshness, task/attempt lineage и другие transition checks остаются в обычной transition validation после чтения/fold state; T01X не заявляет, что их можно или нужно выполнить без state.

## Repair1: единственный новый design/acceptance delta — D18

Build discovery доказал, что буквальная формулировка D17 «до root/marker» противоречит D07/D13/M12: marker authority обязана иметь приоритет над caller draft. Repair1 зафиксировал обязательный initial prefix, который final D19 продолжает stable snapshot и second-marker steps:

1. public arity guard;
2. read-only `assertMutationAllowed(root)`, который может разрешить/check root и marker, но не читает ни одного поля caller draft;
3. D19 stable module-owned snapshot и state-independent terminal actor/shape preflight только snapshot;
4. D19 second read-only marker recheck;
5. `openStore`, Git-admin lock и только затем stateful validation/write/fsync из того же snapshot с retained in-lock marker recheck.

Новый hostile/malformed-root oracle проверяет отсутствие caller-draft reads до решения marker authority; он не требует zero root/marker reads. Прежняя hostile-root zero-read формулировка была чрезмерной и снята. Отдельный safe real-root invalid-actor oracle остаётся load-bearing: Git-admin lock не материализуется, data не меняются, canonical tree bytes/identities остаются прежними. Repair1 — `1/2`; implementation, security и user acceptance не заявлены.

## Repair2: единственный новый design/acceptance delta — D19

Fresh repair1 rereviews вернули `NEEDS REPAIR`. Validate-then-clone и игнорирование validated return позволяли accessor-backed caller draft менять actor после preflight; тот же caller-object-vs-snapshot разрыв оставался для event envelope, hash validation и fold/reducer. Кроме того, getter мог создать prepared marker во время построения snapshot, а до `openStore` marker повторно не проверялся. Реальный malformed-root runtime order соответствует D18, но exact direct-append fixture с наблюдаемыми zero caller-draft reads отсутствовал. Repair1 focused truth/integration PASS сохраняются только как candidate evidence.

D19 делает caller draft/envelope неавторитетным до одного stable module-owned snapshot. Snapshot создаётся ровно один раз; state-independent shape/actor/hash validation, последующая full transition validation, reducer/fold и persistence используют только его и никогда повторно не читают caller object или его accessors. Direct append выполняет один порядок:

1. public arity guard;
2. initial read-only `assertMutationAllowed(root)` с zero caller-draft reads;
3. один module-owned snapshot и state-independent shape/actor preflight этого snapshot;
4. второй read-only marker recheck после snapshot и до `openStore`/Git-admin lock;
5. `openStore`, lock, stateful full transition и write/fsync только из validated snapshot; существующий in-lock marker recheck сохраняется.

Accessor-mutation matrix доказывает one-read snapshot authority на valid/invalid actor paths. Getter-created-marker fixture обязан остановить append на втором recheck без lock/data mutation. Malformed-root direct-append fixture доказывает exact zero draft reads. Safe-root public append и hash-valid envelope replay/fold matrices доказывают, что actor/hash/transition/reducer/persistence не расходятся между caller object и snapshot. Repair2 — final `2/2`; implementation, security и user acceptance не заявлены.

## Terminal repair2 rereview outcome

Fresh behavior reviewer вернул `CLEAN`; truth exported `run()` завершился exit 0. Fresh I/O reviewer вернул `NEEDS REPAIR` только по одному executable gap: production retained in-lock marker recheck в append корректен, но не имеет mutation-sensitive fixture. Текущий D19 getter-created-marker fixture всегда останавливается раньше, на втором pre-lock marker recheck, поэтому удаление только retained in-lock guard остаётся green. Integration exported `run()` завершился exit 0; остальные cumulative D13–D19 paths reviewer признал clean.

Cleanup после lock не заменяет доказательство exact branch. T01X исчерпал repair `2/2`, поэтому implementation/security/user acceptance остаются false, broad final gates после blocker не заявлены и implementation commit отсутствует. Весь exact ten-path candidate без изменения переходит T01Y; successor добавляет только D20 deterministic post-lock/pre-recheck oracle.

## Сохраняемая acceptance matrix и evidence

- D13 M01–M12 остаётся неделимой: append/replay/projection/inspect/v1/schema/NFC/manual-contradiction/I-O rows и все accepting/rejecting assertions сохраняются.
- D15 top-level clock/git value-type boundary и zero-effect regression сохраняются.
- D16 deterministic descriptor-growth и mutation-sensitive v2/v1 pre-rename phase oracles сохраняются без weakening.
- Accepted T01U sole-file fixture сохраняет все 45 event families и является prerequisite evidence only; он вне зоны T01X.
- T01W focused PASS и production actor-set coherence являются historical candidate evidence, но не acceptance, security acceptance или заменой D17 executable closure.

## Acceptance criteria

- [ ] Direct append соблюдает D17–D19 order: arity → initial read-only marker authority with zero caller-draft reads → one stable module-owned snapshot + state-independent shape/actor validation → second read-only marker recheck → `openStore`/Git-admin lock/stateful validation/write/fsync; in-lock marker recheck сохранён.
- [ ] Exact direct-append malformed-root fixture доказывает zero caller-draft reads до завершения initial marker authority и не требует zero root/marker reads.
- [ ] Caller draft/envelope accessors читаются только при единственном snapshot; shape/actor/hash/full transition/reducer/persistence используют один validated snapshot без caller reread или discarded validated return.
- [ ] Accessor-mutation matrix имеет valid/invalid actor paths и ломается при validate-then-clone, repeated actor/envelope read или persistence/fold исходного caller object.
- [ ] Getter-created-marker fixture создаёт marker во время snapshot и доказывает reject на втором recheck до `openStore`/lock/data mutation; in-lock recheck остаётся отдельным обязательным barrier.
- [ ] Executable schema-complete goal matrix принимает `user|coordinator` и отклоняет `subagent|tool|migration`; task-completion matrix принимает только `coordinator` и отклоняет `user|subagent|tool|migration`.
- [ ] Public append negative rows на safe real root prove no lock materializes, no data mutation occurs and canonical tree bytes/identities stay unchanged for every forbidden actor.
- [ ] Hash-valid replay/fold rows snapshot each caller envelope once, validate shape/actor/hash/transition on that snapshot and reject every forbidden actor before reducer/projection mutation.
- [ ] Actor/path oracles are mutation-sensitive: removing each guard makes its corresponding row fail; feedback fixtures are projection-schema-complete.
- [ ] D13 M01–M12, D15 and D16 pass without assertion/coverage weakening; schemas/replay, all 45 families, v1, reopen and claim-authority boundaries remain coherent.
- [ ] Truth and integration exported `run()` both pass after the last implementation/test change.
- [ ] Two wholly fresh blind reviewers inspect one final repair2 candidate: contract/schema/D15/D16/D17/D18/D19/craft and adversarial access/identity/zero-effects. Both return `CLEAN`; T01W and repair1 reviews do not count.
- [ ] After reviews, core suite, default runner and `npm run audit:dev` pass once; `npm run check` executes and its exact result is reported. Only the unchanged explicit T05-owned allowlist gap may remain red.
- [ ] Exact implementation diff contains all and only the same ten owned paths. T01U fixture, Autopilot planning, `AGENTS.md`, runtime store, research note and `serve.pid` do not enter the implementation commit.
- [ ] Only after every gate creates one atomic exact-ten implementation commit; no individual matrix row or historical repair is accepted separately.

## Final verification contract

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs').then((m) => m.run())"
node -e "import('./.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs').then((m) => m.run())"
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs
npm run check
npm run audit:dev
```

## Non-goals and boundaries

- No T02 migration, T03 live freshness/rendering, T04 Graphify runner or T05 package/docs implementation.
- No preflight claim for state-dependent feedback/evidence/freshness/lineage rules; no public caller-controlled filesystem/freshness authority or bypass.
- Never inspect or mutate the repository's real `.codex/project-memory/`; tests use synthetic temporary repositories only.
- Preserve unrelated WIP and failed history. No reset, restore, delete, broad stage, amend, rebase, push or publish.

## Contract return

```text
STATUS: PASS | FAIL | BLOCKED
IMPLEMENTATION COMMIT: <hash | none>
REPAIRS: <0..2>
REVIEWS: contract/schema/D15/D16/D17/D18/D19/craft=<CLEAN|NEEDS REPAIR>; adversarial=<CLEAN|NEEDS REPAIR>
ACTORS: <goal five-actor matrix; task five-actor matrix>
PATHS: <arity; initial marker zero-draft-read; stable snapshot; second marker recheck; retained in-lock recheck; public append no-lock; hash-valid replay/fold>
FOCUSED: truth=<exit>; integration=<exit>
GATES: core=<result>; default=<result>; check=<exact result>; audit=<result>
FILES: exact same ten-path diff
T01U: accepted prerequisite only; unchanged
BLOCKERS/CONCERNS: <exact findings>
```
