# Independent verification swarm

Executor words are not evidence. `attempt.reported` cannot be authorizing.

After a Result exists, Coordinator requests verification from a registered actor capable for the task and its risk that differs from both the Result actor and the Attempt owner. Its run must also differ from the executor run when run ids exist. Prefer a different model family when one is eligible; family difference is not itself evidence.

## Capability lanes

- `mechanical` — deterministic commands and comparisons
- `integration` — user journeys and module interaction
- `deep_reasoning` — invariants and architectural contradictions
- `security_critical` — security, concurrency, migrations, no-effect

## VerificationReport

`record verify` writes `verification.recorded` with: verifier actor, result id, criterion, method, expected, actual, command/source, exit code, bounded output reference, commit/worktree context, verification time, limitations, freshness policy, and `passed` / `failed` / `inconclusive`.

The recipe requires explicit `found`, `executed`, `passed`, and `failed` counts; it never invents a successful set. A pass requires `found >= 1`, `executed >= 1`, `passed >= 1`, and `failed === 0`; `skipped` and skip reasons remain explicit. The same checks apply to raw event drafts.

`--as` chooses only the verifier kind. To identify the concrete registered verifier and its run, use a complete `verification.recorded` draft through `record --file <draft.json>`; the event actor and report verifier must match.

## Truth axes

Verification, freshness, and user acceptance are independent axes. Verification passed does not set freshness; freshness is recomputed from live workspace and evidence. Acceptance stays `pending` until `record accept --as user`.
