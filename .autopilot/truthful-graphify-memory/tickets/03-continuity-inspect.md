# 03 — Fresh-chat continuity, freshness, inspect and bounded handoffs

**Требования:** R03, R04, R05, R07, R08, R10, R11, R12, R13, R14, R15, R16, R17i, R18i
**Blocked by:** 01R (и тем самым 01)
**Волна:** 3
**Status:** ready
**Зона:** `.codex/skills/project-memory/scripts/lib/continuity/` · `.codex/skills/project-memory/scripts/tests/continuity/`

## Retry contract и точные seams

Это новый запуск с нуля после reviewed T01R, а не продолжение заблокированной wave-2 попытки. Исполнитель сначала проверяет current T01+T01R baseline и использует только D05: closed `inspect-v1.schema.json` с `inspectVersion:1`, structured store/project/attention/failure/feedback/evidence/drift/legacy branches и conditional coordinator/handoff views; v2 `history --subject` приходит через `handleInspectCommand({...context,operation:"history"},[])`; correct v1 inspect/history остаётся в `legacy-v1`. Запрещены local/shadow inspect schema, direct top-level event filter, CLI/core edit или narrative fallback при schema mismatch. Если seam отсутствует/иначе назван либо в owned zone есть чужой незавершённый diff, вернуть `BLOCKED`; не reset/delete/overwrite WIP.

## Что должно заработать

Новый coordinating agent получает deterministic text/JSON orientation с конечной целью, criteria, boundaries, adverse attention, owners, next actions и честным live drift. Subagent получает только bounded handoff JSON. Goal/task failures, user dislike, lessons and retries видны и не смешиваются с execution/verification/acceptance/freshness.

## Из брифа, дословно

> «чтобы главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать и критерии качества работы»
>
> «что сделано плохо»
>
> «с какими задачами агент или агенты не справились и что именно произошло не так»
>
> «делали выводы если что-то не получилось или мне не понравилось»

## Разделы спецификации

«Live freshness и drift»; «Канонический startup и handoff protocol»; «Inspect и rendering»; public inspect schema; evidence/task/goal/feedback/failure projection elements; conditional invariants 5–13; contradiction fallback; CLI/history contract; acceptance criteria 5–9.

## Критерии приёмки

- [ ] `inspect` text sections and ordering exactly match spec; no bare done/PASS/fresh/sync/accepted claim.
- [ ] `inspect --json` validates closed schema, emits one JSON document, stable sorting and correct coordinator view.
- [ ] `--subject` retains store/project/warnings and returns only linked events/entities; `history --subject` includes failure, lesson, feedback and retry sequence.
- [ ] `--handoff` emits only one assignment, linked task/criteria/selected evidence/boundaries/warnings and excludes unrelated project records.
- [ ] LiveContext is captured once; source LF hashes, workspace versioned fingerprint, HEAD/status drift, partial/unreadable/missing and clock skew follow exact fresh/stale/unknown rules.
- [ ] Verification and freshness aggregate independently; historical execution remains completed when live evidence becomes stale.
- [ ] Goal-level failure without task/attempt renders first in attention with owner/responsible boundary, root-cause state, lesson/next action and evidence IDs in text, JSON and history.
- [ ] Dissatisfied/rejected feedback renders lesson/action/correction plan and later retry link/change summary; output says structural fields changed, never that semantic novelty was proven.
- [ ] Unresolved automatic/manual contradictions render all claims as contested/unknown; latest timestamp or authority never silently wins.
- [ ] Missing final goal, required stale/unknown evidence and blocking warnings remain explicit; inspect is read-only and does not rebuild projection.
- [ ] Startup protocol fixtures demonstrate exact coordinator and subagent flows, while output states model compliance is not guaranteed.
- [ ] V1 inspect remains a truthful legacy view, not synthesized v2 axes.

## Testing rules

Use T01 core/helpers and the exact T01R D05 inspect/history seams; write only continuity suite files. Freeze clock/Git/source inputs for deterministic assertions; cover negative clock skew and partial fingerprint. Exercise public CLI text/JSON, not only render functions. Run `--suite continuity`, then `npm run check` and `npm run audit:dev`. Do not edit closed inspect schema, aggregator or core; mismatch = `BLOCKED`, never a local schema/parser workaround.

## Non-goals

- No migration/archive/marker behavior (T02).
- No Graphify subprocess/receipt behavior (T04); only render already-recorded schema-valid receipts.
- No SKILL/AGENTS/README text edits (T05).
- No automatic source repair/checkpoint, user authentication, model-compliance guarantee, embeddings or unbounded retrieval.

## Security и WIP boundaries

Bounded view is a privacy boundary: no raw event payload dump, unrelated feedback, absolute paths, secrets, logs or Graphify answers. Write only continuity module/tests. Do not install, edit shared seams/state/manifest/research, stage unrelated changes or push. Missing/mismatched T01R D05 seam = `BLOCKED`; no workaround.

## Expected commit scope

One atomic commit: `Add truthful fresh chat inspect and handoff views`. Only continuity module/tests after exact diff and checks; no amend/push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
INSPECT CONTRACT: <text/coordinator/subject/handoff verdict>
FRESHNESS: <source/workspace/time aggregation verdict>
ADVERSE HISTORY: <goal/task failure + feedback/retry verdict>
TESTS: <continuity, npm check, audit verdicts>
FILES: <only continuity zone>
BLOCKERS/CONCERNS: <none or exact missing T01R D05 seam/dirty-zone overlap>
```
