# 01W — Deterministic final v2 core acceptance after failed 01V

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13, D15, D16
**Blocked by:** 01, 01U
**Supersedes:** 01V (terminal failed evidence; no implementation commit)
**Superseded by:** 01X (whole exact-ten uncommitted candidate; only new delta D17)
**Волна:** 7
**Status:** failed
**Started:** `2026-08-17T01:31:36+03:00`
**Finished:** `2026-08-17T02:45:52.214+03:00`
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Terminal outcome

T01W исчерпал repairs `2/2` и завершился `failed` без implementation commit. Repair2 focused truth и integration exported `run()` прошли exit 0, один core suite прошёл 23 files, а production actor set был признан coherent: `goal.achieved` допускает `user|coordinator`, `task.completed` — только `coordinator`. Это validation/candidate evidence, не implementation, security или user acceptance.

Два fresh final rereview вернули `NEEDS REPAIR`:

- adversarial: `appendV2` получает, создаёт, пишет и fsync-ит Git-admin lock до того, как `validateDraftForPersistence` достигает actor guards в `domain-v2.mjs`; запрещённые goal/task actors поэтому отклоняются только после filesystem mutation, а последующий cleanup не выполняет reject-before-mutation. Добавленный oracle был чистым in-memory `validateDraft`, покрывал только `subagent` и не доказывал `user|coordinator|subagent|tool|migration`, public append/no-lock или hash-valid replay. Integration export при этом прошёл exit 0;
- contract/schema/craft: production actor partition корректен, но manual test state был projection-schema-incomplete — feedback не содержал `disposition`, `statement`, `derivedFromEventIds`; oracle не был mutation-sensitive для пяти actors, append и replay. Truth export при этом прошёл exit 0.

Default runner, `npm run check` и `npm run audit:dev` после blocking rereview не запускались. M01–M12/D15/D16 не приняты; user acceptance не запрашивалась и security acceptance не заявляется. Весь exact-ten WIP без reset/delete/частичного принятия передан T01X, который добавляет только D17 state-independent actor preflight и executable actor-path matrix.

## Почему это отдельный successor

T01V исчерпал два repair cycles и завершился `failed` без implementation commit. Его final adversarial review был `CLEAN`, а integration exported `run()` прошёл exit 0, но final contract/schema/craft review вернул `NEEDS REPAIR`: truth exported `run()` завершился exit 1 на timer-dependent descriptor-growth fixture, а v2/v1 pre-rename races проверяли только конечный восстановленный state и не ломались при удалении immediate old-CURRENT/rollback recheck.

Весь exact ten-path uncommitted candidate, D13 matrix M01–M12, D15, repair1/repair2 changes и review evidence переходят T01W без reset, restore, delete или частичного принятия. T01W добавляет только D16 test-strength closure. Никакой новый runtime/schema capability, event family, downstream behavior или одиннадцатый путь не разрешён.

## Единственное новое acceptance требование — D16

Descriptor-growth fixture обязан детерминированно изменять защищаемый файл только после первого реального descriptor read:

- fixture синхронизируется с наблюдаемым первым чтением descriptor, затем увеличивает тот же файл сверх cap до завершения bounded-read/recheck path;
- `setTimeout`, sleep, polling-delay lottery и предположение о скорости чтения запрещены;
- fixture доказывает, что первый read наблюдался, mutation произошла в нужной фазе и результат — generic `MemoryError`/exit 3 с `changed while being read`; safe unchanged companion остаётся green;
- удаление descriptor size/identity recheck обязано сделать negative fixture красным.

V2 и v1 pre-rename old-CURRENT hard-link fixtures обязаны наблюдать именно pre-install boundary:

