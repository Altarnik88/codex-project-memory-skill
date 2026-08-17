# 05 — Progressive-disclosure Skill/package contract and audited rationale

**Требования:** R01–R03, R09–R14, R17i, R18i, R21, R43, R65, R72, R83–R85, R93, R94, R100, R104, D07–D11, D21, D23–D25, D27
**Blocked by:** 02, 03, 04
**Волна:** 13
**Status:** pending
**Зона:** `.codex/skills/project-memory/SKILL.md` · `.codex/skills/project-memory/references/schema.md` · `.codex/skills/project-memory/references/security-workflow.md` · `.codex/skills/project-memory/references/v2-design-rationale.md` · `.codex/skills/project-memory/agents/openai.yaml` · `README.md` · `SECURITY.md` · `examples/` · `.graphifyignore` · `scripts/validate-package.mjs` · `package.json` · `package-lock.json`

## Что должно заработать

Canonical Skill/package объясняет и демонстрирует только реально реализованный v2: startup/handoff protocol, four truth axes, adverse outcomes, migration recovery и bounded Graphify boundary. Primary-source rationale сравнивает альтернативы и показывает, почему выбранный дизайн выигрывает. Package validator связывает schemas/templates/docs/examples/tests; полный check/audit даёт финальный release verdict без переупаковки Autopilot research в runtime.

## Amendment 2026-08-17 — authoritative successor acceptance

Docs describe actual v3 successor plus read-only v1/v2 compatibility; historical
v2 claims stay labelled. T05 no longer owns final independent/security acceptance
or OS matrix—that is read-only T06.

Skill layout is exact:

```text
SKILL.md (trigger, purpose, mandatory workflow, key constraints, routing only)
references/architecture.md
references/truth-model.md
references/event-contract.md
references/freshness.md
references/continuity.md
references/migration.md
references/graphify.md
references/cli.md
references/security.md
```

No extra README/CHANGELOG inside Skill and no duplicated manual contract. Machine
registry/package validator checks event/entity/enum/CLI/suite/docs/template parity,
required files and exact inventory. Synthetic examples cover partial/unknown,
expired evidence, rejected/needs_changes, conflict, migration receipt and handoff.
Runtime store/private path/secret/raw log/Graphify payload/package data is rejected.

Graphify docs say standalone-first, orientation-only and absent/poisoned-PATH
equivalence; cite version-qualified v0.9.45/commit/PyPI/license evidence, separate
CLI vs producer version, required counts/limitations, isolated graph-only runner,
stamp detection and zero-partial-output. Unknown version is not compatibility PASS.

Package suite registers nonzero cases and reports full case counts. T05 runs its
owned validation/check/audit, but only T06 may issue integrated final status.

`SKILL.md` mandatory workflow routes the exact six-field intermediate update
contract `CHANGED/VERIFIED/EVIDENCE/FAILURES/UNKNOWNS/NEXT`, plus smallest-E2E,
two-fix changed-approach and three-non-progress replan rules. Security docs require
static official-source inspection first, forbid implicit untrusted/lifecycle/third-
party execution, and allow dependency setup only as `npm ci --ignore-scripts`
against the lockfile unless an evidence-backed necessary exception is reported.

## Из брифа, дословно

> «Нужно проанализировать наш Skill и найти лучшие решения для создания и сохранения лучшей памяти проекта»
>
> «главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать и критерии качества работы»
>
> «наш Skill также был совместим с https://github.com/Graphify-Labs/graphify»
>
> «И главное агенты должны быть честны со мной на счет проделанной работы»

## Разделы спецификации

«Аудит и обоснование выбранного дизайна»; «Канонический startup и handoff protocol»; «CLI и поведение»; «Inspect и rendering»; «Graphify»; «Безопасность»; «Критерии сборки и проверки»; «Привязка технических углублений»; «Вне рамок»; «Открытые места».

## Read-only research inputs

`.autopilot/truthful-graphify-memory/research/memory-patterns.md`, `research/graphify.md`, brief, manifest and spec are evidence inputs only. Do not edit, copy wholesale or ship them in the Skill. Rationale distills source/version/date/link, tradeoff and local design consequence within copyright/privacy bounds.

## Критерии приёмки

