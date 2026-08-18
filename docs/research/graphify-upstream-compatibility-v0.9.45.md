# Graphify v0.9.45 upstream compatibility for Project Memory

Research date: 2026-08-17
Upstream: Graphify-Labs/graphify
Pinned release: v0.9.45
Pinned commit: 0738af373af9cf5c95f862cc5f3327fd96b4ea23
Distribution: graphifyy 0.9.45
License: Apache-2.0, with the pre-relicensing MIT text retained

## Scope and evidence boundary

The repository's local requirement names https://github.com/Graphify-Labs/graphify, so that repository was resolved before any source download. The current non-draft, non-prerelease GitHub release and the official PyPI registry both identify 0.9.45; the tag and the upstream v8 HEAD resolve to commit 0738af373af9cf5c95f862cc5f3327fd96b4ea23 ([release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.45), [PyPI](https://pypi.org/project/graphifyy/0.9.45/), [package metadata](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/pyproject.toml#L5-L13)).

The source was inspected from a shallow, single-tag, no-checkout clone in an OS temporary directory. No Graphify binary or Python module was executed, no package was installed, no lifecycle script ran, and no release asset was downloaded. Conclusions below are source and documentation analysis, not a runtime certification.

The pinned package declares Apache-2.0 and includes LICENSE, LICENSE-MIT, and NOTICE. NOTICE says pre-relicensing contributions remain available under MIT ([package metadata](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/pyproject.toml#L5-L13), [NOTICE](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/NOTICE#L1-L8)).

This note uses two evidence labels:

- **Verified fact** means the statement is directly supported by the pinned upstream source, upstream tests, official registry/release data, or a first-party issue.
- **Inference / recommendation** means the statement is a Project Memory design conclusion derived from those facts.

## Executive conclusion

**Verified fact:** Graphify 0.9.45 exposes a public CLI and a documented NetworkX node-link JSON artifact, but it does not expose a versioned graph JSON Schema or stamp graph.json with the Graphify generator version. Its query-family commands produce human-oriented text and write operational state even when query logging is disabled.

**Inference / recommendation:** Project Memory can truthfully support optional Graphify interoperability, but should not claim schema compatibility, graph freshness, shared memory semantics, or read-only upstream queries. The safe boundary is:

1. observe a bounded, repository-contained graph without importing Graphify internals;
2. record a small provenance receipt, never graph payloads;
3. run only an exact allowlist of Graphify read/query commands through a no-shell subprocess;
4. isolate unavoidable query-stamp writes or disclose them as mutations;
5. never install, update, extract, watch, hook, merge, or refresh Graphify implicitly.

## Verified upstream facts

### Release identity and drift

- GitHub published v0.9.45 on 2026-08-16 as a normal release, and PyPI reports graphifyy 0.9.45. The source package also declares version 0.9.45 ([release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.45), [PyPI](https://pypi.org/project/graphifyy/0.9.45/), [pyproject.toml](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/pyproject.toml#L5-L13)).
- The same pinned CHANGELOG still labels 0.9.45 “unreleased,” despite the published release. It records 0.9.45 fixes for per-platform version stamps, incremental-root validation, Go case-sensitive IDs, and id-less hyperedges ([CHANGELOG](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/CHANGELOG.md#L1-L12)).
- The preceding 0.9.44 release added a committed .graphifyrc setting for hook visualization limits, changed tracked-file ignore behavior, and fixed CWD-sensitive affected queries ([CHANGELOG](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/CHANGELOG.md#L12-L23)).
- The 0.9.42 release fixed target-repository built_at_commit stamping and several Windows path/atomic-write behaviors ([CHANGELOG](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/CHANGELOG.md#L34-L45)).

**Inference / recommendation:** Compatibility must be version-qualified and regression-tested. Selecting “the highest tag” is insufficient; use the official release and registry, because repository metadata can drift within a fast release cadence.

### Distribution, command, and version detection

- The official distribution name is graphifyy, while the console command is graphify. Python 3.10 or newer is required, and the console entry point is graphify.__main__:main ([README](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/README.md#L130-L170), [pyproject.toml](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/pyproject.toml#L93-L95)).
- graphify --version prints “graphify VERSION,” using installed graphifyy distribution metadata ([CLI source](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L14-L25), [version dispatch](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L489-L503)).
- Before version dispatch, the CLI checks all known installed skill destinations and may emit stale-skill warnings on stderr. The warnings distinguish a newer skill from an older package to avoid recommending a downgrade ([version checks](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L163-L206), [dispatch order](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L482-L503)).
- The documented .graphify_python file is an interpreter-path sidecar. The README warns that an environment mismatch can make it select a Python that cannot import Graphify ([README](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/README.md#L196-L204)).

**Inference / recommendation:** Detect the installed version from exact stdout of graphify --version. Treat stderr as bounded diagnostics, not version data. Do not persist .graphify_python or infer the version from it; if a future Windows resolver uses it as a fallback, validate the absolute executable path and still require the module's own --version result.

### CLI and argv behavior

- The CLI is manually dispatched from sys.argv rather than exposing one uniform argparse contract. Help documents query, path, explain, update, extract, install, hooks, work-memory commands, global graph commands, and many mutating commands ([help surface](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L505-L640)).
- graphify query requires the question as the first argument after query. It recognizes --dfs, repeatable --context, --budget, and --graph. Unknown or incomplete trailing options fall through the parser and are silently ignored; --budget accepts any integer without a minimum or maximum ([query parser](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L943-L984)).
- The query graph path is resolved from the Graphify process CWD, then checked only for existence, a .json suffix, and the upstream size cap. This query path does not call Graphify's stricter validate_graph_path containment helper ([query path](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L985-L1039), [separate containment helper](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/security.py#L317-L354)).
- query output is human-readable text. Its --budget is converted to an approximate three-characters-per-token character budget; there is no query --json machine protocol ([renderer](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/serve.py#L973-L1106), [query help](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L555-L559)).
- A token that names an existing path, or resembles a path such as “.”, is reinterpreted as graphify extract PATH. An unknown non-path command exits 1 ([path fallback](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L4222-L4232)).
- Invalid query usage, a missing graph, a non-JSON suffix, load failure, and most other CLI errors exit 1. Some other command parsers use exit 2, so the project does not publish one stable cross-command exit-code taxonomy ([query errors](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L943-L1039), [extract parser examples](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L2820-L2891)).
- A downstream closed pipe is deliberately treated as success. BrokenPipeError and Windows EINVAL/EPIPE paths exit 0; the first-party regression test requires graphify --help and graphify --version to exit 0 when a reader closes early ([entry-point handling](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L447-L479), [test](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_cli_broken_pipe.py#L1-L44), [issue 1807](https://github.com/Graphify-Labs/graphify/issues/1807)).

**Inference / recommendation:** Project Memory must parse and allowlist its own exact downstream grammar before spawning Graphify. Never pass an arbitrary post-delimiter first token: “.” can become extraction. Invoke the program with an argv array and shell disabled. Set the child CWD to the verified repository root, inject the adapter-controlled --graph last or reject any downstream --graph entirely, and cap both --budget and captured stdout/stderr independently of upstream.

### Configuration discovery

- GRAPHIFY_OUT defaults to graphify-out, can be relative or absolute, and is read once at module import. The default graph is GRAPHIFY_OUT/graph.json ([paths module](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py#L1-L26), [default path](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py#L290-L311)).
- .graphifyignore uses gitignore-like syntax. Graphify also reads directory-scoped .gitignore files; --no-gitignore disables Git ignore sources but still honors .graphifyignore ([README](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/README.md#L404-L421)).
- graphify hook install reads a repository .graphifyrc, currently for viz_node_limit. The 0.9.44 release added this committed configuration surface ([hooks source](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/hooks.py#L386-L416), [CHANGELOG](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/CHANGELOG.md#L12-L17), [issue 2760](https://github.com/Graphify-Labs/graphify/issues/2760)).
- A custom output-directory bug was fixed by centralizing GRAPHIFY_OUT after first-party issue 1423 showed several consumers still hardcoded graphify-out ([paths rationale](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py#L1-L14), [issue 1423](https://github.com/Graphify-Labs/graphify/issues/1423), [tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_security.py#L175-L195)).

**Inference / recommendation:** Project Memory should not inherit an absolute GRAPHIFY_OUT into durable memory. Its default observation should remain a repository-relative graphify-out/graph.json, and an explicit --graph should be normalized through realpath containment. A symlink or configured output that escapes the repository should be rejected for receipt storage unless a separate user-authorized external-path mode is designed.

### Graph format and freshness

- The documented format is NetworkX node-link JSON. Documented nodes include id, label, file_type, and source_file; documented edges include source, target, relation, confidence, confidence_score, and source_file. Hyperedges are graph metadata ([format documentation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/docs/how-it-works.md#L83-L101)).
- The clustered writer emits links, sorted nodes/links, a top-level hyperedges array, may also retain nested graph.hyperedges, and adds built_at_commit when Git provenance is available. It does not add a schema_version or graphify_version field ([exporter](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/export.py#L306-L377)).
- Raw --no-cluster output may use edges instead of links. The common loader normalizes edges to links before NetworkX parsing ([loader](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py#L410-L436)).
- graphify query applies the same edges-to-links compatibility shim, then loads the whole JSON document into memory ([query loader](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L985-L1039)).
- The upstream default graph-file cap is 512 MiB and can be raised at runtime by GRAPHIFY_MAX_GRAPH_BYTES ([security cap](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/security.py#L29-L66), [enforcement](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/security.py#L357-L383), [tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_security.py#L230-L323)).
- The first-party query test verifies refusal before parsing when the cap is exceeded ([query test](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_query_cli.py#L109-L125)).

**Inference / recommendation:** built_at_commit equality proves only commit alignment. It does not prove a clean working tree, complete corpus, current semantics, successful extraction, or generator version. Project Memory should probe only a bounded top-level shape and raw-byte hash; it should accept both links and edges, ignore unknown fields, and never deserialize the graph into its own domain model.

### Query mutations and privacy

- query, path, and explain all call querylog.log_query and then _touch_query_stamp. The stamp is graph-parent/cache/last_query_stamp and is written atomically; failures are swallowed ([stamp implementation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L528-L547), [query call](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L1040-L1062), [path call](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L1433-L1439), [explain call](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py#L1567-L1573)).
- Query logging is off by default in 0.9.45. GRAPHIFY_QUERY_LOG or GRAPHIFY_QUERY_LOG_ENABLE opts in; GRAPHIFY_QUERY_LOG_DISABLE wins. When enabled, the append-only JSONL contains question and corpus path, and can contain the full response when separately enabled ([querylog source](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/querylog.py#L15-L35), [record shape](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/querylog.py#L43-L80), [tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_querylog.py#L182-L223)).
- First-party issue 1797 documents why a default-on plaintext query log outside repository retention was unsafe; the resolved behavior is now opt-in ([issue 1797](https://github.com/Graphify-Labs/graphify/issues/1797)).

**Inference / recommendation:** Setting GRAPHIFY_QUERY_LOG_DISABLE=1 is defense in depth but does not make query read-only because the stamp remains. For a no-effect Project Memory query, copy the already size-checked graph into a verified OS temporary directory and query that copy so the stamp lands only in temporary storage; then delete that exact temporary directory. If querying the repository graph directly is retained, document and test the stamp mutation instead of calling the operation read-only.

### Writes, locking, and platforms

- Graph JSON/text writers use a same-directory temporary file and os.replace. The source explicitly says there is no fsync/power-loss guarantee. On Windows, PermissionError falls back to copy2 followed by unlink, which is not an atomic replace ([atomic writer](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py#L29-L88)).
- Rebuild serialization uses an advisory fcntl.flock and a PID-bearing .rebuild.lock on POSIX. On platforms without fcntl, explicitly including Windows, it yields success without taking a lock ([rebuild lock](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/watch.py#L158-L215)).
- The first-party lock tests are skipped on win32 and verify only POSIX acquisition, PID replacement, cleanup, and nonblocking exclusion ([tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_watch.py#L182-L218), [nonblocking test](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_watch.py#L1013-L1025)).
- First-party issue 858 documents the prior stale-lock and accumulating-PID failure that motivated the POSIX lock lifecycle ([issue 858](https://github.com/Graphify-Labs/graphify/issues/858)).
- Graphify supports many assistant-specific installation targets. Codex installs a skill under .codex/skills/graphify, while other targets use their own project/global locations; the platform table also includes Windows-specific destinations ([platform configuration](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/install.py#L322-L463), [destination resolution](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/install.py#L58-L111)).
- Graphify installation can write skills and always-on project guidance. The README says a project Codex install writes repository files, while hooks and per-platform installers can modify Git hooks and guidance files ([README](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/README.md#L173-L204), [CLI help](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py#L627-L640)).
- v0.9.45 fixed truthful per-platform .graphify_version stamping after first-party issue 2694 showed one platform install could previously mark untouched platforms current ([release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.45), [issue 2694](https://github.com/Graphify-Labs/graphify/issues/2694)).

**Inference / recommendation:** Project Memory must not invoke Graphify mutation commands automatically. On Windows especially, a future authorized refresh must be externally serialized and followed by a new size/hash/Git observation; Graphify's rebuild lock cannot be treated as cross-platform mutual exclusion.

## Current Project Memory surface observed

This section describes the repository working tree as observed on 2026-08-17. It contains pre-existing in-progress v2 work and is not an accepted release claim.

### Implemented or modeled

- The public v2 CLI recognizes graphify observe and graphify query, with Project Memory-owned --graph, a 1,000–30,000 ms timeout, one required -- delimiter for query passthrough, duplicate-flag rejection, and generic downstream error containment ([CLI parser](../../.codex/skills/project-memory/scripts/lib/core/cli.mjs#L97-L147), [dispatch](../../.codex/skills/project-memory/scripts/lib/core/cli.mjs#L350-L366)).
- GraphifyReceiptV1 models not_present, observed_unverified, commit_aligned_only, and stale_known. An observed graph requires byteSize and rawSha256; commit_aligned_only additionally requires exact builtAtCommit/repositoryHead equality. The receipt cap is 64 MiB ([schema](../../.codex/skills/project-memory/references/v2-contract.schema.json#L136-L170), [semantic check](../../.codex/skills/project-memory/scripts/lib/core/domain-v2.mjs#L584-L616)).
- The inspect schema can carry bounded Graphify receipts, and graphify_receipt is a recognized evidence kind.

### Confirmed gaps

1. **No adapter exists yet.** The production handler prints “Graphify support is not available in this build” and returns 4 ([handler](../../.codex/skills/project-memory/scripts/lib/graphify/index.mjs#L1-L4)).
2. **Core accepts an opaque, non-empty post-delimiter argv list.** The future handler must still reject all commands except an exact query-family allowlist. Without that second gate, upstream path fallback can turn “.” into extraction.
3. **The 64 MiB receipt schema cannot truthfully represent a present-but-refused graph larger than the cap.** Observed states require byteSize/rawSha256, while byteSize cannot exceed 64 MiB. The implementation must either return exit 4 without a receipt for oversize files or add an explicit refused/oversized receipt state before claiming graceful degradation.
4. **No Graphify suite implementation directory exists yet.** The suite name is registered, but .codex/skills/project-memory/scripts/tests/graphify is absent.
5. **No .graphifyignore exists in this repository.** A later documentation/package change should exclude .codex/project-memory/ explicitly so --no-gitignore cannot ingest the private runtime store.
6. **The Project Memory Skill documentation does not yet describe Graphify discovery, receipt semantics, query mutation, supported versions, Windows locking limits, or the no-install/no-refresh boundary.**
7. **Current receipt version text is unconstrained beyond bounded text.** The adapter must define exact parsing for “graphify 0.9.45,” unknown, warning-contaminated stderr, and future version forms.
8. **Current core timeout bounds do not by themselves cap process output, terminate descendants, sanitize the child environment, or isolate the query stamp.** Those remain adapter responsibilities.

## Compatibility decisions and recommendations

The following are design recommendations, not upstream facts.

### P0: required before claiming compatibility

1. **Pin the tested baseline.** State “tested against Graphify 0.9.45, commit 0738af3” and degrade unknown versions to observed/unverified. Do not reject a newer version merely for being newer; avoid parsing undocumented fields more deeply on it.
2. **Use a strict subprocess allowlist.** Permit only query, path, and explain if all three are required. Validate exact arity and allowed flags per subcommand. Reject update, extract, watch, install, uninstall, hook, add, clone, merge-driver, merge-graphs, save-result, reflect, global, a path token, and every unknown token before spawn.
3. **Never use a shell.** Spawn an exact executable plus argv array, set CWD to the verified repository top-level, and use a minimal environment. Set GRAPHIFY_QUERY_LOG_DISABLE=1 and remove provider/API variables that query does not need.
4. **Own the graph path.** Default to repository-relative graphify-out/graph.json. Resolve the real path, reject traversal/symlink escape and non-regular files, require .json, stat before read/spawn, and never accept an absolute GRAPHIFY_OUT as an implicit durable source.
5. **Retain the tighter 64 MiB cap.** Do not inherit GRAPHIFY_MAX_GRAPH_BYTES. Preflight the exact file before hashing or spawning. Decide and test the oversize receipt behavior explicitly.
6. **Bound every subprocess dimension.** Keep the existing 1–30 second timeout, cap argv token count and byte length, cap stdout and stderr bytes while streaming, kill the process tree on timeout/cap, and map missing executable, nonzero exit, signal, timeout, cap, and invalid UTF-8 to Project Memory exit 4 with bounded generic diagnostics.
7. **Isolate the query stamp.** Prefer a verified temporary copy of the bounded graph for query-family commands. If repository-direct query is chosen, classify it as a Graphify-output mutation and expose that limitation.
8. **Parse no query protocol.** Return bounded orientation text only to the current caller and never checkpoint it. Persist only the Project Memory receipt. Any durable claim must cite and reverify current source files.
9. **Treat built_at_commit honestly.** Exact equal-width Git object equality plus current HEAD supports commit_aligned_only, never “fresh.” Dirty-worktree, corpus, semantic extraction, and generator version remain separate limitations.
10. **Never refresh implicitly.** observe, inspect, validate, doctor, history, record, and checkpoint must not invoke Graphify update/extract/install/hooks or modify graphify-out.

### P0: minimum test matrix

- Graphify absent, executable missing, --version warning on stderr, malformed version stdout, nonzero version command, and unknown newer version.
- Graph absent, empty, directory, symlink escape, malformed JSON, raw edges, clustered links, missing/extra metadata, optional built_at_commit, SHA-1 and SHA-256 Git object widths, and exact/non-exact HEAD alignment.
- Exact 64 MiB boundary and one byte over; file replaced between stat/hash/spawn; stdout/stderr over cap; timeout and descendant cleanup.
- Every forbidden upstream command and path-looking first token, including “.” and “../x”; duplicate/overriding --graph; unsupported flags; huge/negative --budget.
- Query log disabled but stamp behavior isolated in temporary storage; repository tree unchanged before/after a successful query.
- Windows and POSIX path separators, executable resolution, process termination, and no assumption that Graphify's rebuild lock exists on Windows.

### P1: documentation and packaging

- Add .codex/project-memory/ to .graphifyignore and explain that this remains necessary with --no-gitignore.
- Document Graphify as optional interoperability, not a bundled dependency, endorsement, shared journal, schema certification, or freshness proof.
- Document that graphify-out may be user-tracked; Project Memory must not add, remove, ignore, commit, merge, or clean Graphify artifacts.
- Document the v0.9.45 Apache-2.0/MIT notice and keep the adapter implementation independent. Calling an installed CLI and reading its output does not require copying upstream source.
- Keep a pinned compatibility fixture made from minimal hand-authored NetworkX node-link shapes rather than copied proprietary or generated project graphs.

## Compatibility claim that would be accurate

> Project Memory optionally interoperates with an independently installed Graphify CLI. It was source-reviewed against Graphify 0.9.45. Project Memory can observe a bounded repository-local graph and run a bounded allowlisted orientation query without treating Graphify output as project truth. Graphify absence, unknown versions, stale/malformed/oversized graphs, and query failures remain explicit unverified states. Project Memory does not install, refresh, hook, merge, or certify Graphify, and commit alignment is not freshness.

## Claims to avoid

- “Project Memory supports the Graphify schema.” No versioned graph schema was found.
- “The graph is fresh” based on existence, mtime, hash stability, or built_at_commit equality.
- “Graphify query is read-only.” It writes last_query_stamp and can also write an opt-in query log.
- “Graphify locking protects concurrent updates on Windows.” The rebuild lock is a no-op there.
- “Any Graphify subcommand is safe behind a timeout.” A path-like command can invoke extraction, and install/hook/update commands mutate broader state.
- “Graphify proved the implementation.” Graph topology is orientation evidence, not runtime, test, browser, deployment, or user-acceptance evidence.

## Primary source index

- [Pinned source tree](https://github.com/Graphify-Labs/graphify/tree/0738af373af9cf5c95f862cc5f3327fd96b4ea23)
- [Official v0.9.45 release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.45)
- [Official graphifyy 0.9.45 registry page](https://pypi.org/project/graphifyy/0.9.45/)
- [Package metadata](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/pyproject.toml)
- [README and command/configuration documentation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/README.md)
- [CLI entry point](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/__main__.py)
- [CLI command dispatch](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/cli.py)
- [Path and atomic-write implementation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/paths.py)
- [Graph exporter](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/export.py)
- [Query-log implementation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/querylog.py)
- [Rebuild locking](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/watch.py)
- [Platform installation implementation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/graphify/install.py)
- [Graph-format documentation](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/docs/how-it-works.md)
- [Release history](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/CHANGELOG.md)
- [First-party issue 1797: query-log privacy/default](https://github.com/Graphify-Labs/graphify/issues/1797)
- [First-party issue 858: rebuild-lock lifecycle](https://github.com/Graphify-Labs/graphify/issues/858)
- [First-party issue 1423: GRAPHIFY_OUT drift](https://github.com/Graphify-Labs/graphify/issues/1423)
- [First-party issue 1807: broken-pipe exit behavior](https://github.com/Graphify-Labs/graphify/issues/1807)
- [First-party issue 2694: platform-version stamp truthfulness](https://github.com/Graphify-Labs/graphify/issues/2694)
- [First-party query tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_query_cli.py)
- [First-party query-log tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_querylog.py)
- [First-party rebuild-lock tests](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/tests/test_watch.py)
- [Apache-2.0 license](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/LICENSE)
- [MIT license text](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/LICENSE-MIT)
- [NOTICE](https://github.com/Graphify-Labs/graphify/blob/0738af373af9cf5c95f862cc5f3327fd96b4ea23/NOTICE)
