# 01Y — Mutation-sensitive retained in-lock marker recheck after failed 01X

**Требования:** R02, R03, R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D04, D05, D06, D07, D08, D09, D10, D11, D13, D15, D16, D17, D18, D19, D20
**Blocked by:** 01, 01U
**Supersedes:** 01X (terminal failed evidence; no implementation commit)
**Волна:** 9
**Status:** done
**Started:** `2026-08-17T14:44:39.283+03:00`
**Finished:** `2026-08-17T15:42:26.025+03:00`
**Implementation commit:** `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`
**Repairs:** 0/2
**Зона:** `.codex/skills/project-memory/scripts/lib/core/cli.mjs` · `.codex/skills/project-memory/scripts/lib/core/store.mjs` · `.codex/skills/project-memory/scripts/lib/core/journal-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs` · `.codex/skills/project-memory/scripts/lib/core/legacy-v1.mjs` · `.codex/skills/project-memory/references/v2-contract.schema.json` · `.codex/skills/project-memory/references/projection-v2.schema.json` · `.codex/skills/project-memory/references/inspect-v1.schema.json` · `.codex/skills/project-memory/scripts/tests/core/integration-seams.test.mjs` · `.codex/skills/project-memory/scripts/tests/core/truth-closure.test.mjs`

## Почему это минимальный successor

T01X исчерпал repair `2/2` без implementation commit. Final behavior rereview был `CLEAN`, truth exported `run()` завершился exit 0, integration exported `run()` завершился exit 0, и все cumulative D13–D19 paths кроме одного oracle признаны clean. Final I/O rereview вернул `NEEDS REPAIR` только потому, что production-correct retained in-lock marker recheck не защищён mutation-sensitive executable fixture: D19 getter-created-marker всегда отклоняется на втором pre-lock check, поэтому удаление более позднего in-lock guard остаётся green.

T01Y наследует весь exact ten-path uncommitted candidate, D13 M01–M12 и D15–D19 без reset, restore, delete, частичного принятия или новой capability. Единственный новый acceptance delta — D20. Implementation, security и user acceptance false до полного contract return; никакого одиннадцатого implementation path нет.

## Единственный новый design/acceptance delta — D20

Deterministic direct-append fixture обязан создать exact prepared marker после завершения второго pre-lock marker check и после exact acquisition принадлежащего этой попытке Git-admin lock, но до retained in-lock marker recheck. Fixture доказывает:

- retained in-lock branch действительно исполнен через phase observer;
- append отклоняется до journal/projection write;
- HISTORY, CURRENT и repository identities остаются неизменными;
- prepared marker сохраняется;
- lock cleanup ownership-safe и не удаляет чужой lock/occupant;
- удаление только retained in-lock recheck делает этот fixture red.

Предпочтителен существующий deterministic test barrier. Новый production hook запрещён, пока diagnosis не докажет, что existing barrier объективно не может создать exact post-lock/pre-recheck interleaving. D20 не меняет public API, actor rules, marker priority, stable-snapshot authority или state-dependent feedback/evidence/freshness/lineage validation.

## Acceptance criteria

- [x] Exact deterministic append fixture создаёт prepared marker после second pre-lock check и exact lock acquisition, но до retained in-lock marker recheck.
- [x] Phase observer доказывает, что fixture достиг именно in-lock marker branch, а не остановился на initial или second pre-lock check.
- [x] Rejection происходит до journal/projection write; HISTORY/CURRENT/repository bytes и identities неизменны, marker retained.
- [x] Lock cleanup ownership-safe: удаляется только lock этой append attempt, чужой occupant/identity не повреждается.
- [x] Удаление только retained in-lock marker recheck делает D20 fixture red; возвращение guard делает его green.
- [x] Existing test barrier используется по умолчанию; production hook допускается только после documented diagnosis невозможности exact fixture без него.
- [x] Все D13 M01–M12 и D15–D19 assertions остаются неизменными и проходят; schema/replay, 45 families, v1, reopen, claim authority и state-dependent transition validation не ослаблены.
- [x] Truth и integration exported `run()` проходят после последнего изменения.
- [x] Два wholly fresh reviewer проходят final T01Y candidate: behavior/contract/schema/craft и adversarial I/O/access/identity/zero-effects; оба возвращают `CLEAN`.
- [x] Затем core suite, default runner и `npm run audit:dev` проходят один раз; `npm run check` выполняется и exact result сообщается. Только unchanged explicit T05-owned allowlist gap может оставаться red.
- [x] Exact implementation diff содержит все и только те же десять owned paths; никакой planning, T01U, `AGENTS.md`, runtime store, research или `serve.pid` path не входит.
- [x] Только после всех gates создаётся один atomic exact-ten implementation commit; user acceptance остаётся отдельным действием пользователя.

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
- No new production hook unless exact written diagnosis proves the existing deterministic barrier insufficient.
- No change to state-dependent feedback/evidence/freshness/lineage validation or public caller-controlled filesystem/freshness authority.
- Never inspect or mutate the repository's real `.codex/project-memory/`; tests use synthetic temporary repositories only.
- Preserve unrelated WIP and failed history. No reset, restore, delete, broad stage, amend, rebase, push or publish.

## Contract return

```text
STATUS: PASS — implementation accepted by process; security/user acceptance false
IMPLEMENTATION COMMIT: 4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec
REPAIRS: 0/2
REVIEWS: behavior/contract/schema/craft=CLEAN (truth export exit 0, ~75.68s); adversarial-I/O=CLEAN (integration export exit 0, 115.540s)
D20 PHASE: second pre-lock check -> exact owned lock acquisition -> marker creation -> retained in-lock rejection
NO-EFFECTS: no journal/projection write; HISTORY/CURRENT/repository identities unchanged; marker retained; attempt-owned lock cleaned safely
MUTATION SENSITIVITY: retained recheck removed RED; restored GREEN
FOCUSED: truth=exit 0; integration=exit 0 (review executions; not repeated after unchanged candidate)
GATES: core=PASS exit 0, 23 files, 198.271s; default=PASS exit 0, 242.734s; check=expected T05 validator RED exit 1, 0.949s, npm test not reached; audit=PASS exit 0, 0 vulnerabilities, 2.201s; diff-check=PASS exit 0, 0.055s
FILES: exact same ten-path diff; cached index scope/blob review PASS
T01U: accepted prerequisite only; unchanged
BLOCKERS/CONCERNS: package validator remains T05-owned; its mandatory error enumerated two runtime-store filenames, but no runtime-store content was opened or read; no push; security/user acceptance remain separate
```
