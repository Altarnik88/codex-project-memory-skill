# 00P — Classified package-gate bootstrap

**Требования:** R17i, R21, R65, R93–R95, R98, R99, D29
**Blocked by:** 01Y
**Волна:** 10
**Status:** pending
**Зона:** `scripts/package-inventory.mjs` · `scripts/validate-package.mjs` · `scripts/test-validate-package.mjs` · `package.json` · `package-lock.json` only when mechanically required by the package-script change

## Outcome

`npm run check` no longer rejects committed repository-control and Skill/core paths
as though the entire checkout were the distributable archive. One explicit,
fail-closed inventory model distinguishes distributable files from narrowly allowed
repo-control files, rejects unsafe/runtime/unclassified paths, and reaches the test
command. This gate lands before any fresh T02A acceptance claim.

## Evidence boundary

In isolated `HEAD + T02A`, `npm run check` exited 1 before tests: 21 allowed versus
86 tracked, with all 65 rejected paths already at HEAD (26 `.autopilot`, 38 committed
Skill v2/core, 1 `docs/research`). Mutable-source SHA pins for
`project-memory.mjs`/`test-project-memory.mjs` would fail next. `audit:dev` exited 0
with 0 vulnerabilities and the isolated historical core file-run reported 23/23;
neither accepts T02A or repairs the package gate.

## Acceptance

- [ ] `package-inventory.mjs` is the single explicit contract for distributable
  files and tracked repo-control entries. Repo-control classification is limited to
  contained regular entries under `.autopilot/**` and `docs/research/**`; there is
  no blanket outside-package exclusion.
- [ ] Runtime/private/generated paths, unsafe traversal, symlink/junction/reparse,
  hard-link/unsupported file types and duplicate classification are rejected before
  any repo-only exclusion. An unclassified path fails closed.
- [ ] Every current HEAD path is classified exactly once; T02A/T03/T04 uncommitted
  WIP is not silently registered or accepted by this bootstrap.
- [ ] SHA pins are removed from mutable implementation/runner sources. Pins remain
  only for explicitly named immutable compatibility fixtures and tests prove that
  deleting or weakening each retained pin makes its case fail.
- [ ] Package cases have stable IDs and report exact
  found/executed/passed/failed/skipped counts and reasons. Zero found, zero executed
  or an empty expected inventory is failure; the runner does not stop at first case.
- [ ] In an isolated T00P candidate, package validation passes and `npm run check`
  demonstrably reaches its test command. Test results are reported separately and
  are not successor/T02A acceptance. `npm run audit:dev` is rerun and reported.
- [ ] No Skill/runtime/schema/continuity/Graphify implementation path changes. Exact
  owned diff only, one atomic commit, no amend/push.

## Downstream registration seam

T00P classifies accepted HEAD only. A later ticket that creates a new distributable
path supplies an explicit mechanical inventory delta in its own accepted commit.
Current T03/T04 candidates share that inventory file, so T03 runs before T04; their
present bytes and proposed registrations remain unaccepted. Inventory registration
never upgrades implementation, verification, security or user acceptance.

## Contract return

```text
CHANGED: <exact package-gate paths>
VERIFIED: <targeted cases/check reachability/audit actually run>
EVIDENCE: <found/executed/passed/failed/skipped + exact gate stage>
FAILURES: <including downstream test result>
UNKNOWNS: <unclassified/future registration/platform gaps>
NEXT: fresh T02A review only after committed gate
```
