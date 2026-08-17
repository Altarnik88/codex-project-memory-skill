# 01X — State-independent terminal actor preflight after failed 01W

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13, D15, D16, D17, D18
**Blocked by:** 01, 01U
**Supersedes:** 01W (terminal failed evidence; no implementation commit)
**Волна:** 8
**Status:** repair
**Started:** `2026-08-17T02:45:52.214+03:00`
**Repairs:** 1/2 (`2026-08-17T03:30:32.473+03:00`; planning reconciled, implementation unaccepted)
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Почему это отдельный successor

T01W исчерпал два repair cycles и завершился `failed` без implementation commit. После repair2 focused truth/integration и один core suite прошли, но два fresh final rereview независимо отклонили executable closure. Adversarial reviewer доказал, что `appendV2` создаёт, пишет и fsync-ит Git-admin lock до actor guard в `validateDraftForPersistence`; cleanup после отказа не выполняет reject-before-mutation. Contract reviewer подтвердил production actor partition, но manual oracle использовал projection-schema-incomplete feedback и не был mutation-sensitive для всех пяти actors, public append и replay.

Весь exact ten-path uncommitted candidate, D13 matrix M01–M12, D15, D16 и repair evidence переходят T01X без reset, restore, delete или частичного принятия. При создании successor T01X добавил только D17 state-independent terminal actor preflight и executable actor-path matrix. Repair1 не расширяет capability или зону: он уточняет D17 до pre-lock/no-mutating-store boundary и добавляет ровно один новый ordering delta D18. Никакой новый event family, downstream behavior, public authority, runtime store path или одиннадцатый implementation path не разрешён.

## Исходный successor delta — D17

State-independent terminal actor/shape authorization для `goal.achieved` и `task.completed` выполняется после D18 read-only marker authority, но до `openStore`, получения или материализации Git-admin lock, write/fsync и любых canonical-store/fold/projection mutations:

- `goal.achieved` разрешён только `user|coordinator`; `subagent|tool|migration` отклоняются;
- `task.completed` разрешён только `coordinator`; `user|subagent|tool|migration` отклоняются;
- public `appendV2` с каждым запрещённым actor на safe real root отклоняется до появления lock или data mutation; canonical synthetic tree, bytes и identities остаются неизменными;
- hash-valid replay с каждым запрещённым actor отклоняется до fold/projection mutation;
- executable schema-complete matrix имеет positive и negative path для каждого actor и ломается при удалении соответствующего actor/path guard.

D17 preflight относится только к state-independent actor/event-family shape/partition. State-dependent feedback, evidence, criteria freshness, task/attempt lineage и другие transition checks остаются в обычной transition validation после чтения/fold state; T01X не заявляет, что их можно или нужно выполнить без state.

## Repair1: единственный новый design/acceptance delta — D18

Build discovery доказал, что буквальная формулировка D17 «до root/marker» противоречит D07/D13/M12: marker authority обязана иметь приоритет над caller draft. Канонический direct-append order теперь один:

1. public arity guard;
2. read-only `assertMutationAllowed(root)`, который может разрешить/check root и marker, но не читает ни одного поля caller draft;
3. state-independent terminal actor/shape preflight;
4. `openStore`, Git-admin lock и только затем stateful validation/write/fsync path.

Новый hostile/malformed-root oracle проверяет отсутствие caller-draft reads до решения marker authority; он не требует zero root/marker reads. Прежняя hostile-root zero-read формулировка была чрезмерной и снята. Отдельный safe real-root invalid-actor oracle остаётся load-bearing: Git-admin lock не материализуется, data не меняются, canonical tree bytes/identities остаются прежними. Repair1 — `1/2`; implementation, security и user acceptance не заявлены.

## Сохраняемая acceptance matrix и evidence

- D13 M01–M12 остаётся неделимой: append/replay/projection/inspect/v1/schema/NFC/manual-contradiction/I-O rows и все accepting/rejecting assertions сохраняются.
- D15 top-level clock/git value-type boundary и zero-effect regression сохраняются.
- D16 deterministic descriptor-growth и mutation-sensitive v2/v1 pre-rename phase oracles сохраняются без weakening.
- Accepted T01U sole-file fixture сохраняет все 45 event families и является prerequisite evidence only; он вне зоны T01X.
- T01W focused PASS и production actor-set coherence являются historical candidate evidence, но не acceptance, security acceptance или заменой D17 executable closure.

## Acceptance criteria

- [ ] Direct append соблюдает D18 order: arity → read-only marker authority with zero caller-draft reads → state-independent terminal actor/shape preflight → `openStore`/Git-admin lock/write/fsync.
- [ ] Hostile/malformed root fixture доказывает zero caller-draft reads до завершения marker authority и не требует zero root/marker reads.
- [ ] Executable schema-complete goal matrix принимает `user|coordinator` и отклоняет `subagent|tool|migration`; task-completion matrix принимает только `coordinator` и отклоняет `user|subagent|tool|migration`.
- [ ] Public append negative rows на safe real root prove no lock materializes, no data mutation occurs and canonical tree bytes/identities stay unchanged for every forbidden actor.
- [ ] Hash-valid replay negative rows reject every forbidden actor before fold/projection mutation.
- [ ] Actor/path oracles are mutation-sensitive: removing each guard makes its corresponding row fail; feedback fixtures are projection-schema-complete.
- [ ] D13 M01–M12, D15 and D16 pass without assertion/coverage weakening; schemas/replay, all 45 families, v1, reopen and claim-authority boundaries remain coherent.
- [ ] Truth and integration exported `run()` both pass after the last implementation/test change.
- [ ] Two wholly fresh blind reviewers inspect one final candidate: contract/schema/D15/D16/D17/D18/craft and adversarial access/identity/zero-effects. Both return `CLEAN`; T01W reviews do not count.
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
REVIEWS: contract/schema/D15/D16/D17/D18/craft=<CLEAN|NEEDS REPAIR>; adversarial=<CLEAN|NEEDS REPAIR>
ACTORS: <goal five-actor matrix; task five-actor matrix>
PATHS: <arity; marker-first zero-draft-read; terminal preflight; public append no-lock; hash-valid replay>
FOCUSED: truth=<exit>; integration=<exit>
GATES: core=<result>; default=<result>; check=<exact result>; audit=<result>
FILES: exact same ten-path diff
T01U: accepted prerequisite only; unchanged
BLOCKERS/CONCERNS: <exact findings>
```
