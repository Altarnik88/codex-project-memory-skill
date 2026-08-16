# Манифест требований

Источник: `2026-08-15-brief.md`. Строку из этого списка может снять **только пользователь**.

| ID | Из брифа (дословно) | Статус | Основание | Где |
|----|---------------------|--------|-----------|-----|
| R01 | «проанализировать наш Skill» | in-ticket | Прямое требование; продуктового форка нет | spec: история 1 → T01, T05 |
| R02 | «найти лучшие решения для создания и сохранения лучшей памяти проекта» | in-ticket | Первичные источники + независимый аудит | spec: история 2 → T01; T01R/T01S failed evidence → T01T, T02, T05 |
| R03 | «чтобы агенты в чате в новых чатах помнили что было сделано» | in-ticket | Структурированный snapshot и стартовый inspect | spec: истории 3–4 → T01T, T03, T05 |
| R04 | «что сделано плохо» | in-ticket | Отдельные execution/verification/acceptance/freshness axes | spec: история 5 → T01, T01T, T03 |
| R05 | «какая конечная цель» | in-ticket | Явная user-backed final goal | spec: история 6 → T01, T01T, T03 |
| R06 | «какие задачи у проекта» | done | Стабильные task/attempt IDs, owner, criteria, dependencies | T01 `36ad329` |
| R07 | «с какими задачами агент или агенты не справились» | in-ticket | Failed/blocked связаны с task, attempt и owner | spec: история 9 → T01, T01T, T03 |
| R08 | «что именно произошло не так» | in-ticket | Failure contract с symptom, impact, unchanged и root cause | spec: история 10 → T01, T01T, T03 |
| R09 | «наш Skill также был совместим с https://github.com/Graphify-Labs/graphify» | in-ticket | Безопасное обнаружение, receipt и bounded query | T01R/T01S failed evidence → T01T, T04, T05 |
| R10 | «должен решить проблему с долгосрочной памятью» | in-ticket | Append-only события, детерминированная projection и миграция | T01R/T01S failed evidence → T01, T01T, T02, T03, T05 |
| R11 | «чтобы главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать» | in-ticket | Inspect JSON/text, handoff и coordinator reconciliation | T01R/T01S failed evidence → T01, T01T, T03, T05 |
| R12 | «и критерии качества работы» | in-ticket | Критерии — отдельные адресуемые сущности | spec: история 15 → T01, T01T, T03 |
| R13 | «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель» | in-ticket | Terminal states имеют обязательные объяснения и evidence | T01R/T01S failed evidence → T01, T01U, T01T, T02, T03, T04, T05 |
| R14 | «агенты должны быть честны со мной на счет проделанной работы» | in-ticket | Выполнение, проверка, принятие и свежесть разделены | spec: история 17 → T01, T01T, T03, T05 |
| R15 | «делали выводы если что-то не получилось» | in-ticket | Failure требует lesson либо next action, повтор — новую гипотезу | spec: история 18 → T01, T01T, T03 |
| R16 | «или мне не понравилось» | in-ticket | User feedback имеет собственную authority и retention | spec: история 19 → T01, T01T, T03 |
| R17i | *(подразумевается)* найденные решения должны быть реализованы в каноническом Skill, документации, схеме и тестах репозитория | in-ticket | Подтверждено режимом Autopilot и правилами репозитория | T01; T01R/T01S failed evidence; T01T, T02–T05 |
| R18i | *(подразумевается)* память не должна выдавать исторические утверждения за актуально проверенную истину | in-ticket | Freshness вычисляется live; конфликт даёт contested/unknown | T01; T01R/T01S failed evidence; T01U, T01T, T02–T05 |
| D01 | Код доказал: `goal.achieved` требует отличать обязательные task, но `TaskDef` не имел такого признака | done | Обнаружено в третьем ревью T01; служит R05/R13 | T01 `36ad329` |
| D02 | Код доказал: task-owned criterion создавал циклическую ссылку — task требовал criterion до создания, criterion требовал существующий task | done | Обнаружено в третьем ревью T01; служит R06/R12 | T01 `36ad329` |
| D03 | Код доказал: frozen caller object не является доказательством live freshness и позволял подделать completion authority | done | Обнаружено в третьем ревью T01; служит R13/R18i | T01 `36ad329` |
| D04 | Wave-2 migration attempt выявил gap core seam: нет parsing `--resume`/`--rollback`, exact routing `MIGRATION.v1-to-v2.json`, hooks `doctor`/`validate` и callback проверки archive digest | in-ticket | T01R не прошёл final review; решение сохраняется и закрывается fresh core pass | T01R/T01S failed evidence → T01T → T02 |
| D05 | Wave-2 continuity attempt выявил gap structured inspect/history seam: inspect envelope неполон, а linked v2 subject history не делегируется continuity | in-ticket | T01R не прошёл final review; D08/D09 уточняют buildable inspect/v1 contract | T01R/T01S failed evidence → T01T → T03 |
| D06 | Wave-2 Graphify attempt выявил gap CLI seam: нет `--graph`, `--timeout-ms` и безопасной `--` delimiter передачи argv в adapter | in-ticket | T01R не прошёл final review; решение сохраняется с D10/D11 | T01R/T01S failed evidence → T01T → T04 |
| D07 | Prepared marker должен блокировать все mutations, включая direct/public `appendV2`, без общего bypass | in-ticket | CLI-only routing недостаточно; write barrier обязан жить также в store/journal-v2; служит R10/R13/R17i/R18i | T01T → T02 |
| D08 | Inspect требует semantic closure: goal-only failures, coupled feedback, stateful handoff outcome, full assignment и selected evidence locators | in-ticket | Final blind review доказал, что shape-only envelope допускает ложные combinations; служит R03–R05/R07–R08/R11–R16/R17i/R18i | T01T → T03 |
| D09 | v1 сохраняет raw legacy inspect/history, а additive `inspect --json` даёт отдельный bounded `legacy-v1`; typed handoff до migration запрещён | in-ticket | Устраняет противоречие между byte compatibility и fresh-chat protocol без inference; служит R03/R10/R11/R13/R17i/R18i | T01T → T03 |
| D10 | Единственный `GraphifyReceiptV1` находится в v2 contract и переиспользуется inspect/adapter; `not_present` сохраняет независимые live facts | in-ticket | Старый `$def` и новый inspect shape расходились; служит R09/R13/R17i/R18i | T01T → T04 → T05 |
| D11 | Empty argv — exit 2; malformed `.codex`/store component — exit 3/no mutation; leading-dash graph path — opaque argv; categories/bounds закрыты | in-ticket | Закрывает robustness/security gaps final review; служит R09/R10/R13/R17i/R18i | T01T → T03/T04 |
| D12 | T01R завершён как failed после 3 repair cycles и final blind review; два reviewer read-only workspace-root вызова дали exit 3 generic/no data/no writes, затем store больше не трогался | done | Это предел доступного evidence, а не finding о store; служит R13/R14/R18i | spec «Решения восстановления»; state T01R outcome |
| D13 | Core truth closure задаётся и принимается одной закрытой executable matrix: direct append validation, replay, bounded projection data semantics, inspect schema/semantic fixtures, v1 additive compatibility и frozen I/O access/side-effect contracts; schema-expressible canonical checks и semantic-only NFC checks разделены, но обязательны совместно | in-ticket | Код и три свежих blind-review прохода T01S доказали, что point repairs оставляют межповерхностные противоречия; live freshness и actual inspect/history observations остаются T03 acceptance; служит R02–R05/R07–R18i | T01U → T01T |
| D14 | Exhaustive all-event fixture обязан связывать failure `approachId`/`hypothesisId` с той же exact attempt, которой принадлежит task failure, и имеет отдельного владельца, чтобы exact ten-path boundary T01T не ослаблялась | in-ticket | Hard-stop T01T выявил, что contract-aligned fixture лежит в `all-event-paths.test.mjs` вне его exact зоны; отдельный test-only prerequisite служит R13/R18i/D13 без production/schema edits | T01U → T01T |
