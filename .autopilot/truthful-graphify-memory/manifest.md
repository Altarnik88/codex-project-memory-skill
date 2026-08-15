# Манифест требований

Источник: `2026-08-15-brief.md`. Строку из этого списка может снять **только пользователь**.

| ID | Из брифа (дословно) | Статус | Основание | Где |
|----|---------------------|--------|-----------|-----|
| R01 | «проанализировать наш Skill» | in-ticket | Прямое требование; продуктового форка нет | spec: история 1 → T01, T05 |
| R02 | «найти лучшие решения для создания и сохранения лучшей памяти проекта» | in-ticket | Первичные источники + независимый аудит | spec: история 2 → T01, T02, T05 |
| R03 | «чтобы агенты в чате в новых чатах помнили что было сделано» | in-ticket | Структурированный snapshot и стартовый inspect | spec: истории 3–4 → T03, T05 |
| R04 | «что сделано плохо» | in-ticket | Отдельные execution/verification/acceptance/freshness axes | spec: история 5 → T01, T03 |
| R05 | «какая конечная цель» | in-ticket | Явная user-backed final goal | spec: история 6 → T01, T03 |
| R06 | «какие задачи у проекта» | done | Стабильные task/attempt IDs, owner, criteria, dependencies | T01 `36ad329` |
| R07 | «с какими задачами агент или агенты не справились» | in-ticket | Failed/blocked связаны с task, attempt и owner | spec: история 9 → T01, T03 |
| R08 | «что именно произошло не так» | in-ticket | Failure contract с symptom, impact, unchanged и root cause | spec: история 10 → T01, T03 |
| R09 | «наш Skill также был совместим с https://github.com/Graphify-Labs/graphify» | in-ticket | Безопасное обнаружение, receipt и bounded query | spec: истории 11–12 → T01R, T04, T05 |
| R10 | «должен решить проблему с долгосрочной памятью» | in-ticket | Append-only события, детерминированная projection и миграция | spec: история 13 → T01, T01R, T02, T03, T05 |
| R11 | «чтобы главный агенты, суб-агенты, агенты в новых чаты точно понимали, что нужно делать» | in-ticket | Inspect JSON/text, handoff и coordinator reconciliation | spec: история 14 → T01, T01R, T03, T05 |
| R12 | «и критерии качества работы» | in-ticket | Критерии — отдельные адресуемые сущности | spec: история 15 → T01, T03 |
| R13 | «агенты должны точно и правдиво говорить если у них не получилась та или иная задача или цель» | in-ticket | Terminal states имеют обязательные объяснения и evidence | spec: история 16 → T01, T01R, T02, T03, T04, T05 |
| R14 | «агенты должны быть честны со мной на счет проделанной работы» | in-ticket | Выполнение, проверка, принятие и свежесть разделены | spec: история 17 → T01, T03, T05 |
| R15 | «делали выводы если что-то не получилось» | in-ticket | Failure требует lesson либо next action, повтор — новую гипотезу | spec: история 18 → T01, T03 |
| R16 | «или мне не понравилось» | in-ticket | User feedback имеет собственную authority и retention | spec: история 19 → T01, T03 |
| R17i | *(подразумевается)* найденные решения должны быть реализованы в каноническом Skill, документации, схеме и тестах репозитория | in-ticket | Подтверждено режимом Autopilot и правилами репозитория | spec: история 20 → T01, T01R, T02–T05 |
| R18i | *(подразумевается)* память не должна выдавать исторические утверждения за актуально проверенную истину | in-ticket | Freshness вычисляется live; конфликт даёт contested/unknown | spec: истории 21–22 → T01, T01R, T02–T05 |
| D01 | Код доказал: `goal.achieved` требует отличать обязательные task, но `TaskDef` не имел такого признака | done | Обнаружено в третьем ревью T01; служит R05/R13 | T01 `36ad329` |
| D02 | Код доказал: task-owned criterion создавал циклическую ссылку — task требовал criterion до создания, criterion требовал существующий task | done | Обнаружено в третьем ревью T01; служит R06/R12 | T01 `36ad329` |
| D03 | Код доказал: frozen caller object не является доказательством live freshness и позволял подделать completion authority | done | Обнаружено в третьем ревью T01; служит R13/R18i | T01 `36ad329` |
| D04 | Wave-2 migration attempt выявил gap core seam: нет parsing `--resume`/`--rollback`, exact routing `MIGRATION.v1-to-v2.json`, hooks `doctor`/`validate` и callback проверки archive digest | in-ticket | Требуется для явной безопасной миграции и fail-closed prepared-state; служит R02/R10/R13/R17i/R18i | T01R → T02 |
| D05 | Wave-2 continuity attempt выявил gap structured inspect/history seam: inspect envelope неполон, а linked v2 subject history не делегируется continuity | in-ticket | Требуется для truthful startup/handoff и first-class adverse history; служит R03/R10/R11/R13/R17i/R18i | T01R → T03 |
| D06 | Wave-2 Graphify attempt выявил gap CLI seam: нет `--graph`, `--timeout-ms` и безопасной `--` delimiter передачи argv в adapter | in-ticket | Требуется для bounded Graphify query без shell и ослабления unknown flags; служит R09/R13/R17i/R18i | T01R → T04 |
