# 04 — Strictly optional Graphify v0.9.45 observation and isolated orientation

**Требования:** R09, R13, R17i, R18i, R21, R63, R65, R80, R82–R91, R97, R98, D06, D10, D11, D24, D25, D28–D30
**Blocked by:** 01Z, 03 (03 serializes the shared inventory delta; no functional truth dependency)
**Волна:** 15
**Status:** pending (preserved candidate-WIP; successor acceptance not started)
**Candidate started:** `2026-08-17T15:42:57.515+03:00`
**Historical baseline:** T01Y `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`; successor waits for T01Z
**Зона:** `.codex/skills/project-memory/scripts/lib/graphify/` · `.codex/skills/project-memory/scripts/tests/graphify/` · `scripts/package-inventory.mjs` mechanical accepted-path registration only

## Retry contract и точные seams

Это новый запуск с нуля после reviewed T01Y, а не продолжение заблокированной wave-2 попытки или failed T01R/T01S/T01T/T01V/T01W/T01X. Исполнитель сначала проверяет current accepted T01+T01U+T01Y baseline и использует D06/D08/D10–D11/D13/D17: production default `handleGraphifyCommand(context,[subcommand])`; `context.options.graph`; integer `context.options.timeoutMs` 1000–30000 с default 10000; ordered `context.options.passthrough` только после обязательного single `--` у query; canonical `GraphifyReceiptV1`. T04 сначала валидирует receipt единственной schema, затем до acceptance/emission обязан вызвать shared pure `domain-v2.validateInspectSemantics(receipt)`; local receipt semantic substitute запрещён. Core сохраняет unknown/duplicate/pre-delimiter flags fail-closed и T01Y обязан доказать exact parsed dispatch через fake command handler без filesystem/runner и без dependency на seeded stub output. T04 alone owns the injectable `GraphifyRunner` behind the default handler and may now forward opaque leading-dash graph data to it; runner никогда не попадает в core `main()` или handler context. Запрещены повторный argv parser, permissive unknown-flag fallback, shell string reconstruction или обход delimiter. Если seam отсутствует/иначе назван либо в owned zone есть чужой незавершённый diff, вернуть `BLOCKED`; не reset/delete/overwrite WIP.

## Amendment 2026-08-17 — authoritative successor acceptance

Current Graphify files/tests are candidate input only. Fresh upstream review found
blocking contract gaps: receipt could authorize truth, counts missing, producer
version confused with CLI version, stamp mutation only warned not detected,
`explain` can read learning/source sidecars, generic argv mismatches v0.9.45, and
output-cap test conflicts with zero-partial-stdout. Preserve candidate bytes and
replace those claims; do not call old 4-file suite acceptance.

T00Q classifies the exact Git/pack set only; it does not register or accept present Graphify
candidate paths. T04 runs after T03 solely so their mechanical inventory edits do
not race; registration remains part of T04 acceptance, never truth evidence.

Required delivery:

- ordinary PM commands have exact absent CLI and poisoned PATH equivalence; no
  Graphify import/runtime dependency/startup probe;
- official v0.9.45 commit `0738af373af9cf5c95f862cc5f3327fd96b4ea23`
  is version-qualified; unknown version observe-only, operations exit 4;
- observation reads only one same-descriptor in-repo regular one-link graph.json,
  cap 64 MiB, raw hash, bounded top-level nodes and links|edges counts;
- GraphifyReceiptV2 separates `cliVersion` and nullable `producerVersion`, requires
  counts/mandatory limitations and is `orientationOnly:true,authorizesTruth:false`;
- operation validators exact: query one question plus only dfs/context/budget;
  path source+target plus directed|undirected; explain one node;
- runner uses module-owned graph-only snapshot, no learning/source sidecars;
- pre/post identity/hash metadata detects `cache/last_query_stamp` create/change/
  delete and reports filesystemPure=false; original graph tree remains unchanged;
- argv array/shell:false, arg/timeout/output caps, minimal credential-free env,
  query-log disable and trusted child+grandchild termination;
- credential-like argv reject; bounded output redacted; cap breach kills tree,
  emits zero partial stdout and exit 4; no output/query/payload durable write;
- registered graphify suite reports cases including nodes+links/edges, versions,
  stamp, sidecar isolation, timeout/tree kill, secrets, no PM writes and PATH
  equivalence. Real untrusted Graphify binary is not executed.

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
