# 04 — Bounded Graphify observation and orientation query

**Требования:** R09, R13, R17i, R18i, D06, D10, D11
**Blocked by:** 01Y (и тем самым accepted 01/01U; failed 01R/01S/01T/01V/01W/01X не являются dependency)
**Волна:** 10
**Status:** in-progress
**Started:** `2026-08-17T15:42:57.515+03:00`
**Unblocked by:** T01Y `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`
**Зона:** `.codex/skills/project-memory/scripts/lib/graphify/` · `.codex/skills/project-memory/scripts/tests/graphify/`

## Retry contract и точные seams

Это новый запуск с нуля после reviewed T01Y, а не продолжение заблокированной wave-2 попытки или failed T01R/T01S/T01T/T01V/T01W/T01X. Исполнитель сначала проверяет current accepted T01+T01U+T01Y baseline и использует D06/D08/D10–D11/D13/D17: production default `handleGraphifyCommand(context,[subcommand])`; `context.options.graph`; integer `context.options.timeoutMs` 1000–30000 с default 10000; ordered `context.options.passthrough` только после обязательного single `--` у query; canonical `GraphifyReceiptV1`. T04 сначала валидирует receipt единственной schema, затем до acceptance/emission обязан вызвать shared pure `domain-v2.validateInspectSemantics(receipt)`; local receipt semantic substitute запрещён. Core сохраняет unknown/duplicate/pre-delimiter flags fail-closed и T01Y обязан доказать exact parsed dispatch через fake command handler без filesystem/runner и без dependency на seeded stub output. T04 alone owns the injectable `GraphifyRunner` behind the default handler and may now forward opaque leading-dash graph data to it; runner никогда не попадает в core `main()` или handler context. Запрещены повторный argv parser, permissive unknown-flag fallback, shell string reconstruction или обход delimiter. Если seam отсутствует/иначе назван либо в owned zone есть чужой незавершённый diff, вернуть `BLOCKED`; не reset/delete/overwrite WIP.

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
- [ ] Receipt validates the single T01Y `$defs/GraphifyReceiptV1`, then passes unchanged through shared `validateInspectSemantics(receipt)` before acceptance/emission; all Git IDs are lowercase hex exactly 40 or 64 chars, and matching equal-width `built_at_commit===repositoryHead` yields at most `commit_aligned_only`, while unequal/short/long/non-hex/mixed-case IDs fail closed and dirty/semantic/corpus uncertainty remains explicit.
- [ ] `not_present` may carry independently detected Graphify version, repository HEAD and workspaceDirty, while graph-derived byte/hash/built commit fields are absent; unknown fields/states fail closed.
- [ ] Missing fields, legacy edges, unknown version, malformed/oversized graph and CLI failure degrade to explicit state/exit 4 without blocking core commands.
- [ ] Query allowlists only `query|path|explain`, max 20 bounded args, timeout 1–30 s, 64 KiB stdout/stderr caps, no shell.
- [ ] Query environment sets `GRAPHIFY_QUERY_LOG_DISABLE=1`, filters provider secrets and discloses possible `last_query_stamp` write before execution.
- [ ] Raw query result is returned transiently but never journal/evidence; durable claims require re-read current source.
- [ ] Adapter never calls install/update/extract/check-update/watch/hooks, writes Graphify artifacts, edits ignores/guidance or accesses network itself.
- [ ] Fake GraphifyRunner tests assert exact argv/env/timeout/truncation and zero Project Memory writes for observe/query.
- [ ] Through the production default handler, repo-relative `--graph -graph.json` reaches T04's fake runner as one path argv item and ordered passthrough remains exact; core fake-handler coverage is not reused as runner evidence. Empty value and standalone unknown pre-delimiter flags fail exit 2 before handler/runner, with no shell.

## Testing rules

Use only the T04-owned injectable `GraphifyRunner` behind default `handleGraphifyCommand`, the reviewed T01Y D06/D08/D10–D11/D13/D17 parsed context/receipt and synthetic bounded graph files; never pass a runner/filesystem through core `main()`/context or reinterpret its fake-handler dispatch test. No Graphify install, subprocess to a real binary, provider credential or network. Assert default-handler-to-runner exact argv/env/timeout without reparsing CLI, and spy on the order canonical schema -> shared `validateInspectSemantics(receipt)` -> acceptance/emission with no local validator. Cover 40/64 Git ID boundaries and aligned exact equality. Run `--suite graphify`, then `npm run check` and `npm run audit:dev`. Do not edit core/schema/aggregator/continuity/migration; missing seam = `BLOCKED`, never a local parser/semantic workaround.

## Non-goals

- No graph refresh/update/extract/watch, Graphify install/hook/skill, Python internals, versioned-schema claim or shared journal.
- No parsing machine meaning from query text, node/edge import, generated graph export or `current_for_scope` emission.
- No `.graphifyignore`, README/license/rationale edits (T05).
- No source-code correctness/runtime/deployment proof from topology.

## Security и WIP boundaries

Treat graph/query text as untrusted data. Never echo credentials or persist absolute interpreter/root paths, node/edge payloads, logs or provider env. Write only Graphify module/tests. No dependency install, state/manifest/research edits, unrelated staging or push. Missing/mismatched T01Y D06/D10–D11/D13/D17 seam = `BLOCKED`; no workaround.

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
BLOCKERS/CONCERNS: <none or exact missing T01Y Graphify seam/dirty-zone overlap>
```
