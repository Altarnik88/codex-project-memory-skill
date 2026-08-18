# 00Q — Bounded Git-first package gate

**Требования:** R17i, R21, R65, R93–R95, R98, R99, D29–D31
**Blocked by:** 01Y
**Supersedes:** 00P (terminal failed evidence; not a success dependency)
**Волна:** 11
**Status:** in-progress
**Зона:** `scripts/package-inventory.mjs` · `scripts/validate-package.mjs` · `scripts/test-validate-package.mjs` · `package.json` · `package-lock.json` only when mechanically required by package-script metadata

## Outcome

Repository package validation obtains one bounded Git-first path snapshot, proves
exact bidirectional equality with the three classified contract sets, validates only those
paths without recursive enumeration, and independently proves the actual bounded
`npm pack --dry-run --json --ignore-scripts` payload equals the distributable set.
Only a committed, independently reviewed T00Q can unblock fresh T02A review.

## Failed predecessor boundary

T00P exhausted repairs `2/2`; no implementation commit exists and its
implementation/security/user acceptance are false. Preserve its author evidence
(`26 found / 25 passed / 0 failed / 1 Windows symlink EPERM skip`) and both review
blockers: tracked contract-omitted `EXTRA` acceptance and enumeration unbounded
before 2048. T00P bytes are candidate input, never authority.

## Required architecture

- Remove recursive filesystem enumeration completely.
- Invoke the already installed Git CLI only as argv array with `shell:false`, a
  timeout, process/output caps and a minimal credential-free environment. Capture
  bounded NUL output from exactly
  `git ls-files -z --cached --others --exclude-standard`; enforce maximum output
  bytes, path count and UTF-8 bytes per path before allocation/parsing proceeds.
- Reject invalid UTF-8, missing final NUL, unsafe/duplicate/portable-colliding
  names, overflow, timeout, signal and nonzero exit without partial acceptance.
- Require exact bidirectional set equality between Git paths and the union of the
  distributable set, exact repo-only run/provenance set, and
  `repositoryMetadataFiles`. The metadata class is initially exactly
  `['package-lock.json']`, has no glob/prefix form, and is excluded from npm payload.
  Contract-missing Git paths, Git-tracked extras omitted from the
  contract, untracked extras, missing contract paths and duplicate classification
  all fail closed. Repo-only entries are explicit per-path items limited to
  `.autopilot/**` and `docs/research/**`; downstream paths require an explicit
  mechanical registration in the accepting ticket.
- Independently `lstat` the forbidden `.codex/project-memory` runtime root and its
  ancestors even when Git ignores it. For every returned path, validate portable
  components, contained `realpath`, ordinary file type, link count and reparse
  state; traversal, symlink, junction, reparse, hardlink, unsupported and
  out-of-root entries fail before any repo-only exclusion.
- Read only explicitly immutable compatibility fixtures through retained file
  descriptors with byte caps and pre/post identity checks. Mutable Skill/runtime/
  runner sources have no SHA or accepted-content pin.
- Invoke existing npm only as bounded argv-array/`shell:false`
  `npm pack --dry-run --json --ignore-scripts`, with timeout, minimal environment
  and stdout/stderr caps. Parse one bounded JSON result; its exact payload paths
  equal the distributable inventory and contain no repo-only item. No lifecycle
  script, install, network, tarball or background process is authorized.

## Acceptance

- [ ] One explicit inventory owns distributable, exact repo-only run/provenance and
  exact repository-metadata path sets; metadata is exactly `package-lock.json`;
  package metadata is parity-checked without duplicating mutable authority.
- [ ] Reverse and forward set-difference fixtures make missing, extra tracked,
  untracked and duplicate/colliding paths independently red when their guards are
  removed.
- [ ] Git/NUL bytes, number of paths, path length, immutable-file bytes, npm JSON,
  stdout/stderr and subprocess time are all bounded before unbounded work.
- [ ] Ignored runtime root plus real symlink/junction/reparse/hardlink/unsupported
  fixtures reject safely; OS-unavailable creation is a counted SKIP with reason.
- [ ] Actual dry-run pack payload equals distributable only and contains neither
  repo-only nor repository-metadata paths; weakening any equality direction or
  exclusion makes a case fail.
- [ ] Mutable-source pins are absent; every retained immutable hash has a
  mutation-sensitive case.
- [ ] Stable case registry reports found/executed/passed/failed/skipped and reasons,
  continues after failure, and treats zero found, zero executed, all skipped or
  empty expected inventory as failure.
- [ ] Rejection snapshots prove no package/worktree/Git-administration/external
  mutation on each executed platform; no secret, absolute path or rejected content
  is emitted.
- [ ] In an isolated committed T00Q candidate, `npm run check` reaches its test
  command and `npm run audit:dev` is reported separately. Neither accepts T02A.
- [ ] Exact owned diff only; no Skill/runtime/schema/continuity/Graphify paths,
  T00P planning record or unrelated WIP changes; one atomic commit, no push.

## Contract return

```text
CHANGED: <exact package-gate paths>
VERIFIED: <Git-set/pack/case/check-reachability/audit commands actually run>
EVIDENCE: <found/executed/passed/failed/skipped + Git/pack limits and exact set counts>
FAILURES: <including unavailable OS cases and downstream test result>
UNKNOWNS: <platform/process-tree/package-manager limitations>
NEXT: fresh T02A review only after committed independently accepted T00Q
```
