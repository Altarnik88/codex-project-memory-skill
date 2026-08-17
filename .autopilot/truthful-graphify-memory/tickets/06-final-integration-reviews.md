# 06 — Integrated case evidence, independent/security review and final manifest audit

**Требования:** R19–R21, R38, R42, R45, R46, R53, R57–R65, R72, R75, R83, R85, R94–R104, D12, D23, D26, D28, D29
**Blocked by:** 05
**Волна:** 16
**Status:** pending
**Зона:** read-only entire repository and synthetic fixtures; coordinator alone updates `.autopilot/`; findings return to owning ticket

## Outcome

One finite release candidate receives integrated registered suites, current OS/CI
evidence, an independent functional review, a separate security review and a
row-by-row manifest audit. This ticket does not fix code or create an implementation
commit. Any finding reopens the owning ticket with a changed hypothesis.

## Acceptance

- [ ] Re-read immutable current brief, manifest and actual implementation/package;
  map every live R01–R104/D01–D29 row to current evidence or exact gap.
- [ ] Run suites `core|journal-races|migration|continuity|graphify|package` and full
  registry; every required suite has nonzero found/executed, zero failures, and
  exact found/executed/passed/failed/skipped + skip reasons.
- [ ] Execute `npm run check` and `npm run audit:dev`; review exact diff, Git state,
  package inventory and absence of runtime data/secrets/private paths/raw graph.
- [ ] Windows/macOS/Linux CI evidence is current. Unsupported local junction/
  reparse/crash/process-tree cases remain explicit SKIP until another platform run;
  no historical PASS substitutes.
- [ ] Absent and poisoned-PATH Graphify leave ordinary Project Memory command
  outputs/exits/effects equivalent; verified adapter evidence names v0.9.45 and
  commit, limitations and non-authority.
- [ ] Independent reviewer gets brief + runnable artifact, not manifest/spec, and
  checks goal/continuity/migration/standalone behavior. Separate security reviewer
  checks bounded input, no-effect, races, path/link, secrets, process tree/output.
- [ ] Audit actual delivery against smallest-E2E-first, two failed fixes ⇒ changed
  hypothesis/approach, three non-progress actions ⇒ recorded replan, static-source-
  first/`npm ci --ignore-scripts`, and six-field intermediate-update contracts.
- [ ] Final report contains, in order: (1) architecture; (2) exact files; (3) every-
  row acceptance matrix; (4) evidence/exact test results; (5) found/executed/passed/
  failed/skipped counts and reasons; (6) limitations; (7) unconfirmed claims;
  (8) migration instructions; (9) handoff example; (10) Graphify status/version;
  (11) honest complete|partial|blocked|unknown; then a separate USER_ACCEPTANCE.
- [ ] `complete` only if every mandatory row is current/proven and both reviews are
  clean. Otherwise exact status and gaps; user acceptance remains `pending` until
  explicit user response. Optional polish becomes backlog and work stops.

## Contract return

```text
STATUS: complete | partial | blocked | unknown
MANIFEST: <proved/failed/unknown counts and row IDs>
TESTS: <suite and total found/executed/passed/failed/skipped>
OS EVIDENCE: <Windows/macOS/Linux + exact SKIPs>
REVIEWS: <independent; security>
PACKAGE/GIT: <inventory/diff/freshness>
GRAPHIFY: <standalone verdict + verified version/limitations>
UNCONFIRMED/LIMITATIONS: <exact claims>
USER ACCEPTANCE: pending | accepted | rejected | needs_changes
```
