# 01Z — Bounded JSON authority, v3 truth contract and registered core

**Требования:** R19, R21, R22–R75, R79–R82, R84, R91, R95, R96, R98, R99, D22, D23, D27
**Blocked by:** 02A
**Волна:** 12
**Status:** pending
**Зона:** `.codex/skills/project-memory/scripts/project-memory.mjs` · `.codex/skills/project-memory/scripts/lib/core/` · successor v3 event/projection/inspect schemas and init template · `.codex/skills/project-memory/scripts/test-project-memory.mjs` · registered core/journal-races registry/tests

## Outcome

Minimal successor path runs in a synthetic repository: v3 init → bounded text/bytes
record → hash-chain validate/replay → projection delete/rebuild equivalence. Closed
schemas expose all 17 entities (including first-class NextAction), exact truth
enums/actors, evidence-gated success, four freshness axes and ten-command dispatch
seams. A real case registry replaces
file-level false green before downstream work.

Historical T01/T01U/T01Y stays readable and unchanged; failed T01R–T01X remains
evidence. Reviewed T02A is the only new prerequisite. No v2 bytes/status is silently
reinterpreted and no current user/security acceptance is inherited.

## Authoritative contracts

### D22 input/replay boundary

`appendV3(root,jsonTextOrBytes)` is the only public durable writer. Order:

1. arity/type without property reads;
2. marker authority before any input read;
3. string/copied Uint8Array only; unbranded object/Proxy/accessor rejects without
   property reads;
4. primitive length and UTF-8 cap, then iterative lexical depth/item/token/string/
   duplicate-key/Unicode/safe-integer scan;
5. JSON.parse only after caps; iterative module-owned freeze/brand/JCS;
6. second marker check, store/owned lock, retained in-lock check, stateful validate,
   append/fsync and identity-safe projection install from the one branded snapshot.

Replay uses the same bounded line capture. No unbounded caller clone/stringify.
No-effect snapshots bytes+identities of journal/projection/lock/temp/Git/worktree/
external sentinel; guard deletion makes its fixture red. Claims are limited to
executed module-owned surface; platform-unavailable cases are counted SKIP.

### Truth/schema/CLI

- schemaVersion/projectionVersion 3; inspectVersion/cliContractVersion 2;
- exact execution, verification, acceptance, freshness and ActorKind enums from
  spec; all Project→…→GraphifyReceipt entities and links;
- `NextActionV1` has its own ID/events/schema, owner, expected outcome, verification
  method and source failure/feedback/lesson links; linked views restore its ancestry;
- `succeeded` rejects without fresh authorizing non-Graphify evidence; subagent
  cannot self-accept or independently verify own run; conflicts retain both sides;
- JCS/SHA-256/deterministic IDs/hash sequence detect corrupt/reordered/missing/
  substituted/duplicate events; delete/rebuild canonical-equivalent;
- top-level init/record/inspect/history/handoff/validate/doctor/rebuild/migrate/
  graphify parse and dispatch with exact exits, filters and bounded atomic output;
  downstream handlers remain owner-specific; no hidden network/background/install.

### D23 registered verification

Replace historical 28-file/1-inline/0-case first-fail harness with finite stable
case IDs or true `node:test`. Suites exist: core, journal-races, migration,
continuity, graphify, package. At this ticket core+journal-races are nonempty;
downstream suites may be declared pending but empty suite invocation must fail.
Runner continues isolated cases and always reports found/executed/passed/failed/
skipped plus reasons; duplicate IDs/zero found/zero executed/unreported skip fail.

## Acceptance

- [ ] Positive v3 init→record→validate→rebuild public CLI path passes and produces
  canonical identical projection after deletion.
- [ ] Exact enum/entity/event/runtime/schema/template/reducer/docs-registry parity;
  success-without-evidence, invalid actor and self-verification reject.
- [ ] D22 oversized/deep/wide/token/duplicate-key/invalid-Unicode/unsafe-int and
  object/Proxy/accessor fixtures are bounded, no property reads and zero effects.
- [ ] Append/replay corruption/order/omission/duplicate/JCS/hash and four-axis
  truth/conflict/adverse-retention fixtures are mutation-sensitive.
- [ ] Concurrent writers/readers, lock races and crash phases run in journal-races;
  unsupported platform case is counted SKIP, never PASS.
- [ ] Output errors/caps emit zero partial stdout. Graphify absent/poisoned PATH does
  not change ordinary core outcomes or effects.
- [ ] Safe read-only commands take no mutation lock and write no store/temp/Git/
  worktree/external file, use no network/Graphify, and irrelevant adapter/platform
  security failures cannot obstruct them; mutator guards remain target-scoped.
- [ ] Registry reports nonzero case counts; migration/continuity/graphify/package
  suite placeholders cannot produce green empty runs.
- [ ] Two fresh reviews of one candidate: contract/schema/truth and adversarial
  security/access/no-effect. Findings return to repair; neither equals user acceptance.
- [ ] Exact owned diff, targeted suites, default registry, `npm run check` and
  `npm run audit:dev` reported; one atomic commit, no push.

## Boundaries

No migration engine, continuity renderer, Graphify runner or docs/package content.
Never inspect a real runtime store or execute untrusted binary/lifecycle script.
Inspect official source statically first. If locked dependencies are indispensable,
use only `npm ci --ignore-scripts`; justify any necessary third-party execution with
exact version/hash/source, bounded effects and containment before it runs.
Preserve T02A/T03/T04/AGENTS WIP; no reset/restore/broad stage/amend/rebase/push.
Missing out-of-zone seam is BLOCKED/replan, not local shadow implementation.

## Contract return

```text
STATUS: DONE | FAILED | BLOCKED
COMMIT: <sha|none>
PUBLIC INPUT: <marker/cap/scan/brand/replay verdict>
TRUTH/PARITY: <entities/enums/evidence/actors/conflicts verdict>
NO-EFFECT/RACES: <exact surfaces + OS SKIPs>
TESTS: <per suite found/executed/passed/failed/skipped>
REVIEWS: <contract; security; user acceptance pending>
FILES/BLOCKERS: <exact scope>
```