- deterministic barrier удерживает path после проверки projection temp `1n` и prior CURRENT/rollback `2n`; fixture добавляет alias, переводя retained prior identity в `3n`, и только затем освобождает barrier;
- отдельный observable phase marker/hook доказывает, что после обнаружения race код не достиг post-rename/install phase; это test-only observation внутри owned test/core seam и не меняет runtime behavior;
- fixture проверяет, что prior CURRENT bytes и identity ни разу не были заменены или восстановлены после install, а не только совпадают в финальном state;
- удаление immediate old-CURRENT/rollback recheck обязано достичь запрещённой phase marker и сломать fixture. Отдельные post-install rollback races продолжают проверять identity-safe recovery, alias preservation и unowned occupant preservation.

Assertions и coverage нельзя ослаблять. Каждая D16 строка имеет положительный companion, отрицательный oracle и доказанную mutation sensitivity к удалению защищаемой проверки.

## Сохраняемая acceptance matrix и evidence

- D13 M01–M12 остаётся неделимой: exact attempt/failure/lesson/handoff lineage, append/replay/projection/inspect/v1/schema/NFC/manual-contradiction/I-O rows и все accepting/rejecting assertions сохраняются.
- D15 top-level clock/git value-type boundary и zero-effect regression сохраняются без изменения требования.
- Accepted T01U sole-file fixture сохраняет все 45 event families и является prerequisite evidence only; он вне зоны T01W и не принимает ни одну matrix row.
- Repair1/repair2 production/schema candidate, deterministic hard-link races, retained-descriptor checks, installed deferral and identity-safe rollback остаются candidate evidence only до полного T01W acceptance.

## Acceptance criteria

- [ ] D16 descriptor-growth fixture синхронизирован с первым реальным descriptor read без timer/sleep и fail-closed; удаление bounded descriptor recheck ломает fixture.
- [ ] D16 v2/v1 pre-rename fixtures доказывают, что post-rename/install phase не достигнута; удаление immediate old-CURRENT/rollback recheck ломает каждый fixture.
- [ ] D13 M01–M12 и D15 проходят без assertion/coverage weakening; schemas/replay, all 45 families, v1, reopen and claim-authority boundaries остаются coherent.
- [ ] Truth and integration exported `run()` оба проходят после последнего implementation/test change.
- [ ] Два wholly fresh blind reviewer-а проверяют один финальный candidate: contract/schema/D15/D16/craft и adversarial access/identity/zero-effects. Оба возвращают `CLEAN`; historical T01V reviews не засчитываются.
- [ ] После reviews один раз проходят core suite, default runner и `npm run audit:dev`; `npm run check` выполняется и его exact result сообщается. Допустим только неизменившийся явно red T05-owned allowlist gap; любой другой failure блокирует commit.
- [ ] Exact implementation diff содержит все и только десять owned paths. T01U fixture, Autopilot planning, `AGENTS.md`, runtime store, research note и `serve.pid` не входят в implementation commit.
- [ ] Только после всех gates создаётся atomic exact-ten commit `Close deterministic Project Memory v2 core acceptance`; до него нет claim принятия M01–M12/D15/D16.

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

- No T02 migration, T03 live freshness/rendering, T04 Graphify runner, or T05 package/docs behavior.
- No public caller-controlled filesystem/freshness authority, generic bypass, automatic repair or new event/schema surface.
- Never inspect or mutate the repository's real `.codex/project-memory/`; tests use synthetic temporary repositories only.
- Preserve unrelated WIP and failed history. No reset, restore, delete, broad stage, amend, rebase, push or publish.

## Contract return

```text
STATUS: PASS | FAIL | BLOCKED
IMPLEMENTATION COMMIT: <hash | none>
REPAIRS: <0..2>
REVIEWS: contract/schema/D15/D16/craft=<CLEAN|NEEDS REPAIR>; adversarial=<CLEAN|NEEDS REPAIR>
FOCUSED: truth=<exit>; integration=<exit>
GATES: core=<result>; default=<result>; check=<exact result>; audit=<result>
FILES: exact ten-path diff
T01U: accepted prerequisite only; unchanged
BLOCKERS/CONCERNS: <exact findings>
```
