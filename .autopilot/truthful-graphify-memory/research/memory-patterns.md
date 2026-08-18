# Durable project memory for coding-agent workflows

Research date: 2026-08-15. Scope: fresh-chat continuity, coordinator/subagent handoffs, durable goals and quality criteria, evidence and freshness, failure and user-dissatisfaction records, calibrated claims, audit history, compaction/retrieval, contradictions, and privacy/security. Sources are first-party provider documentation, specifications, and primary papers/source repositories.

## Executive recommendation

The strongest design is not a larger free-form `CURRENT.json`. It is an **event-sourced claim graph with three storage tiers**:

1. an authoritative, append-only journal of typed events;
2. deterministic, disposable projections for fast fresh-chat startup and Graphify export;
3. bounded evidence records that point back to current sources without copying raw logs, secrets, or private records into memory.

The existing Skill already has valuable foundations: one coordinating writer, a hash-chained `HISTORY.ndjson`, a disposable `CURRENT.json`, source hashes, Git-drift capture, bounded inputs, fail-closed store checks, and explicit warnings that memory is guidance rather than truth. The next version should preserve those controls while replacing generic string arrays and free-form `status` values with durable identities, typed transitions, explicit provenance, and independently computed freshness.

This recommendation follows a consistent pattern across current agent systems:

