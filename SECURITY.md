# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately through [GitHub Security Advisories](https://github.com/Altarnik88/codex-project-memory-skill/security/advisories/new). Do not open a public issue with exploit details, secrets, personal data, private repository content, or a real project-memory store.

If the private advisory form is unavailable, open a minimal public issue that asks the maintainer to arrange private coordination. Include no vulnerability description, reproduction steps, affected paths, logs, or other technical details in that issue. The publication owner is expected to enable private vulnerability reporting and verify that the advisory flow works.

Include only the minimum reproducible information: affected version, platform and Node version, a sanitized description, expected versus observed behavior, and a synthetic reproducer. Replace repository names, paths, hashes, branch names, lock metadata, snapshots, journal events, logs, and identifiers with clearly fake values. If a proof requires sensitive material, stop and ask the maintainer for a safe transfer method; do not paste it into GitHub.

There is no promised response SLA yet. Please avoid destructive testing against repositories or data you do not own.

## Data and secret boundary

Project Memory is designed for concise, sanitized project facts. A snapshot must not contain credentials, private keys, tokens, cookies, authorization/session headers, connection strings, `.env` assignments, personal contact or address data, order/customer payloads, raw database rows, raw diffs, logs, stack dumps, stdout/stderr, or absolute local paths.

The helper applies structural checks and best-effort pattern guards. Those checks are not a secret scanner, privacy classifier, DLP system, access-control boundary, sanitizer, or proof that content is safe. A successful `lint`, dry run, checkpoint, or validation never replaces manual review. Store permissions and repository access remain the operator's responsibility.

`HISTORY.ndjson` is hash-chained for integrity checking, but it is not tamper-proof: an actor able to rewrite the repository and checker can rebuild the chain. `CURRENT.json` is a disposable projection, not an independent authority or backup. Keep normal repository backups and follow the explicit lock-recovery procedure in the bundled security workflow.
