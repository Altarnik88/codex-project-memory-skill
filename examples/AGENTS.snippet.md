## Project memory

- At the start of every nontrivial repository task, invoke `$project-memory` and run its read-only `inspect` command before substantive work.
- Treat memory as navigation, not authority: verify relevant claims against current sources, Git state, and the actual environment.
- Preserve unrelated work and never copy secrets, personal data, raw records, diffs, logs, or command output into a snapshot.
- Only the coordinating/main agent may checkpoint material durable context at task close. Read-only, trivial, no-op, and inconclusive tasks must not checkpoint.
- After a checkpoint, run `validate` and `inspect`. Follow the bundled security workflow for any lock or recovery issue; never delete a lock silently.