- [ ] `v2-design-rationale.md` contains v1 preserve/change/test matrix, six compared alternatives, required evaluation dimensions, versioned primary-source links, winning rationale/tradeoff and rejected guarantees.
- [ ] SKILL and `examples/AGENTS.snippet.md` carry normalized-identical startup protocol: v2 coordinator inspect, honest `legacy-v1` startup/no-handoff boundary, live revalidation, bounded full-assignment handoff, subagent report-only, coordinator-only canonical write and no compliance guarantee.
- [ ] README documents v1 compatibility, explicit v2 init/record/inspect/migrate/Graphify commands, exact exit boundaries, deterministic projection and no-inference migration.
- [ ] Schema/security workflow documents all enums, payload/projection/three inspect branches, goal/task failures, dissatisfaction lessons/actions, handoff state/outcome coupling, retry linkage, freshness/drift, global marker write barrier and prepared-marker operator flow.
- [ ] Examples are synthetic, schema-valid and cover new init, honest failed/blocking/rejected state, bounded handoff and Graphify receipt without secrets/PII/raw logs/absolute paths.
- [ ] `.graphifyignore` explicitly excludes `.codex/project-memory/`; docs state helper never edits consumer ignore policy and `--no-gitignore` privacy reason.
- [ ] Graphify section is pinned/version-qualified, names `graphifyy`/`graphify`, canonical `GraphifyReceiptV1` including truthful `not_present`, Apache-2.0 + retained MIT/NOTICE context, query-stamp disclosure and optional interoperability/non-endorsement.
- [ ] Package validator checks all mandatory files, closed schema/template validity, event/schema/template/reducer parity metadata, protocol digest, rationale headings and package version consistency.
- [ ] `package.json` remains private/UNLICENSED, runtime dependency-free and Node `>=22 <25`; package-lock changes only if metadata mechanically requires them, never dependency expansion.
- [ ] Existing v1 examples and public claims remain accurate; no research/autopilot/runtime-store/private data is packaged.
- [ ] Final `npm run check` and `npm run audit:dev` pass on the integrated wave; direct targeted suites core/migration/continuity/graphify also pass once.
- [ ] Exact diff contains only owned docs/package paths and reflects actual accepted T01/T01U/T01Y/T02A/T02–T04 behavior, including the D21 receipt-vs-record projection split, while preserving failed T01R/T01S/T01T/T01V/T01W/T01X history; unknown environment-dependent claims remain UNKNOWN/BLOCKED, not PASS.

## Testing rules

Re-read accepted T01/T01U, failed T01R/T01S/T01T/T01V/T01W/T01X evidence, accepted T01Y/T02A and T02–T04 contract returns plus actual public CLI before writing docs. Validate every command/example against the integrated implementation. Run targeted suites once if integration changed; then `npm run check` and `npm run audit:dev`. Inspect exact diff and package file list. Do not repair runtime modules/tests/schemas: an inconsistency is `BLOCKED` and returns to the owning ticket, including schema/domain work owned exclusively by T01Y/T02A.

## Non-goals

- No runtime, schema, migration, continuity or Graphify code/test changes.
- No new research/web sweep, copied articles, vendored Graphify code or assertion of formal Graphify certification.
- No license change, npm publish, release/tag, deployment, push, arbitrary package install/lifecycle script or GitHub setting; only necessary locked `npm ci --ignore-scripts` is allowed.
- No edit to Autopilot brief/manifest/spec/state/dashboard/research artifacts.

## Security и WIP boundaries

Only synthetic public package content. Never copy raw research excerpts beyond compliant short attribution, secrets, personal paths/data, logs/diffs or a runtime store. Preserve unrelated WIP. Stage only owned paths; no broad add/reset/amend/rebase/push. Missing/contradictory runtime behavior = `BLOCKED`, not documentation invention.

## Expected commit scope

One atomic commit: `Document and validate Project Memory v2 contract`. Only owned documentation/examples/validator/package metadata/ignore file after exact diff and green full checks; no amend/push.

## Contract return

```text
STATUS: DONE | BLOCKED
COMMIT: <sha or none>
RATIONALE: <comparison/source/version/tradeoff verdict>
PROTOCOL: <SKILL/AGENTS digest + coordinator/handoff verdict>
PACKAGE: <docs/examples/schema/validator consistency verdict>
TESTS: <all targeted, npm check, audit verdicts>
FILES: <only owned paths>
PUBLIC CLAIMS/UNKNOWN: <bounded truthful summary>
BLOCKERS/CONCERNS: <none or owning ticket>
```
