# 01V — Final v2 core acceptance after failed 01T

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13, D15
**Blocked by:** 01, 01U
**Supersedes:** 01T (terminal failed evidence; no implementation commit)
**Superseded by:** 01W
**Волна:** 6
**Status:** failed
**Started:** `2026-08-16T23:31:48+03:00`
**Finished:** `2026-08-17T01:31:36+03:00`
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Почему это отдельный final-acceptance owner

T01T исчерпал два разрешённых repair cycles и завершился `failed` без implementation commit. Его первый final fresh blind contract/schema review вернул `NEEDS REPAIR`: top-level `main` проверял own keys и descriptors option bag, но не типы уже доступных present `clock`/`git` values. В fresh synthetic repository валидный `init`, валидный `clock` и `git: 0` вернули exit `0` и создали store. Truth-closure exported `run()` прошёл, но этот PASS не покрывал найденную дыру и потому недостаточен; второй final adversarial/access review не запускался, поскольку первый review уже заблокировал acceptance.

Существующий exact ten-path candidate не committed и потому целиком переходит T01V без reset, restore, delete или частичного принятия. T01V владеет всеми десятью путями, повторно принимает закрытую D13 matrix M01–M12 как одно целое и добавляет ровно одно новое implementation требование D15. Никакой другой новый runtime/schema capability, новый event family, T02–T05 behavior или одиннадцатый путь не разрешён.

## Terminal outcome — repairs исчерпаны

T01V завершён как `failed` после двух repair cycles и двух final fresh blind reviews. Implementation commit не создан, `implementationAccepted=false`, а весь exact ten-path uncommitted candidate сохраняется без reset/delete/частичного принятия и переходит новому владельцу T01W.

- Final adversarial access/identity/zero-effects review вернул `CLEAN`; integration exported `run()` прошёл exit 0. Это отдельная review axis, не acceptance всего ticket.
- Final contract/schema/craft review вернул `NEEDS REPAIR`. Exact truth exported `run()` завершился exit 1 на `descriptor growth over the cap did not fail closed`: fixture запускал append через unsynchronized timer после `READY`, поэтому корректный bounded read мог завершиться раньше mutation.
- Те же review доказало вторую test-strength дыру: v2/v1 pre-rename hard-link fixtures проверяли только конечный failure/restored state. Если удалить immediate post-barrier old-CURRENT/rollback 2-link recheck, поздний rollback-link cleanup всё равно даёт тот же asserted end-state, поэтому fixtures не чувствительны к удалению защищаемой проверки.
- Truth run остановился до оставшихся assertions; historical repair PASS, integration PASS, clean adversarial axis, D15 evidence и repair2 implementation остаются входом successor, но не принимают M01–M12/D15 и не разрешают commit.
- Core/default/`npm run check`/audit после blocking final review не запускались и не заявляются.

## Единственное новое implementation требование — D15

Top-level `main(argv, io)` обязан fail closed на неверный тип caller-supplied `clock`/`git` до первого observable effect применимого route:

- собственное data property `clock` или `git`, значение которого доступно из уже полученного descriptor, проверяется без вызова пользовательского кода; любое supplied non-`undefined` значение должно быть function, поэтому `git: 0`, `clock: 0`, `null`, object, Promise и другие non-functions отклоняются generic `MemoryError`/exit 3;
- invalid own data value отклоняется даже если route иначе не использовал бы эту dependency: это проверка уже present top-level option value, а не вызов dependency;
- accessor property остаётся lazy: getter не вызывается только ради глобальной проверки и unselected dependency getter никогда не читается;
- когда route действительно выбирает accessor-backed `clock` или `git`, resolved value проверяется как `undefined` либо function до stdout/stderr emission, handler dispatch или store/lock/temp/journal/projection mutation этого route;
- существующие разрешённые lazy access patterns, defaults и unrelated handler dependencies не становятся eager; запрещено исправлять finding удалением accessor support или чтением всех getters.

Обязательный regression использует fresh synthetic Git repository, валидный v2 init input, валидный callable `clock` и own data `git: 0`. Он обязан получить exact generic exit 3, нулевой success output и byte/identity-equivalent tree; `.codex/project-memory/`, lock, journal, projection и temp не создаются. Fixture должен быть mutation-sensitive: удаление type guard снова приводит к exit 0/store creation и ломает test. Отдельный positive assertion доказывает, что unselected throwing `git` accessor при init не читается.

## Сохраняемая D13 acceptance matrix

