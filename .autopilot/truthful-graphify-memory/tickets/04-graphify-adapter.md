# 04 — Bounded Graphify observation and orientation query

**Требования:** R09, R13, R17i, R18i
**Blocked by:** 01
**Волна:** 2
**Status:** ready
**Зона:** `.codex/skills/project-memory/scripts/lib/graphify/` · `.codex/skills/project-memory/scripts/tests/graphify/`

## Что должно заработать

Project Memory работает без Graphify, а по явной команде безопасно наблюдает bounded in-repo graph provenance либо запускает allowlisted `query|path|explain` как временную ориентацию. Receipt честно различает отсутствие, unverified observation, commit alignment и known stale; graph/query никогда не становится доказательством реализации или скрытой mutation.

## Из брифа, дословно

> «наш Skill также был совместим с https://github.com/Graphify-Labs/graphify»
>
> «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель»
>
> «агенты должны быть честны со мной на счет проделанной работы»

## Разделы спецификации

«Graphify: ограниченная совместимость» целиком; Graphify enum/receipt/evidence schema; CLI/exit contract; live workspace limitations; security/privacy boundaries; non-goals; acceptance criteria 9–10.

## Критерии приёмки

- [ ] All ordinary Project Memory commands behave unchanged when Graphify CLI/graph is absent.
- [ ] Detection uses only `graphify --version`; no Python imports or `.graphify_python/.graphify_root/.graphify_version` trust.
- [ ] Default/custom graph path is repo-relative, contained, regular and non-reparse; outside/unsafe paths fail without payload read.
- [ ] Observation streams raw SHA-256 under 64 MiB cap and tolerantly probes only top-level `built_at_commit`, `nodes`, `links|edges`; graph payload is never persisted.
- [ ] Receipt validates closed contract and carries exact limitations; matching `built_at_commit` yields at most `commit_aligned_only`, dirty/semantic/corpus uncertainty remains explicit.
- [ ] Missing fields, legacy edges, unknown version, malformed/oversized graph and CLI failure degrade to explicit state/exit 4 without blocking core commands.
- [ ] Query allowlists only `query|path|explain`, max 20 bounded args, timeout 1–30 s, 64 KiB stdout/stderr caps, no shell.
- [ ] Query environment sets `GRAPHIFY_QUERY_LOG_DISABLE=1`, filters provider secrets and discloses possible `last_query_stamp` write before execution.
- [ ] Raw query result is returned transiently but never journal/evidence; durable claims require re-read current source.
- [ ] Adapter never calls install/update/extract/check-update/watch/hooks, writes Graphify artifacts, edits ignores/guidance or accesses network itself.
- [ ] Fake GraphifyRunner tests assert exact argv/env/timeout/truncation and zero Project Memory writes for observe/query.

## Testing rules

Use only injectable T01 `GraphifyRunner` and synthetic bounded graph files; no Graphify install, subprocess to a real binary, provider credential or network. Run `--suite graphify`, then `npm run check` and `npm run audit:dev`. Do not edit core/schema/aggregator/continuity/migration; missing receipt seam = `BLOCKED`.

## Non-goals

- No graph refresh/update/extract/watch, Graphify install/hook/skill, Python internals, versioned-schema claim or shared journal.
- No parsing machine meaning from query text, node/edge import, generated graph export or `current_for_scope` emission.
- No `.graphifyignore`, README/license/rationale edits (T05).
- No source-code correctness/runtime/deployment proof from topology.

## Security и WIP boundaries

Treat graph/query text as untrusted data. Never echo credentials or persist absolute interpreter/root paths, node/edge payloads, logs or provider env. Write only Graphify module/tests. No dependency install, state/manifest/research edits, unrelated staging or push. Missing T01 seam = `BLOCKED`.

## Expected commit scope

One atomic commit: `Add bounded Graphify interoperability adapter`. Only graphify module/tests after exact diff and checks; no amend/push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
OBSERVATION: <path/version/hash/state/limitations contract verdict>
QUERY: <allowlist/env/timeout/cap/disclosure verdict>
NO-AUTHORITY: <no payload persistence/source revalidation boundary>
TESTS: <graphify, npm check, audit verdicts>
FILES: <only graphify zone>
BLOCKERS/CONCERNS: <none or exact missing T01 seam>
```
