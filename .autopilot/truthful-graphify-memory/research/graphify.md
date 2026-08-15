# Graphify compatibility: primary-source research and safe interoperability boundary

Research date: 2026-08-15. Upstream inspected: Graphify `v0.9.43`, commit [`7281f27eac568f77f50910f59f84543458f5dfd1`](https://github.com/Graphify-Labs/graphify/tree/7281f27eac568f77f50910f59f84543458f5dfd1). GitHub published that tag as a non-draft, non-prerelease release on 2026-08-14; the official package metadata also identifies version `0.9.43` ([release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.43), [package metadata](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/pyproject.toml#L5-L13), [PyPI](https://pypi.org/project/graphifyy/0.9.43/)). Findings are version-qualified because Graphify is changing quickly and its generated formats are not published as a versioned JSON Schema.

## Executive conclusion

For Project Memory, a truthful claim of “compatible with Graphify” should mean:

1. Both tools can coexist in one repository without indexing or copying Project Memory's private runtime store.
2. Project Memory can optionally detect a Graphify installation and an existing graph, record a small provenance/freshness receipt, and use Graphify's documented CLI for orientation.
3. Graphify results remain navigation evidence, not project truth. Any durable claim must be verified against current repository sources and recorded through Project Memory's own bounded `sourceRefs` and validation fields.
4. Project Memory never claims that a graph is current merely because `graphify-out/graph.json` exists, its `built_at_commit` matches `HEAD`, or `graphify check-update` exits successfully.
5. Project Memory does not vendor Graphify, import its Python internals, parse undocumented sidecars as contracts, write into `graphify-out/`, install hooks/skills, rebuild graphs, or copy graph nodes/edges/query responses into its journal unless a separate user-authorized feature explicitly requires that behavior.

This is interoperability, not format ownership or certification by Graphify Labs. “Supports the Graphify graph schema” would be too strong: current `graph.json` is documented as NetworkX node-link JSON, but no graph-level schema version or generator version is emitted by the current exporter ([format docs](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L83-L101), [exporter](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/export.py#L300-L371)).

## What Graphify publicly exposes

### Installation, command name, and version detection

- The official PyPI distribution is `graphifyy` (double `y`); the installed command is `graphify`. The recommended isolated installation is `uv tool install graphifyy`, with `pipx install graphifyy` as an alternative. Python 3.10 or later is required ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L130-L170), [package metadata](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/pyproject.toml#L5-L18)).
- `graphify install` registers Graphify with an assistant. A repository-scoped Codex install is `graphify install --project --platform codex`; it writes a skill and references under the repository and can also alter Codex guidance. On Windows PowerShell, the shell command is `graphify .`, not `/graphify .` ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L172-L205)).
- For Codex, Graphify documents `AGENTS.md` as the effective always-on guidance; `.codex/hooks.json` receives a deliberate no-op hook because Codex Desktop rejects Graphify's `PreToolUse` nudge payload ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L306-L321)). Therefore Project Memory must not auto-run Graphify installation: it can modify shared project instructions and create repository files.
- The installed package version is authoritatively available through `graphify --version`; the CLI reads the installed `graphifyy` distribution metadata ([CLI source](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L14-L25), [version output](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L490-L504)). Installed assistant skills also carry a `.graphify_version` stamp, but that stamp describes the installed skill bundle, not the graph that generated `graph.json` ([version check](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L164-L227)).

Truthful compatibility rule: detect with `graphify --version`. Do not infer the installed version from a branch name, a directory name, `.graphify_python`, `.graphify_version`, or `graph.json`.

### Generated paths and artifacts

The documented user-facing build result is:

```text
graphify-out/
  graph.html
  GRAPH_REPORT.md
  graph.json
```

`graph.html` is the interactive visualization, `GRAPH_REPORT.md` is a summary, and `graph.json` is the queryable graph ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L44-L66)). The output directory defaults to `graphify-out` and may be changed with `GRAPHIFY_OUT`, including to an absolute path; the value is read once when Graphify starts ([paths source](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/paths.py#L1-L27)). Headless extraction can also use `--out`/`--output`, which still writes a `graphify-out/` child beneath the selected directory ([CLI help](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L595-L614)).

Other observed artifacts are operational and should be treated as version-sensitive unless Graphify explicitly documents them:

- `manifest.json` is an incremental-change manifest. Its keys are stored as forward-slash relative paths when a root is supplied, with legacy and out-of-root absolute paths still supported ([manifest source](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py#L1686-L1765), [save behavior](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py#L1768-L1816)).
- `cache/` holds Graphify caches. `converted/` can contain Markdown sidecars derived from Office or Google Workspace documents ([how it works](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L18-L22), [cache docs](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L77-L80)). These can contain source-derived material and must not be copied into Project Memory.
- `graphify-out/.graphify_python` records the resolved interpreter path for later Graphify commands; the README warns that environment mismatches can make it stale ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L197-L203)). It is machine-local and may reveal an absolute user path; never persist its contents in a Project Memory snapshot.
- `.graphify_root`, `.graphify_build.json`, label/analysis sidecars, `needs_update`, `memory/`, and `reflections/` are implementation or feature-specific artifacts. In particular, Graphify's `save-result`/`reflect` “work memory” is a separate product concept from Project Memory ([CLI help](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L569-L587)). Project Memory must not merge the two journals or imply shared semantics.

### Graph format and metadata

The documented graph is NetworkX node-link JSON. Publicly described node fields are `id`, `label`, `file_type`, and `source_file`; edge fields include `source`, `target`, `relation`, `confidence`, `confidence_score`, and `source_file`; hyperedges are graph metadata ([format docs](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L83-L101)). Graphify distinguishes `EXTRACTED`, `INFERRED`, and `AMBIGUOUS` relationships ([confidence docs](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L34-L49)).

At `v0.9.43`, the exporter also adds community information, normalized labels, default confidence scores, top-level hyperedges, and (when Git is available) `built_at_commit` before atomically writing the file ([exporter](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/export.py#L300-L371)). It does **not** add `schema_version`, `graphify_version`, or a build timestamp. Exact node-ID rules and the semantic extraction fragment shape are specified in Graphify's generated skill references, but are Graphify implementation contracts that have already changed across releases ([extraction reference](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/skills/codex/references/extraction-spec.md#L12-L30)).

Interoperability consequence: Project Memory may probe a bounded top-level JSON object for `built_at_commit`, `nodes`, and `links`, but must fail soft on missing/extra fields, size-cap input, malformed JSON, legacy `edges`, or unknown future format. It should not deserialize Graphify into Project Memory's domain model or treat IDs, communities, confidence scores, sidecar layouts, or manifest rows as stable APIs.

### Query and update workflow

The documented read/query surface is `graphify query`, `graphify path`, and `graphify explain`, optionally with `--graph graphify-out/graph.json`. `query` performs BFS by default and DFS with `--dfs` ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L371-L396), [direct use](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L445-L464)). Graphify's own query guidance says to answer only from graph contents and to report insufficiency instead of inventing edges ([query reference](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/skills/codex/references/query.md#L61-L77)). Project Memory must go one step further: graph answers are orientation, and a durable project-memory claim still needs verification against the current source.

These commands are not filesystem-pure reads. A successful CLI query records `graphify-out/cache/last_query_stamp`; optional query logging may also append a JSONL record ([query dispatch](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/cli.py#L943-L1062), [stamp write](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/cli.py#L528-L547)). Current source makes query logging opt-in through `GRAPHIFY_QUERY_LOG` or `GRAPHIFY_QUERY_LOG_ENABLE=1`, with `GRAPHIFY_QUERY_LOG_DISABLE=1` winning ([query-log source](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/querylog.py#L15-L35)). This source behavior contradicts a stale README sentence claiming every query is logged, while the README's environment-variable table agrees it is opt-in ([environment table](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L528-L531), [stale sentence](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L538-L545)). An adapter should set `GRAPHIFY_QUERY_LOG_DISABLE=1` for private, transient orientation unless the user explicitly opted into Graphify logging, while still disclosing the local query-stamp write.

Update behavior is split:

- `graphify update <path>` re-extracts code and updates the graph without an LLM; `watch` rebuilds on code changes ([CLI help](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L537-L560)).
- Non-code changes require semantic re-extraction. `graphify check-update <path>` only checks the `needs_update` flag, prints a notice if semantic work is pending, and **always returns true** for cron safety ([implementation](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/watch.py#L1768-L1791)). It is not a general freshness validator.
- `graphify extract` is the headless full pipeline; `--code-only` skips documents, papers, and images, while `--force` bypasses incremental manifest/cache reads ([CLI help](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py#L595-L620)).
- The manifest has separate AST and semantic hashes and detects changes by mtime plus a streamed MD5 used only for change detection ([manifest semantics](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py#L1768-L1791), [change hash](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py#L1652-L1669), [incremental logic](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py#L1998-L2028)). That is not Project Memory's normalized-content SHA-256 contract and must not be reused as if it were.

Truthful freshness rule: `built_at_commit == HEAD` proves only commit alignment. It says nothing about dirty worktree changes, files excluded from the corpus, failed or partial extraction, semantic changes awaiting an LLM pass, a custom output root, or a graph produced by an unknown Graphify version. A bare successful `check-update` proves nothing because success is unconditional. A graph may be called “current for scope X as of time T” only after the relevant Graphify refresh completed successfully and the scope and workspace state were rechecked immediately afterward.

### Supported inputs and configuration

The current README advertises 37 tree-sitter grammars and lists the recognized extensions for code, Salesforce Apex, Terraform/HCL, MCP configs, package manifests, docs, Office files, Google Workspace shortcuts, PDFs, images, video/audio, and URLs ([input table](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L335-L353)). The current dispatcher covers Python; JavaScript/TypeScript and templates; Go; Rust; Java/Groovy/Gradle; C/C++/CUDA/Metal; Ruby; C#/.NET/XAML/Razor; Kotlin; Scala; PHP/Blade; Swift; Lua/Luau; Zig; PowerShell; Elixir; Objective-C; Julia; Fortran; Vue/Svelte/Astro; Dart; Verilog/SystemVerilog; Markdown; Bash; JSON; Salesforce Apex; and several domain formats. SQL, Terraform/HCL, DreamMaker, and OCaml require optional extras; Pascal has a fallback when its optional grammar is absent ([dispatcher](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/extract.py#L4770-L4883)).

An older `how-it-works.md` sentence still says “25 languages,” so language compatibility must be version-qualified and sourced from the current dispatcher/README rather than hard-coded forever ([older sentence](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md#L3-L10)). Project Memory itself does not need language-specific integration: it consumes only provenance and optional CLI results.

Relevant configuration surfaces are:

- `.graphifyignore`, using gitignore-like syntax. Graphify also respects per-directory `.gitignore`; `.graphifyignore` can exclude more but cannot re-include something already excluded by `.gitignore`. `--no-gitignore` disables Git ignore files but still honors `.graphifyignore` ([README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L403-L421)).
- `GRAPHIFY_OUT` and CLI flags such as `--out`, `--exclude`, `--no-gitignore`, `--backend`, and `--code-only`. Backend/API environment variables are documented for headless extraction; code-only AST extraction stays local, while documents/PDFs/images may be sent to a configured provider ([environment variables](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L496-L534), [privacy boundary](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L538-L544)).

To prevent accidental ingestion of durable memory, add `.codex/project-memory/` to `.graphifyignore` even when it is already Git-ignored. That preserves the boundary if somebody later runs Graphify with `--no-gitignore`. Do not put the research note, Graphify output, or Project Memory store into one another automatically.

### Git conventions

Graphify's consumer-team guidance says `graphify-out/` is intended to be committed so teammates can use the graph immediately. It recommends ignoring `graphify-out/cost.json`; `graphify-out/cache/` is optional to commit; and it calls the relative-keyed `manifest.json` portable ([team setup](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md#L425-L441)). These are Graphify conventions, not a Project Memory mandate.

Project Memory should:

- leave each repository's existing Graphify tracking policy unchanged;
- never auto-add, remove, merge, commit, or ignore Graphify artifacts;
- never apply Graphify's union merge driver to `.codex/project-memory/HISTORY.ndjson` (Project Memory's journal is hash-chained and must not be union-merged);
- avoid persisting local sidecars such as `.graphify_python` or `.graphify_root` even if a broad `graphify-out/` commit policy exists;
- treat `graphify hook install` as an explicit mutation because it installs post-commit/post-checkout hooks and a Graphify merge driver.

### License

Current package metadata declares `Apache-2.0` and includes `LICENSE`, `LICENSE-MIT`, and `NOTICE` ([package metadata](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/pyproject.toml#L5-L13)). `NOTICE` states that the product is Apache-2.0, while portions contributed before relicensing remain available under MIT and the original MIT text is retained ([NOTICE](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/NOTICE#L1-L8)).

Calling an independently installed CLI and reading a generated artifact does not require copying Graphify source into Project Memory. Avoiding copied implementation code is the cleanest interoperability design. If future work vendors or adapts Graphify code, it must review the exact file history and carry the applicable Apache/MIT notices.

## Stable public surface versus internal contracts

Treat as the compatibility surface, while still version-gating behavior:

- official package `graphifyy`, command `graphify`, Python 3.10+;
- `graphify --version`;
- documented CLI commands and options (`query`, `path`, `explain`, `update`, `check-update`, `extract`);
- default `graphify-out/` and the documented core files;
- `GRAPHIFY_OUT`, `.graphifyignore`, and documented Git conventions;
- the documented NetworkX node-link graph shape and top-level `built_at_commit` as optional provenance.

Treat as internal/version-sensitive:

- imports from `graphify.*` and private helpers;
- `.graphify_python`, `.graphify_root`, `.graphify_build.json`, `needs_update`, cache/label/analysis/signature/temp files;
- manifest row structure, change-hash algorithm, node-ID normalization details, exact relationship vocabulary, community numbering, confidence defaults, output ordering, and Graphify skill prompt fragments;
- the absence or presence of any undeclared graph field;
- query output text and hook stdout as a machine protocol.

No formal compatibility policy or versioned `graph.json` JSON Schema was found in the inspected official repository. An adapter should use tolerant reads, explicit caps, unknown-version degradation, and CLI subprocess isolation rather than internal imports.

## Recommended Project Memory interoperability design

### Capability levels

1. **Coexistence (always available):** Project Memory works normally when Graphify is absent. Its private `.codex/project-memory/` store remains excluded from Graphify.
2. **Observation (read-only with respect to Graphify graph):** on explicit inspection, locate the configured in-repository graph, capture `graphify --version`, graph byte size, a raw-byte SHA-256, optional `built_at_commit`, current Git `HEAD`, and observation time. Do not read or store node/edge payloads. Do not follow output paths outside the repository into a snapshot.
3. **Orientation (explicitly requested):** invoke a documented Graphify query command with `--graph`, a bounded budget, a timeout, and `GRAPHIFY_QUERY_LOG_DISABLE=1`. Disclose that Graphify still updates a local query stamp. Use returned source locations only to choose files for direct verification; discard the raw query response after the task.
4. **Refresh (separate mutation):** only when the user or active workflow authorizes Graphify mutation, run the appropriate documented update/extract path. Report whether it was code-only, semantic, partial, refused, or failed. Re-observe after completion. Never make refresh a hidden side effect of Project Memory `inspect`, `doctor`, `validate`, or `checkpoint`.

### Freshness states

Use explicit states instead of a boolean `fresh`:

- `not-present`: no usable graph was found at the bounded configured location;
- `observed-unverified`: graph exists and was hashed, but corpus/workspace freshness was not proved;
- `commit-aligned-only`: `built_at_commit` equals current `HEAD`; dirty worktree and semantic freshness remain unverified;
- `stale-known`: a relevant source changed, `built_at_commit` differs, semantic update is pending, the graph is malformed, or Graphify reported/refused an incomplete update;
- `current-for-scope`: only after a successful, relevant refresh and immediate recheck; the receipt must name the exact scope and time.

Never promote `check-update` exit code 0, graph existence, graph mtime, graph hash stability, or `built_at_commit == HEAD` into `current-for-scope` by itself.

### Carrying Graphify evidence in a Project Memory snapshot

Project Memory schema v1 already has the necessary container: a bounded `validationEvidence` item with `name`, `status`, `scope`, `checkedAt`, and declared `sourceRefs`. Unknown fields are forbidden; top-level `sourceRefs` are committed, clean, repository-relative, normalized-content SHA-256 references ([Project Memory schema](../../../.codex/skills/project-memory/references/schema.md), [machine schema](../../../.codex/skills/project-memory/references/snapshot-v1.schema.json)).

Record only a small receipt, for example:

```json
{
  "name": "Graphify graph observation",
  "status": "commit-aligned-only; workspace freshness unverified",
  "scope": "CLI 0.9.43; graph graphify-out/graph.json; raw-byte SHA-256 <64 hex>; built_at_commit <Git SHA>; current HEAD <Git SHA>; no refresh performed",
  "checkedAt": "2026-08-15T12:34:56.789Z",
  "sourceRefs": []
}
```

The receipt contains evidence identity and the honesty boundary, not Graphify data. It should not contain:

- nodes, edges, labels, communities, query answers, reports, cache entries, converted documents, Graphify work-memory records, raw command output, or absolute paths;
- secrets/provider configuration, local interpreter/root paths, raw diffs/logs, or personal data;
- a bare `PASS`, `fresh`, or `current` status.

If a Graphify artifact is already tracked, committed, clean, UTF-8 text, safe, and within Project Memory's 1 MiB source-file cap, it may optionally be declared as a Project Memory `sourceRef` with purpose `orientation only`. This stores only its path and Project Memory's own normalized-content SHA-256, not the file contents. Large, ignored, untracked, dirty, binary, outside-repository, or privacy-sensitive Graphify artifacts must not be source refs; keep `sourceRefs: []` and use the bounded observation receipt instead. A Graphify-derived claim about code should cite the verified current code file, not `graph.json`.

### Required truthfulness language

Acceptable:

- “Graphify `0.9.43` was detected; `graphify-out/graph.json` was observed and hashed at T. Its `built_at_commit` matches `HEAD`; dirty-worktree and semantic freshness were not verified.”
- “Graphify oriented the search toward X; the durable claim was then verified in committed source Y.”
- “Graphify compatibility was not exercised because the CLI/graph was absent.”

Unacceptable:

- “The project memory is synced with Graphify” without a defined operation and scope.
- “The graph is fresh” based only on existence, mtime, hash equality, commit alignment, or `check-update` success.
- “Project Memory supports Graphify's schema” without a versioned schema contract.
- “Graphify proved the implementation works.” Graph topology is not runtime, test, deployment, or user-acceptance evidence.

## Implementation acceptance criteria for R09

A future implementation can truthfully close the Graphify compatibility requirement only if tests demonstrate:

1. Project Memory works unchanged when Graphify is absent.
2. `.codex/project-memory/` is excluded from Graphify even when Git ignores are disabled, through documented `.graphifyignore` guidance or an equivalent explicit boundary.
3. Detection uses `graphify --version`, honors the bounded configured output path, rejects outside-repository snapshot paths, and does not trust local interpreter/root sidecars.
4. Observation stores only bounded provenance/freshness metadata, never graph/query payloads.
5. `built_at_commit == HEAD` is reported as commit alignment, not freshness.
6. `check-update` exit 0 is not interpreted as current.
7. Unknown versions, missing fields, legacy `edges`, malformed/oversized JSON, custom output locations, missing CLI, and query/update failures degrade to explicit unverified/unsupported states without blocking Project Memory.
8. Querying and refreshing are separate, explicit capabilities; the default inspect/checkpoint path neither installs Graphify nor mutates `graphify-out/`, hooks, skills, `AGENTS.md`, or `.gitignore`.
9. Graphify-derived navigation is revalidated against current source before durable checkpoint claims.
10. Documentation names Graphify's license and makes clear that compatibility is optional interoperability, not bundling, endorsement, shared storage, or proof that the graph is current.

## Primary source index

- [Official repository at pinned commit](https://github.com/Graphify-Labs/graphify/tree/7281f27eac568f77f50910f59f84543458f5dfd1)
- [v0.9.43 release](https://github.com/Graphify-Labs/graphify/releases/tag/v0.9.43)
- [Official README](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/README.md)
- [Package metadata](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/pyproject.toml)
- [CLI dispatcher/help](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/__main__.py)
- [Graph exporter](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/export.py)
- [Incremental detection and manifest](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/detect.py)
- [Watch/update implementation](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/watch.py)
- [Query implementation](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/cli.py)
- [Query-log implementation](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/graphify/querylog.py)
- [How Graphify works](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/docs/how-it-works.md)
- [Apache-2.0 license](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/LICENSE), [MIT text](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/LICENSE-MIT), and [NOTICE](https://github.com/Graphify-Labs/graphify/blob/7281f27eac568f77f50910f59f84543458f5dfd1/NOTICE)