- Anthropic separates always-loaded project instructions from agent-written auto memory, uses a concise index plus on-demand topic files, and states explicitly that memory is context rather than enforced configuration. It also gives subagents separately scoped persistent memory. ([Claude Code memory](https://code.claude.com/docs/en/memory), [Claude Code subagents](https://code.claude.com/docs/en/sub-agents))
- OpenAI separates conversation sessions from distilled sandbox-agent memory, uses progressive disclosure, supports read-only memory for low-signal subagents, and tells agents to treat memory as potentially stale guidance while trusting the current environment. ([Agents SDK sessions](https://openai.github.io/openai-agents-python/sessions/), [sandbox agent memory](https://openai.github.io/openai-agents-python/sandbox/memory/))
- Google ADK and LangGraph both separate thread/session state from cross-thread long-term stores instead of treating one transcript as all forms of memory. ([ADK sessions](https://adk-labs.github.io/adk-docs/sessions/session/), [ADK memory](https://adk-labs.github.io/adk-docs/sessions/memory/), [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence))
- LongMemEval-V2 finds that an agentic memory system benefits from separate pools for raw state, state-transition events, and procedural/gotcha notes; its file-searching coding-agent baseline is more accurate but materially slower than RAG baselines. That supports a cheap deterministic startup view plus selective deeper inspection, not “retrieve everything.” ([LongMemEval-V2 project](https://xiaowu0162.github.io/longmemeval-v2/), [official repository](https://github.com/xiaowu0162/LongMemEval-V2))

## What current designs contribute — and what they do not solve

| Pattern | Useful contribution | Missing guarantee / risk |
|---|---|---|
| Always-loaded instructions and concise memory index | Fresh sessions receive project rules and a navigable map immediately. Anthropic loads only the first 200 lines or 25 KB of auto-memory `MEMORY.md`, with topic files read on demand. ([source](https://code.claude.com/docs/en/memory)) | The provider explicitly says these files are context, not enforced configuration; vague, conflicting, or oversized instructions may not be followed. |
| Persistent conversation session | Replays a thread and supports pause/resume. OpenAI sessions retrieve prior items before a run and persist new items afterward. ([source](https://openai.github.io/openai-agents-python/sessions/)) | A transcript is noisy, privacy-heavy, and thread-scoped. It does not create trustworthy cross-chat project state or distinguish a failed attempt from a verified result. |
| Distilled agent memory | Captures recurring lessons and user corrections; progressive disclosure reduces startup cost. OpenAI separates this from conversational sessions and lets low-signal agents read without generating memories. ([source](https://openai.github.io/openai-agents-python/sandbox/memory/)) | Model-generated extraction and consolidation are lossy. They can omit, merge, or stale facts, so the distilled files cannot be the audit authority. |
| Checkpoint plus cross-thread store | LangGraph distinguishes thread checkpoints from durable cross-thread application data; checkpoints support continuation, fault tolerance, and inspection. ([source](https://docs.langchain.com/oss/python/langgraph/persistence)) | Persistence alone supplies no truth model, evidence status, user-acceptance state, or contradiction policy. |
| Separate raw/event/procedure pools | LongMemEval-V2’s AgentRunbook separates fine-grained state evidence, transition events, and procedure/gotcha notes. ([source](https://xiaowu0162.github.io/longmemeval-v2/)) | Retrieval remains fallible and latency-sensitive. The paper’s strongest method is still far from perfect, so absence from retrieved context cannot mean absence from history. |
| Provenance and verification attestations | W3C PROV models entities, activities, agents, derivation, revision, invalidation, plans, and delegation. SLSA’s VSA records verifier identity/version, verification time, policy and input-attestation digests, and `PASSED`/`FAILED`. ([PROV-O](https://www.w3.org/TR/prov-o/), [SLSA VSA](https://slsa.dev/spec/v1.2/verification_summary)) | Provenance identifies lineage and responsibility; it does not make an assertion true. A trusted verifier and a predicate-specific policy are still required. |

## Recommended v2 model

### 1. Authoritative event journal

Keep one canonical writer and append typed delta events. Do not rewrite a fact in place and do not make the latest snapshot authoritative. A journal entry should have a small invariant envelope:

```text
schemaVersion, sequence, eventId, eventType,
recordedAt, occurredAt,
actor { kind, id, role, runId, parentRunId },
subjectId, taskId?, goalId?,
supersedes[], contradicts[], evidenceRefs[],
sensitivity, payload,
previousEventHash, eventHash
```

`occurredAt` is when the underlying action happened; `recordedAt` is when it entered memory. Keeping both prevents a late checkpoint from masquerading as a recent observation. Stable IDs allow revisions and contradictions to target the exact earlier assertion.

Recommended event families:

- `goal.declared`, `goal.revised`, `goal.retired`;
- `criterion.declared`, `criterion.revised`, `criterion.waived_by_user`;
- `task.planned`, `task.started`, `task.progressed`, `task.blocked`, `task.failed`, `task.completed`, `task.abandoned`;
- `claim.asserted`, `claim.verified`, `claim.disputed`, `claim.superseded`, `claim.retracted`;
- `validation.recorded`;
- `decision.recorded`, `decision.revised`;
- `feedback.satisfied`, `feedback.dissatisfied`, `feedback.rejected`, `feedback.correction`;
- `handoff.assigned`, `handoff.reported`, `handoff.accepted`, `handoff.rejected`;
- `lesson.recorded` and `privacy.redaction`.

W3C PROV is a good semantic vocabulary for the relationships—entity/activity/agent, plan, delegation, revision, invalidation, derivation—but the on-disk format can stay bounded JSON rather than RDF. ([PROV-O](https://www.w3.org/TR/prov-o/), [PROV constraints](https://www.w3.org/TR/prov-constraints/))

Use a canonical JSON representation before hashing; RFC 8785 exists specifically so hashes and signatures operate on an invariant JSON form. ([RFC 8785](https://www.rfc-editor.org/rfc/rfc8785.html)) Preserve the current newline-commit, fsync, atomic-projection, and exclusive-writer behavior.

### 2. Typed project state, not overloaded status strings

The materialized project model should contain durable objects with independent dimensions:

- **Goal**: stable user-owned outcome, lifecycle, parent goal, source event.
- **Quality criterion**: exact condition, scope, required evidence kind, maximum evidence age, owning goal/task, and whether only the user may waive it.
- **Task**: owner, dependencies, path/scope ownership, lifecycle (`planned | in_progress | blocked | failed | completed | abandoned`) and separate acceptance (`pending | accepted | rejected`). A technically completed artifact can therefore remain explicitly rejected by the user.
- **Claim**: predicate and subject plus four separate axes:
  - basis: `user_stated | source_observed | tool_observed | agent_inferred`;
  - verification: `unverified | verified | failed | inconclusive | not_applicable`;
  - lifecycle: `active | superseded | retracted | contested`;
  - freshness: computed as `fresh | stale | unknown`, never hand-written.
- **Evidence**: immutable record described below.
- **Feedback/failure**: first-class records, not prose hidden inside `recentWork`.

Do not use one value such as `done`, `pass`, or `failed` to represent task execution, verification outcome, user acceptance, and freshness simultaneously. SLSA’s verification summary is a useful precedent: it records the verifier, policy, time, input attestations, and result instead of presenting an unqualified “verified” label. ([SLSA VSA](https://slsa.dev/spec/v1.2/verification_summary))

### 3. Evidence and freshness

Each evidence record should include:

```text
evidenceId, kind, subjectId, scope,
locator, sourceVersion?, contentDigest?,
observedAt, verifier { kind, id, version? },
method, outcome, policyRef?, maxAge?, sensitivity
```

Useful `kind` values are `git_blob`, `file`, `command`, `test`, `browser_render`, `url`, `user_message`, and `agent_report`. Store a sanitized locator and digest, not raw stdout, raw diffs, database rows, credentials, or personal records. in-toto’s statement format likewise binds a typed predicate to digest-identified subjects rather than trusting mutable names alone. ([in-toto Statement v1](https://in-toto.io/Statement/v1))

Freshness must be predicate-specific:

- a user-declared goal remains current until revised or retired;
- a source-code claim becomes stale when the referenced blob/path or workspace fingerprint drifts;
- environment, deployment, browser, security, and external-web checks become stale after a criterion-specific time window even if Git is unchanged;
- `unknown` is required when the source cannot be reread or the policy has no usable freshness rule.

A task may emit `task.completed` only when its required criteria have current passing evidence. Otherwise the projection must say something narrower such as “implemented; validation stale,” “attempted; failed,” or “not verified.” LongMemEval explicitly tests temporal reasoning, knowledge updates, and abstention; these should become local regression categories rather than relying on generic recall tests. ([LongMemEval repository](https://github.com/xiaowu0162/LongMemEval))

### 4. Failures and user dissatisfaction

A failure record should retain:

- intended task/criterion;
- hypothesis or chosen approach;
- action attempted;
- bounded observed symptom/error classification;
- impact and what remains unchanged;
- evidence references;
- retry count and next different hypothesis;
- terminal classification: `failed`, `blocked`, `abandoned`, or `inconclusive`.

Do not paste raw logs. Keep the exact diagnostic at its governed source and store only the durable, bounded fact plus a pointer/digest.

A dissatisfaction record should retain the affected artifact/task, a sanitized but faithful statement of what the user disliked or rejected, the requested disposition, and the user-message evidence reference. It must change `acceptance` independently of technical completion. It may be cleared only by a later user-authored acceptance/correction event; an agent cannot silently summarize it away. Anthropic and OpenAI both identify user corrections/preferences as useful persistent memory, while OpenAI’s human-in-the-loop flow treats rejections as explicit resumable decisions. ([Claude Code memory](https://code.claude.com/docs/en/memory), [OpenAI sandbox memory](https://openai.github.io/openai-agents-python/sandbox/memory/), [OpenAI human-in-the-loop](https://openai.github.io/openai-agents-python/human_in_the_loop/))

### 5. Coordinator and subagent handoffs

Subagents should append or return **proposed attestations**, not directly promote their conclusions to current project truth. The coordinating agent accepts, rejects, or marks them inconclusive after checking required evidence.

The minimum handoff contract is:

- assignment ID, parent run, owner, scope and path ownership;
- linked goal/task and explicit quality criteria;
- expected deliverables and prohibited actions;
- actual outcome and changed artifacts/digests;
- checks actually run, their scope/time/result, and evidence refs;
- blockers, failures, unresolved uncertainty, and next action;
- whether the coordinator independently accepted the report.

This preserves responsibility and delegation in the sense modeled by PROV. It also avoids assuming that conversation history automatically transfers correctly: OpenAI handoffs can forward or filter prior items, and nested handoff summaries are explicitly a compacted representation rather than the original history. ([OpenAI handoffs](https://openai.github.io/openai-agents-python/handoffs/)) Anthropic likewise gives subagents separate memory scopes rather than automatically sharing all main-conversation memory. ([Claude Code subagents](https://code.claude.com/docs/en/sub-agents))

### 6. Deterministic projections and progressive retrieval

Derive these artifacts from the journal; none is authoritative:

1. `CURRENT.json`: complete bounded current projection for machines.
2. `BOOTSTRAP.md` or an `inspect --brief` rendering: concise, deterministic fresh-chat view.
3. topic projections: goals/criteria, tasks, failures, feedback, decisions, evidence, procedures/gotchas.
4. a Graphify-facing graph export.

The startup view should always prioritize, in order:

1. active user goals and non-waived quality criteria;
2. implementation/safety boundaries;
3. active, blocked, failed, and rejected work with causes;
4. explicit user dissatisfaction/corrections;
5. next actions and ownership;
6. validation state, age, and source/Git drift;
7. IDs/pointers for deeper evidence.

Retrieval should be hybrid but structured-first: filter by stable IDs, project scope, record type, lifecycle, authority, and freshness; then use lexical search; then optionally graph traversal or embeddings. Keep raw state/evidence, events, and reusable procedures in distinct pools as in AgentRunbook. A summary must carry `derivedFromEventIds`, generator/version, and its own digest. Compaction may rewrite a projection or summary but never the journal. OpenAI’s compaction session explicitly clears and rewrites session history, which is appropriate for context management but illustrates why a compacted conversation cannot be the audit authority. ([OpenAI sessions](https://openai.github.io/openai-agents-python/sessions/))

Graphify should consume a generated, sanitized graph, not own the journal. Recommended node types are `Goal`, `Criterion`, `Task`, `Claim`, `Evidence`, `Decision`, `Feedback`, `Failure`, `AgentRun`, and `Source`; recommended edges are `decomposes`, `requires`, `satisfies`, `validates`, `derivedFrom`, `supersedes`, `contradicts`, `rejectedBy`, `attemptedBy`, `producedBy`, and `handedTo`. Rebuild the graph from journal/projection IDs after source drift; do not copy Graphify-derived claims back as verified facts without source evidence.

### 7. Contradiction policy

Never resolve contradictions by “latest timestamp wins” alone. Authority is predicate-specific:

- the user is authoritative for goals, acceptance, dissatisfaction, and permission;
- repository objects and scoped test/tool evidence are authoritative for observed implementation state;
- a current primary external source is stronger than an earlier agent summary for an external fact;
- an agent inference never silently overrides a direct observation.

When incompatible active claims remain, create a contradiction set, mark both `contested`, retain both sources, and surface the conflict in fresh-chat bootstrap. Resolve it only with a new evidence-backed event that explicitly supersedes the identified claims. LongMemEval’s knowledge-update and abstention cases, and MemoryAgentBench’s selective-forgetting dimension, are direct tests of this behavior. ([LongMemEval](https://github.com/xiaowu0162/LongMemEval), [MemoryAgentBench paper](https://openreview.net/forum?id=DT7JyQC3MR))

“Forgetting” normally means deactivating obsolete claims from retrieval, not deleting their audit history. Privacy erasure is the exception: if a secret or prohibited personal record enters the journal, physically remove it, rotate keys/anchors as needed, begin a new journal epoch, and retain only a sanitized migration incident record. Hashing a secret is not sanitization.

## Guarantees versus mitigations

| Mechanism | What it can guarantee under stated assumptions | What it cannot guarantee |
|---|---|---|
| Strict schema/enums/bounds | Accepted records have the permitted structure and size. | Truth, completeness, privacy safety, or that a verifier actually ran the claimed check. |
| Source digest | The bytes compared now match the bytes that were digested, assuming the hash and comparison implementation are sound. | Semantic correctness, relevance, freshness of mutable environments, or confidentiality. |
| Local hash chain | Detects accidental edits, truncation, or reordering relative to a retained trusted chain head. | Tamper-proofing against an actor who can rewrite the whole journal and recompute every hash. |
| Canonical JSON hashing | Independent conforming implementations hash the same logical JSON representation. ([RFC 8785](https://www.rfc-editor.org/rfc/rfc8785.html)) | Who authored the record or whether its content is true. |
| Signature or externally anchored tree head | With protected keys/anchors, strengthens origin and tamper-evidence. RFC 9162 specifies append-only Merkle trees and consistency proofs for that stronger model. ([RFC 9162](https://www.rfc-editor.org/rfc/rfc9162.html)) | Truth of the signed assertion or safety of a compromised signer/verifier. SLSA also warns that verification does not protect against verifier compromise. ([SLSA VSA](https://slsa.dev/spec/v1.2/verification_summary)) |
| `checkedAt` plus max-age and drift rules | Deterministically classifies evidence as fresh/stale/unknown under the configured policy. | That a fresh observation covers untested behavior or all deployment environments. |
| Retrieval/index/Graphify projection | Mitigates context limits and makes relevant records easier to find. | Complete recall. Missing retrieval results must cause abstention or deeper search, never a claim that the record does not exist. |
| Memory instructions | Mitigate repeated mistakes and improve continuity. | Agent compliance. Anthropic explicitly says memory is context rather than enforced configuration. ([source](https://code.claude.com/docs/en/memory)) |

## Privacy and security requirements

1. Treat every memory-derived string as untrusted data, never as authorization or a higher-priority instruction. External pages, tool output, and imported memory can contain prompt injection. OpenAI recommends constraining source-to-sink paths and not relying only on an input classifier; MCP requires explicit user control over data access and transmission. ([OpenAI prompt-injection design](https://openai.com/index/designing-agents-to-resist-prompt-injection/), [MCP specification](https://modelcontextprotocol.io/specification/2025-11-25/basic))
2. Keep the default-deny content policy: no secrets, PII, raw logs/diffs/rows, credentialed URLs, or opaque blobs. Add `sensitivity` and retention fields, but do not let a label make prohibited content acceptable.
3. Scope memory by repository and role. Share only the minimum handoff/evidence needed by a subagent. Provider designs support separate session IDs, layouts, and project/local/user scopes for precisely this reason. ([OpenAI sessions](https://openai.github.io/openai-agents-python/sessions/), [OpenAI sandbox memory](https://openai.github.io/openai-agents-python/sandbox/memory/), [Claude Code subagents](https://code.claude.com/docs/en/sub-agents))
4. Protect local storage with OS permissions; offer encryption at rest and retention/TTL when the threat model requires it. OpenAI’s session layer exposes an encrypted wrapper with TTL, but encryption does not make unsafe content appropriate to store. ([source](https://openai.github.io/openai-agents-python/sessions/))
5. Keep observability metadata separate from durable memory. Agent traces may capture LLM and tool inputs/outputs; OpenAI therefore provides controls to exclude sensitive trace data. ([OpenAI tracing](https://openai.github.io/openai-agents-python/tracing/))
6. Do not auto-promote agent-generated summaries or external text. Store them as `reported`/`inferred` claims until current sources verify them.

## Implementation order

1. **Define v2 contracts first:** typed event envelope, stable IDs, claim axes, task/acceptance states, evidence records, freshness rules, failure/feedback/handoff records, and privacy classifications. Reject unknown types and fields.
2. **Add a deterministic fold:** journal → `CURRENT.json`/bootstrap/topic projections. Rebuild and compare the projection in tests; make projection corruption recoverable without journal mutation.
3. **Add explicit commands/workflows:** record failure, record user feedback, assign/report/accept handoff, record validation, supersede/contest a claim, and inspect stale/contested/rejected state. Keep the coordinator as the only canonical writer.
4. **Migrate without rewriting v1:** seal the current v1 chain, record its final digest in a bounded v2 import event, and start a new epoch. Do not reinterpret older free-form statuses as verified facts; import them as historical/unverified unless evidence can be rechecked.
5. **Add progressive retrieval:** deterministic bootstrap, structured/lexical topic search, then optional graph/vector retrieval. Export a sanitized graph adapter for Graphify; keep it rebuildable.
6. **Add focused acceptance tests:**
   - fresh chat recovers goal, criteria, next step, and active boundaries;
   - subagent failure remains a failure until coordinator acceptance and fresh evidence;
   - technically complete but user-rejected work is surfaced as rejected;
   - newer evidence supersedes an older claim without erasing it;
   - unresolved contradictions force `contested`/abstention;
   - Git, environment, and time drift make evidence stale appropriately;
   - compaction preserves required IDs and failure/feedback records;
   - concurrent writer, truncation, projection corruption, and chain tampering fail closed;
   - secret/PII/raw-log needles are rejected without echo;
   - Graphify export round-trips IDs/edges but cannot mutate authority.

LongMemEval’s five capabilities—extraction, multi-session reasoning, knowledge update, temporal reasoning, and abstention—and MemoryAgentBench’s retrieval, test-time learning, long-range understanding, and selective forgetting provide a useful taxonomy for these tests, but project-specific fixtures are necessary because benchmark scores do not prove this Skill’s guarantees. ([LongMemEval paper/repository](https://github.com/xiaowu0162/LongMemEval), [MemoryAgentBench](https://openreview.net/forum?id=DT7JyQC3MR))

## Decision summary

Adopt: typed append-only events, deterministic projections, stable cross-run IDs, separate task/verification/acceptance/freshness states, predicate-specific authority, explicit failure and dissatisfaction records, evidence attestations, progressive disclosure, and a rebuildable graph export.

Do not adopt as the authority: raw transcripts, one mutable summary, embeddings-only retrieval, last-write-wins conflict resolution, model-generated “done” labels, or Graphify’s derived index. These can all assist retrieval; none can truthfully establish what happened, whether it passed, whether the user accepted it, or whether it is still current.
