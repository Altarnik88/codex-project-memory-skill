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
  "updatedAt": "2026-08-16T01:22:11+03:00",
  "finishedAt": null,
  "stages": [
    { "id": "preflight", "status": "done", "startedAt": "2026-08-15T21:29:33+03:00", "finishedAt": "2026-08-15T21:30:17+03:00" },
    { "id": "manifest",  "status": "done", "startedAt": "2026-08-15T21:30:17+03:00", "finishedAt": "2026-08-15T21:31:08+03:00" },
    { "id": "briefing",  "status": "skipped", "startedAt": "2026-08-15T21:31:08+03:00", "finishedAt": "2026-08-15T21:47:33+03:00", "note": "вопросов не потребовалось" },
    { "id": "spec",      "status": "done", "startedAt": "2026-08-15T21:47:33+03:00", "finishedAt": "2026-08-15T22:23:37+03:00" },
    { "id": "plan",      "status": "done", "startedAt": "2026-08-15T22:23:37+03:00", "finishedAt": "2026-08-15T22:36:27+03:00", "note": "5 тасков, ярус T2" },
    { "id": "build",     "status": "active", "startedAt": "2026-08-15T22:36:27+03:00", "note": "0 из 5 тасков готовы" },
    { "id": "review",    "status": "active", "startedAt": "2026-08-15T23:15:58+03:00", "note": "таск 01: финальная проверка" },
    { "id": "final",     "status": "pending" }
  ],
  "requirements": {
    "total": 21, "done": 0, "inTicket": 21, "inSpec": 0,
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
      "status": "review",
      "startedAt": "2026-08-15T22:38:16+03:00",
      "retries": 1,
      "repairs": 4
    },
    {
      "id": "02",
      "title": "Миграция v1→v2 и prepared-state recovery",
      "requirements": ["R02", "R10", "R13", "R17i", "R18i"],
      "blockedBy": ["01"],
      "wave": 2,
      "zone": ["scripts/lib/migration/", "scripts/tests/migration/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "03",
      "title": "Новый чат: freshness, inspect и handoff",
      "requirements": ["R03", "R04", "R05", "R07", "R08", "R10", "R11", "R12", "R13", "R14", "R15", "R16", "R17i", "R18i"],
      "blockedBy": ["01"],
      "wave": 2,
      "zone": ["scripts/lib/continuity/", "scripts/tests/continuity/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "04",
      "title": "Безопасные Graphify observation и query",
      "requirements": ["R09", "R13", "R17i", "R18i"],
      "blockedBy": ["01"],
      "wave": 2,
      "zone": ["scripts/lib/graphify/", "scripts/tests/graphify/"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "05",
      "title": "Обоснование, контракт Skill/пакета и полная проверка",
      "requirements": ["R01", "R02", "R03", "R09", "R10", "R11", "R13", "R14", "R17i", "R18i"],
      "blockedBy": ["02", "03", "04"],
      "wave": 3,
      "zone": ["SKILL.md", "references docs", "README.md", "SECURITY.md", "examples/", "package contract"],
      "status": "pending",
      "retries": 0,
      "repairs": 0
    }
  ],
  "singlePass": null,
  "tests": null,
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
