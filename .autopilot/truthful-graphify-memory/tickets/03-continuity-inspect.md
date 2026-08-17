# 03 — Fresh-chat continuity, freshness, inspect and bounded handoffs

**Требования:** R03, R04, R05, R07, R08, R10, R11, R12, R13, R14, R15, R16, R17i, R18i, D05, D08, D09, D10, D11
**Blocked by:** 01Y (и тем самым accepted 01/01U; failed 01R/01S/01T/01V/01W/01X не являются dependency)
**Волна:** 10
**Status:** in-progress
**Started:** `2026-08-17T15:42:57.515+03:00`
**Unblocked by:** T01Y `4bb55b3ba54800f2a0b07ee7b1182cb7f3134dec`
**Зона:** `.codex/skills/project-memory/scripts/lib/continuity/` · `.codex/skills/project-memory/scripts/tests/continuity/`

## Retry contract и точные seams

Это новый запуск с нуля после reviewed T01Y, а не продолжение заблокированной wave-2 попытки или failed T01R/T01S/T01T/T01V/T01W/T01X. Исполнитель сначала проверяет current accepted T01+T01U+T01Y baseline и использует D05/D08–D11/D13/D17: closed `inspect-v1.schema.json`; T03 строит только typed v2 `coordinator|handoff` branches с `store.schemaVersion=2`, required explicit finalGoal property, semantic attention/feedback/handoff conditionals, full handoff detail и locators для every emitted handoff evidence summary. После schema validation и до любого emission он обязан вызвать exact shared pure `domain-v2.validateInspectSemantics(view)`; local substitute запрещён. V2 `history --subject` приходит через production-default `handleInspectCommand({...context,operation:"history"},[])`; core `continuityCommandHandler` — dispatch-only injection, а T01Y fake proves exact routing/sentinel без renderer/filesystem и не закрепляет seeded stub status/message. V1 raw inspect/history и additive v1 `inspect --json` целиком остаются в frozen T01Y `legacy-v1` renderer с v1-specific permissive refs и никогда не маршрутизируются в continuity. Запрещены local/shadow inspect schema, local semantic validator, direct top-level event filter, CLI/core edit или narrative fallback при schema/semantic mismatch. Если seam отсутствует/иначе назван либо в owned zone есть чужой незавершённый diff, вернуть `BLOCKED`; не reset/delete/overwrite WIP.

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
- [ ] V2 `inspect --json` emits only typed `store.schemaVersion=2`; coordinator always has explicit `project.finalGoal:FinalGoal|null` and a blocking warning when null, while handoff requires non-null FinalGoal. It validates the closed schema, then passes the unchanged object through shared `validateInspectSemantics(view)` before emitting one JSON document; wrong/missing typed fields or semantic failure emits no partial stdout.
- [ ] `--subject` retains store/project/warnings and returns only linked events/entities; `history --subject` includes failure, lesson, feedback and retry sequence.
- [ ] `--handoff` emits exactly one full HandoffDef-derived detail, one linked task, coherent goal/failure/lesson/attempt/handoff ownership, exact assignment/task criterion IDs, and an exact equal-ID pair of `evidenceSummary`/`selectedEvidence` so **every** emitted summary has one linked task/criterion subject, bit-equal common fields and canonical bounded locator; duplicate IDs/refs, crossed arrays, non-NFC/Cc/Cf text, non-canonical locator and reduced summary are rejected by the T01Y semantic seam before emission.
- [ ] LiveContext is captured once; source LF hashes, workspace versioned fingerprint, HEAD/status drift, partial/unreadable/missing and clock skew follow exact fresh/stale/unknown rules.
- [ ] Verification and freshness aggregate independently; historical execution remains completed when live evidence becomes stale.
- [ ] Goal-level failure without task/attempt renders first in attention with owner/responsible boundary, root-cause state, lesson/next action and evidence IDs in text, JSON and history.
- [ ] Goal-only, blocked, failed execution, failed verification, rejected, contested and stale attention arrays use exact discriminators/bounds and unique primary IDs; every record/nested ID array enforces its stable-ID uniqueness, and each projection/inspect contradiction has 2..50 unique claim IDs. Task failure cannot enter `goalFailures`.
- [ ] Satisfied/dissatisfied/rejected feedback renders only valid disposition/acceptance pairs; rejected/dissatisfied requires lesson/action/correction plan and later retry link/change summary, while output claims only structural change.
- [ ] Reported/accepted/rejected handoffs retain report outcome; a reported attempt must exist, belong to the assigned task and owner, be terminal and have exact matching outcome. Accepted/rejected retain coordinator reason/evidence; assigned/open/wrong-task/wrong-owner/mismatched attempts cannot fabricate a report.
- [ ] Unresolved automatic/manual contradictions render all 2..50 uniquely identified claims as contested/unknown; latest timestamp or authority never silently wins, and 1/51/duplicate claim IDs are rejected.
- [ ] Missing final goal, required stale/unknown evidence and blocking warnings remain explicit; inspect is read-only and does not rebuild projection.
- [ ] Startup protocol fixtures demonstrate exact coordinator and subagent flows, while output states model compliance is not guaranteed.
- [ ] Public v1 bare inspect/history and additive `inspect --json` remain exact frozen T01Y behavior; instrumentation proves continuity handler is not invoked, `legacy-v1` is returned only by the owned legacy renderer through v1-specific permissive schema refs, and subject/handoff is refused until explicit migration. V2 inspect subject+handoff together is exit 2 before continuity dispatch.
- [ ] Canonical Graphify receipts render through the v2-contract `$ref`; `not_present` may retain installed version/HEAD/dirty facts but never graph-derived fields.

## Testing rules

Use T01 core/helpers and the exact reviewed T01Y D05/D08–D11/D13/D17 inspect/history/semantic seams; write only continuity suite files. Freeze clock/Git/source inputs for deterministic assertions; cover negative clock skew and partial fingerprint. Exercise public CLI text/JSON through production-default `handleInspectCommand`, not only render functions, and spy that canonical schema validation precedes the shared `validateInspectSemantics(view)` which precedes output. Cover typed branch/final-goal truth, task-axis recomputation, coherent failure/lesson/handoff ownership, primary/nested ID uniqueness, all handoff evidence linkage/canonical controls, terminal report linkage and explicit contradiction lifecycle. Do not depend on T01Y fake-handler sentinel or seeded stub message. Run `--suite continuity`, then `npm run check` and `npm run audit:dev`. Do not edit closed schemas, aggregator, core or legacy-v1; mismatch = `BLOCKED`, never a local schema/parser/semantic workaround.

## Non-goals

- No migration/archive/marker behavior (T02).
- No v1 raw/JSON compatibility rendering and no continuity operation for a v1 store; T01Y `legacy-v1` owns that complete surface.
- No Graphify subprocess/receipt behavior (T04); only render already-recorded schema-valid receipts.
- No SKILL/AGENTS/README text edits (T05).
- No automatic source repair/checkpoint, user authentication, model-compliance guarantee, embeddings or unbounded retrieval.

## Security и WIP boundaries

Bounded view is a privacy boundary: no raw event payload dump, unrelated feedback, absolute paths, secrets, logs or Graphify answers. Write only continuity module/tests. Do not install, edit shared seams/state/manifest/research, stage unrelated changes or push. Missing/mismatched T01Y continuity seam = `BLOCKED`; no workaround.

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
BLOCKERS/CONCERNS: <none or exact missing T01Y continuity seam/dirty-zone overlap>
```