Все строки M01–M12 и их accepting/rejecting fixtures из failed T01T ticket остаются обязательными без ослабления:

- M01–M03: CLI/direct append authority, shared append validation и synchronous literal-`true` archive validator;
- M04–M07: descriptor-bound reads, semantic replay, event-derived bounded projection и pre-rename retained-descriptor identity;
- M08–M10: coherent inspect schema/semantic fixtures, raw/additive v1 compatibility и schema/NFC split;
- M11–M12: explicit manual contradiction lifecycle и exact read/write zero-side-effect boundaries.

Existing lineage oracle, projection truth axes, v1/canonical split, exactly three downstream command-handler injections and T03 live-freshness/actual-rendering boundary remain unchanged. T01U commit `230646bfddcfb706527710883a0478228bce4ffa` is an accepted prerequisite only; its all-event fixture is outside this zone and does not accept any matrix row.

## Acceptance criteria

- [ ] D15 regression rejects fresh-repo `init` with valid clock plus own data `git: 0` at generic exit 3 before any store/lock/temp/output effect, and proves mutation sensitivity.
- [ ] Present own data `clock`/`git` values and selected accessor results obey the exact type rule above; unselected accessors remain unread and allowed laziness/default behavior remains intact.
- [ ] M01–M12 each has an accepting fixture, rejecting fixture and exact value/exit/non-echo/side-effect observation; no point PASS is promoted to ticket acceptance.
- [ ] Both focused exported runs pass after the last implementation change, followed once by core suite, default runner, `npm run check` and `npm run audit:dev` under the result rules below.
- [ ] Two new blind reviewers, neither reusing T01T review state, inspect the same final candidate: first contract/schema/D15, then adversarial access/identity/zero-effects. Both must return `CLEAN`; a finding returns the ticket to repair or terminal failure under Autopilot limits.
- [ ] Exact implementation diff contains all and only the ten owned paths. No T01U fixture, implementation outside the zone, `AGENTS.md`, Autopilot planning file, runtime store or `serve.pid` enters the implementation commit.
- [ ] One fresh atomic ten-path implementation commit exists only after all acceptance evidence: `Close final Project Memory v2 core acceptance`. Historical T01R/T01S/T01T work has no implementation commit and is never counted as accepted.

## Historical final verification contract

After the last implementation change run each unchanged command once, in this order:

```text
node -e "import('./.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs').then((m) => m.run())"
node -e "import('./.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs').then((m) => m.run())"
node .codex/skills/project-memory/scripts/test-project-memory.mjs --suite core
node .codex/skills/project-memory/scripts/test-project-memory.mjs
npm run check
npm run audit:dev
```

Truth, integration, core, default and audit must be green. `npm run check` must always execute and its exact result must be reported. Its only permitted non-green result is the exact unchanged known T05-owned package-validator/allowlist failure; that exception stays explicitly red, does not authorize an eleventh path and is never described as a PASS. Any additional or different failure blocks the implementation commit.

Фактический terminal result: integration exported run PASS exit 0; truth exported run FAIL exit 1 на unsynchronized descriptor-growth fixture; следующие четыре gates не запускались. Поэтому planned implementation commit не создан.

## Non-goals and boundaries

- No migration implementation (T02), continuity/live freshness/actual inspect-history rendering (T03), Graphify runner/observation/query (T04), or Skill/package/docs work (T05).
- No new event family, public filesystem/freshness authority, generic force/bypass, local downstream parser/schema/validator substitute or automatic repair.
- Never inspect or mutate the repository's real `.codex/project-memory/`; tests use synthetic temporary repositories only.
- Preserve unrelated WIP and all failed history. No reset, restore, delete, broad stage, amend, rebase, push or publish.

## Commit outcome

No T01V implementation commit exists. T01W наследует только uncommitted exact ten-path candidate, положительное evidence D15/repair2 и оба final review outcomes; T01V не является success dependency.

## Contract return

```text
STATUS: FAILED
COMMIT: none
REPAIRS: 2 of 2 exhausted
REVIEWS: contract/schema/craft NEEDS REPAIR; adversarial access/identity/zero-effects CLEAN
FOCUSED: truth FAIL exit 1; integration PASS exit 0
GATES: core/default/check/audit not run after blocking review
FILES: exact ten-path uncommitted candidate preserved for T01W
T01U: accepted prerequisite only; no edit/acceptance claim
BLOCKERS/CONCERNS: D16 deterministic descriptor-growth and mutation-sensitive pre-rename test oracle required
```
