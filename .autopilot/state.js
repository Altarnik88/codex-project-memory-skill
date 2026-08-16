window.STATE =
{
  "slug": "truthful-graphify-memory",
  "title": "Честная долгосрочная память проекта и совместимость с Graphify",
  "mode": "semi",
  "depth": "normal",
  "polish": null,
  "tier": "T2",
  "briefFile": "2026-08-15-brief.md",
  "memoryFile": "AGENTS.md",
  "startedAt": "2026-08-15T21:29:33+03:00",
  "updatedAt": "2026-08-16T03:24:26+03:00",
  "finishedAt": null,
  "stages": [
    { "id": "preflight", "status": "done", "startedAt": "2026-08-15T21:29:33+03:00", "finishedAt": "2026-08-15T21:30:17+03:00" },
    { "id": "manifest",  "status": "done", "startedAt": "2026-08-15T21:30:17+03:00", "finishedAt": "2026-08-15T21:31:08+03:00" },
    { "id": "briefing",  "status": "skipped", "startedAt": "2026-08-15T21:31:08+03:00", "finishedAt": "2026-08-15T21:47:33+03:00", "note": "вопросов не потребовалось" },
    { "id": "spec",      "status": "done", "startedAt": "2026-08-15T21:47:33+03:00", "finishedAt": "2026-08-15T22:23:37+03:00" },
    { "id": "plan",      "status": "done", "startedAt": "2026-08-15T22:23:37+03:00", "finishedAt": "2026-08-15T22:36:27+03:00", "note": "7 записей, 5 волн; T01R failed, T01S supersedes" },
    { "id": "build",     "status": "active", "startedAt": "2026-08-15T22:36:27+03:00", "note": "1 из 7 принят; T01R failed после 3 ремонтов, следующий T01S" },
    { "id": "review",    "status": "active", "startedAt": "2026-08-15T23:15:58+03:00", "note": "T01 принят; T01R final review failed; T01S pending" },
    { "id": "final",     "status": "pending" }
  ],
  "requirements": {
    "total": 30, "done": 5, "inTicket": 25, "inSpec": 0,
    "placeholder": 0, "deferred": 0, "dropped": 0
  },
  "tickets": [
    {
      "id": "01",
      "title": "Ядро v2: схемы, журнал, проекция и командные швы",
      "requirements": ["R01", "R02", "R04", "R05", "R06", "R07", "R08", "R10", "R11", "R12", "R13", "R14", "R15", "R16", "R17i", "R18i", "D01", "D02", "D03"],
      "blockedBy": [],
      "wave": 1,
      "zone": ["scripts/project-memory.mjs", "scripts/lib/core/", "scripts/tests/core/", "references/v2 schemas", "assets/init-v2.template.json"],
      "status": "done",
      "startedAt": "2026-08-15T22:38:16+03:00",
      "finishedAt": "2026-08-16T01:26:38+03:00",
      "retries": 1,
      "repairs": 4
      ,"files": ["scripts/project-memory.mjs", "scripts/lib/core/", "references/v2 schemas", "scripts/tests/core/"]
      ,"tests": { "passed": 21, "failed": 0 }
      ,"commit": "36ad329"
      ,"concerns": []
    },
    {
      "id": "01R",
      "title": "Core integration seams для migration, continuity и Graphify",
      "requirements": ["R09", "R10", "R11", "R13", "R17i", "R18i", "D04", "D05", "D06"],
      "blockedBy": ["01"],
      "wave": 2,
      "zone": ["scripts/lib/core/cli.mjs", "scripts/lib/core/store.mjs", "references/inspect-v1.schema.json", "scripts/tests/core/integration-seams.test.mjs"],
      "status": "failed",
      "startedAt": "2026-08-16T01:44:23+03:00",
      "retries": 0,
      "repairs": 3,
      "reviewPasses": 4,
      "lastOutcome": {
        "wave": 2,
        "status": "failed",
        "implementationAccepted": false,
        "repairCycles": 3,
        "finalBlindReview": "contract contradictions remained across direct mutation, semantic inspect, v1 compatibility, Graphify receipt and core robustness",
        "scopeIncident": "two read-only workspace-root calls exited 3 with a generic error; no data returned, no writes, and no further store access"
      },
      "concerns": ["No accepted T01R commit; dirty exact-zone work is preserved for fresh T01S reconciliation"]
    },
    {
      "id": "01S",
      "title": "Core truth closure после failed T01R",
      "requirements": ["R02", "R03", "R04", "R05", "R07", "R08", "R09", "R10", "R11", "R12", "R13", "R14", "R15", "R16", "R17i", "R18i", "D04", "D05", "D06", "D07", "D08", "D09", "D10", "D11"],
      "blockedBy": ["01"],
      "supersedes": ["01R"],
      "wave": 3,
      "zone": ["scripts/lib/core/cli.mjs", "scripts/lib/core/store.mjs", "scripts/lib/core/journal-v2.mjs", "scripts/lib/core/domain-v2.mjs", "scripts/lib/core/legacy-v1.mjs", "references/v2-contract.schema.json", "references/projection-v2.schema.json", "references/inspect-v1.schema.json", "scripts/tests/core/integration-seams.test.mjs", "scripts/tests/core/truth-closure.test.mjs"],
      "status": "pending",
      "retries": 0,
      "repairs": 1
    },
    {
      "id": "02",
      "title": "Миграция v1→v2 и prepared-state recovery",
      "requirements": ["R02", "R10", "R13", "R17i", "R18i", "D04", "D07", "D09"],
      "blockedBy": ["01S"],
      "wave": 4,
      "zone": ["scripts/lib/migration/", "scripts/tests/migration/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "startedAt": "2026-08-16T01:26:38+03:00",
        "blockedAt": "2026-08-16T01:44:23+03:00",
        "blockerId": "D04",
        "blocker": "core не парсил --resume/--rollback, искал не exact MIGRATION.v1-to-v2.json и не выставлял doctor/validate/archive-digest routing seams"
      }
    },
    {
      "id": "03",
      "title": "Новый чат: freshness, inspect и handoff",
      "requirements": ["R03", "R04", "R05", "R07", "R08", "R10", "R11", "R12", "R13", "R14", "R15", "R16", "R17i", "R18i", "D05", "D08", "D09", "D10", "D11"],
      "blockedBy": ["01S"],
      "wave": 4,
      "zone": ["scripts/lib/continuity/", "scripts/tests/continuity/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "startedAt": "2026-08-16T01:26:38+03:00",
        "blockedAt": "2026-08-16T01:44:23+03:00",
        "blockerId": "D05",
        "blocker": "inspect-v1 envelope не имел required structured fields, а v2 history --subject не делегировался continuity для linked history"
      }
    },
    {
      "id": "04",
      "title": "Безопасные Graphify observation и query",
      "requirements": ["R09", "R13", "R17i", "R18i", "D06", "D10", "D11"],
      "blockedBy": ["01S"],
      "wave": 4,
      "zone": ["scripts/lib/graphify/", "scripts/tests/graphify/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "startedAt": "2026-08-16T01:26:38+03:00",
        "blockedAt": "2026-08-16T01:44:23+03:00",
        "blockerId": "D06",
        "blocker": "core CLI отклонял --graph/--timeout-ms/-- delimiter и не мог передать bounded argv contract Graphify adapter без workaround"
      }
    },
    {
      "id": "05",
      "title": "Обоснование, контракт Skill/пакета и полная проверка",
      "requirements": ["R01", "R02", "R03", "R09", "R10", "R11", "R13", "R14", "R17i", "R18i", "D07", "D08", "D09", "D10", "D11"],
      "blockedBy": ["02", "03", "04"],
      "wave": 5,
      "zone": ["SKILL.md", "references docs", "README.md", "SECURITY.md", "examples/", "package contract"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    }
  ],
  "singlePass": null,
  "planRevisions": [
    {
      "at": "2026-08-16T03:24:26+03:00",
      "reason": "T01R failed after three repair cycles and final blind review; T01S closes the authoritative core/schema contract before downstream restart",
      "from": { "ticketRecords": 6, "waves": 4 },
      "to": { "ticketRecords": 7, "waves": 5 }
    }
  ],
  "tests": { "passed": 21, "failed": 0 },
  "debt": { "placeholders": [], "assumptions": [], "emptyEnv": [] },
  "additions": [],
  "coverage": {
    "status": "passed",
    "found": 15,
    "fixed": 15,
    "deferred": 0,
    "passes": [
      { "findings": 13, "result": "spec rewritten for missing and half-covered contracts" },
      { "findings": 2, "result": "feedback lessons and goal-level failure model added" },
      { "findings": 0, "result": "independent checker reported no discrepancies" }
    ]
  },
  "blind": null
}
