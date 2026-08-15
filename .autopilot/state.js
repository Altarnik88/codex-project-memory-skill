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
  "updatedAt": "2026-08-16T01:44:23+03:00",
  "finishedAt": null,
  "stages": [
    { "id": "preflight", "status": "done", "startedAt": "2026-08-15T21:29:33+03:00", "finishedAt": "2026-08-15T21:30:17+03:00" },
    { "id": "manifest",  "status": "done", "startedAt": "2026-08-15T21:30:17+03:00", "finishedAt": "2026-08-15T21:31:08+03:00" },
    { "id": "briefing",  "status": "skipped", "startedAt": "2026-08-15T21:31:08+03:00", "finishedAt": "2026-08-15T21:47:33+03:00", "note": "вопросов не потребовалось" },
    { "id": "spec",      "status": "done", "startedAt": "2026-08-15T21:47:33+03:00", "finishedAt": "2026-08-15T22:23:37+03:00" },
    { "id": "plan",      "status": "done", "startedAt": "2026-08-15T22:23:37+03:00", "finishedAt": "2026-08-15T22:36:27+03:00", "note": "6 тасков, 4 волны; T01R добавлен после blocked wave 2" },
    { "id": "build",     "status": "active", "startedAt": "2026-08-15T22:36:27+03:00", "note": "1 из 6 тасков готов; T01R исправляет seams, заблокировавшие wave 2" },
    { "id": "review",    "status": "active", "startedAt": "2026-08-15T23:15:58+03:00", "note": "проверен 1 из 6" },
    { "id": "final",     "status": "pending" }
  ],
  "requirements": {
    "total": 24, "done": 4, "inTicket": 20, "inSpec": 0,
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
      "status": "in-progress",
      "startedAt": "2026-08-16T01:44:23+03:00",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "02",
      "title": "Миграция v1→v2 и prepared-state recovery",
      "requirements": ["R02", "R10", "R13", "R17i", "R18i", "D04"],
      "blockedBy": ["01R"],
      "wave": 3,
      "zone": ["scripts/lib/migration/", "scripts/tests/migration/"],
      "status": "blocked",
      "startedAt": "2026-08-16T01:26:38+03:00",
      "blockedAt": "2026-08-16T01:44:23+03:00",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "blockerId": "D04",
        "blocker": "core не парсил --resume/--rollback, искал не exact MIGRATION.v1-to-v2.json и не выставлял doctor/validate/archive-digest routing seams"
      }
    },
    {
      "id": "03",
      "title": "Новый чат: freshness, inspect и handoff",
      "requirements": ["R03", "R04", "R05", "R07", "R08", "R10", "R11", "R12", "R13", "R14", "R15", "R16", "R17i", "R18i", "D05"],
      "blockedBy": ["01R"],
      "wave": 3,
      "zone": ["scripts/lib/continuity/", "scripts/tests/continuity/"],
      "status": "blocked",
      "startedAt": "2026-08-16T01:26:38+03:00",
      "blockedAt": "2026-08-16T01:44:23+03:00",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "blockerId": "D05",
        "blocker": "inspect-v1 envelope не имел required structured fields, а v2 history --subject не делегировался continuity для linked history"
      }
    },
    {
      "id": "04",
      "title": "Безопасные Graphify observation и query",
      "requirements": ["R09", "R13", "R17i", "R18i", "D06"],
      "blockedBy": ["01R"],
      "wave": 3,
      "zone": ["scripts/lib/graphify/", "scripts/tests/graphify/"],
      "status": "blocked",
      "startedAt": "2026-08-16T01:26:38+03:00",
      "blockedAt": "2026-08-16T01:44:23+03:00",
      "retries": 0,
      "repairs": 0,
      "lastOutcome": {
        "wave": 2,
        "status": "blocked",
        "implementationAccepted": false,
        "blockerId": "D06",
        "blocker": "core CLI отклонял --graph/--timeout-ms/-- delimiter и не мог передать bounded argv contract Graphify adapter без workaround"
      }
    },
    {
      "id": "05",
      "title": "Обоснование, контракт Skill/пакета и полная проверка",
      "requirements": ["R01", "R02", "R03", "R09", "R10", "R11", "R13", "R14", "R17i", "R18i"],
      "blockedBy": ["02", "03", "04"],
      "wave": 4,
      "zone": ["SKILL.md", "references docs", "README.md", "SECURITY.md", "examples/", "package contract"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    }
  ],
  "singlePass": null,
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
