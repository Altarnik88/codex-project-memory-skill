# Project Memory для Codex

> **Правовой статус:** этот публичный, source-visible репозиторий предоставлен только как материал для просмотра и оценки. Лицензия на копирование, изменение, распространение или использование пока не выдана. Все команды получения, копирования, установки и запуска ниже предназначены исключительно для владельца или пользователей с отдельным разрешением. Публичная доступность исходников сама по себе разрешением не является.

Новый чат начинает работу почти с чистого листа. Даже если код и Git-история никуда не исчезли, у агента больше нет живого контекста: зачем проект устроен именно так, какие ограничения нельзя нарушать, что уже проверялось и насколько это доказательство устарело. `project-memory` сохраняет небольшой, проверяемый снимок такого контекста прямо рядом с репозиторием — и при этом постоянно напоминает, что память не заменяет исходники, Git и повторную проверку.

Это самостоятельная публичная упаковка Skill для Codex, предназначенная для оценки владельцем и отдельно авторизованными пользователями. В ней нет памяти какого-либо реального проекта, исходников приложения или пользовательских данных.

> Команды с буквальным путём `.codex/...` ниже предполагают, что текущая директория — корень целевого Git-репозитория. Из подкаталога или при глобальной установке укажите разрешённый вызывающей стороной абсолютный путь к `project-memory.mjs`; сам helper всё равно найдёт корень целевого worktree. Опциональный `--root` допустим только с точным путём к этому корню.

## Что хранится

Один полный snapshot содержит:

- устойчивые цели, архитектурные границы и рабочие правила;
- активную работу, решения, недавнюю работу и нерешённые вопросы;
- датированное validation evidence с точным scope;
- короткие следующие шаги;
- ссылки только на выбранные, закоммиченные текстовые файлы с SHA-256;
- снимок Git-состояния: `HEAD`, ветку, dirty-флаг и ограниченный fingerprint статуса.

Схема намеренно узкая: неизвестные поля запрещены, строки и массивы ограничены, абсолютные пути и многострочные дампы не принимаются. Память должна содержать безопасные выводы, а не сырой материал.

```mermaid
flowchart LR
    S["Исходники и Git"] -->|"проверка source hash и drift"| H["HISTORY.ndjson\nавторитетный журнал"]
    H -->|"последний snapshot"| C["CURRENT.json\nзаменяемая проекция"]
    C --> I["inspect в новом чате"]
    I -->|"перепроверить факты"| S
```

`HISTORY.ndjson` — авторитетный append-only журнал. События образуют линейную hash-chain: каждое содержит полный snapshot, хэш предыдущего события и собственные контрольные хэши. `CURRENT.json` — удобная проекция последнего события, которую можно заменить; чтение сообщает, если она отсутствует, устарела или невалидна, но не переписывает её. Следующий checkpoint согласует проекцию под эксклюзивной блокировкой.

## Что это гарантирует — и чего не гарантирует

Helper строго проверяет схему, размеры, форму журнала и hash-chain; ограничивает пути репозиторием; при подготовке checkpoint проверяет выбранные source refs против чистого committed `HEAD`; осторожно работает с lock-файлом, hard links и reparse/alias targets. `validate` проверяет журнал, hash-chain, projection и безопасность путей. Live source drift и Git drift показывает `inspect`; именно его нужно запускать, чтобы сравнить сохранённый snapshot с текущим checkout. Незавершённый хвост журнала без перевода строки читатели игнорируют, а checkpoint может восстановить состояние под блокировкой.

Но это не tamper-proof хранилище. Тот, кто может целиком переписать файлы и код проверки, может пересобрать цепочку. Это также не backup, не система авторизации, не DLP, не универсальный secret/PII scanner и не обещание обнаружить любой drift. Pattern scanning — best effort; успешные `lint`, dry run или `validate` не доказывают безопасность содержания. Исторический PASS остаётся датированным прошлым фактом, пока проверка не запущена снова.

Публичная v1 имеет жёсткий предел `HISTORY.ndjson` в 8 MiB и не делает автоматический rollover, архивирование, upgrade или reconciliation. Журнал один и линейный. Read-only команды допустимы в linked worktree, но `init` и checkpoint там отклоняются: расходящиеся журналы не сливаются, а union merge для hash-chained NDJSON небезопасен. Cross-platform CI настроен для Windows, Linux и macOS на Node 22/24, однако универсальная переносимость не обещается до успешного выполнения этой матрицы в опубликованном репозитории.

## Быстрый старт

Требуются Git и Node.js `>=22 <25`. Npm-зависимостей у runtime helper нет; Ajv используется только для проверки этой упаковки. Следующие действия разрешены только владельцу или пользователю, который отдельно получил права на использование.

### Получение исходников авторизованным пользователем

PowerShell:

```powershell
git clone https://github.com/Altarnik88/codex-project-memory-skill.git codex-project-memory-skill
Set-Location codex-project-memory-skill
```

POSIX shell:

```bash
git clone https://github.com/Altarnik88/codex-project-memory-skill.git codex-project-memory-skill
cd codex-project-memory-skill
```

Клонирование технически возможно из публичного репозитория, но текущий статус `UNLICENSED` не даёт широкой публике прав на дальнейшее копирование, изменение, распространение или использование.

### Project-local установка авторизованным пользователем

Перед копированием убедитесь, что `.codex/skills/project-memory` в целевом репозитории отсутствует. Project-local вариант можно коммитить вместе с целевым проектом только в пределах полученного разрешения.

PowerShell, запущенный в корне целевого репозитория:

```powershell
$packageRoot = Resolve-Path 'C:\authorized\path\codex-project-memory-skill'
New-Item -ItemType Directory -Force .codex\skills | Out-Null
Copy-Item -Recurse (Join-Path $packageRoot '.codex\skills\project-memory') .codex\skills\
node .codex\skills\project-memory\scripts\project-memory.mjs doctor
```

POSIX shell, запущенный в корне целевого репозитория:

```bash
package_root=/authorized/path/codex-project-memory-skill
mkdir -p .codex/skills
cp -R "$package_root/.codex/skills/project-memory" .codex/skills/
node .codex/skills/project-memory/scripts/project-memory.mjs doctor
```

После project-local установки и проверки, всё ещё из корня целевого репозитория:

```bash
node .codex/skills/project-memory/scripts/project-memory.mjs init
node .codex/skills/project-memory/scripts/project-memory.mjs inspect
```

`init` создаёт `.codex/project-memory/HISTORY.ndjson` и `CURRENT.json` с generic source-less snapshot. Он откажется поверх уже инициализированного store. До первого commit допустимы только пустые `sourceRefs`.

### Глобальная установка и invocation авторизованным пользователем

Глобальный каталог содержит только Skill. Runtime store по-прежнему создаётся в `<repo>/.codex/project-memory`, а не рядом с глобальной установкой. Перед копированием убедитесь, что глобального каталога `project-memory` ещё нет, чтобы не перезаписать другую установку. Для свежего целевого репозитория порядок первого запуска одинаков на всех платформах: `doctor`, затем `init`, затем `inspect`. `doctor` безопасно покажет неинициализированный store; если вызвать `inspect` до `init`, helper сообщит об отсутствующем авторитетном `HISTORY.ndjson` и не создаст его автоматически.

PowerShell:

```powershell
$packageRoot = Resolve-Path 'C:\authorized\path\codex-project-memory-skill'
New-Item -ItemType Directory -Force (Join-Path $env:USERPROFILE '.codex\skills') | Out-Null
Copy-Item -Recurse (Join-Path $packageRoot '.codex\skills\project-memory') (Join-Path $env:USERPROFILE '.codex\skills\')
$projectMemoryHelper = Join-Path $env:USERPROFILE '.codex\skills\project-memory\scripts\project-memory.mjs'
# Выполнять из корня целевого Git-репозитория:
node $projectMemoryHelper doctor
node $projectMemoryHelper init
node $projectMemoryHelper inspect
```

POSIX shell:

```bash
package_root=/authorized/path/codex-project-memory-skill
mkdir -p "$HOME/.codex/skills"
cp -R "$package_root/.codex/skills/project-memory" "$HOME/.codex/skills/"
project_memory_helper="$HOME/.codex/skills/project-memory/scripts/project-memory.mjs"
# Выполнять из корня целевого Git-репозитория:
node "$project_memory_helper" doctor
node "$project_memory_helper" init
node "$project_memory_helper" inspect
```

## Основные команды

Все примеры, кроме `snapshot template` и `--version`, выполняйте внутри целевого Git worktree.

```bash
# Версия helper
node .codex/skills/project-memory/scripts/project-memory.mjs --version

# Диагностика repo, worktree, store, lock и projection
node .codex/skills/project-memory/scripts/project-memory.mjs doctor

# Инициализация generic snapshot; только primary worktree
node .codex/skills/project-memory/scripts/project-memory.mjs init

# Получить полный template для нового snapshot
node .codex/skills/project-memory/scripts/project-memory.mjs snapshot template > snapshot.json

# Получить канонический путь и SHA-256 выбранного чистого файла из HEAD
node .codex/skills/project-memory/scripts/project-memory.mjs source hash docs/architecture.md

# Проверить подготовленный snapshot без записи
node .codex/skills/project-memory/scripts/project-memory.mjs lint --file snapshot.json
node .codex/skills/project-memory/scripts/project-memory.mjs checkpoint --dry-run --file snapshot.json

# Записать один полный snapshot; только coordinating/main agent
node .codex/skills/project-memory/scripts/project-memory.mjs checkpoint --file snapshot.json

# Прочитать актуальный контекст и drift
node .codex/skills/project-memory/scripts/project-memory.mjs inspect

# Проверить журнал, hash-chain, projection и безопасность путей
node .codex/skills/project-memory/scripts/project-memory.mjs validate

# Краткая история; tail ограничен диапазоном 1..100
node .codex/skills/project-memory/scripts/project-memory.mjs history --tail 10
```

Для checkpoint также поддерживается ровно один input через `--stdin`. `source hash` принимает Windows separators, а сохраняет forward slashes. Source ref должен быть существующим regular UTF-8 text file размером не более 1 MiB, tracked, non-ignored, clean в index/worktree, присутствовать в committed `HEAD` и совпадать с ним после LF-нормализации.

### Snapshot — это полная замена

Checkpoint принимает **полный** snapshot и заменяет им текущее логическое состояние; это не patch и не merge. Для существующего store скопируйте `.codex/project-memory/CURRENT.json` во временный рабочий файл, редактируйте копию и передайте именно её в `lint`/checkpoint. Никогда не редактируйте `CURRENT.json` или `HISTORY.ndjson` вручную.

PowerShell:

```powershell
Copy-Item .codex\project-memory\CURRENT.json project-memory.next.json
# Отредактируйте project-memory.next.json, сохранив все обязательные поля.
node .codex\skills\project-memory\scripts\project-memory.mjs lint --file project-memory.next.json
```

POSIX shell:

```bash
cp .codex/project-memory/CURRENT.json project-memory.next.json
# Отредактируйте project-memory.next.json, сохранив все обязательные поля.
node .codex/skills/project-memory/scripts/project-memory.mjs lint --file project-memory.next.json
```

Команда `snapshot template` предназначена для создания нового snapshot с нуля. Она не переносит текущее состояние и не должна использоваться как частичный update существующей памяти.

### Рабочий source-backed пример

В чистом clone этой упаковки есть небольшой committed anchor [`examples/source-anchor.md`](examples/source-anchor.md) и готовый [`examples/snapshot.source-backed.json`](examples/snapshot.source-backed.json). Авторизованный пользователь может проверить пример без записи store:

```bash
node .codex/skills/project-memory/scripts/project-memory.mjs source hash examples/source-anchor.md
node .codex/skills/project-memory/scripts/project-memory.mjs lint --file examples/snapshot.source-backed.json
node .codex/skills/project-memory/scripts/project-memory.mjs checkpoint --dry-run --file examples/snapshot.source-backed.json
```

Первая команда должна вернуть путь и LF-нормализованный SHA-256 `62af5258b065ded229d8519bc1e83f4e26e76dd7ce05af09ab3ac006e989c045`. В snapshot к ним добавлен короткий `purpose`: `Generic committed documentation anchor used by the source-backed example`. Для собственного проекта сначала выполните `source hash` над выбранным committed файлом, затем перенесите `path` и `contentSha256` в `sourceRefs`, добавьте безопасный `purpose` и ссылайтесь на этот path из соответствующих facts.

## Source-backed workflow

1. В начале нетривиальной задачи запустите `inspect`, но используйте результат только как карту.
2. Проверьте релевантные утверждения по текущим исходникам, Git и реальному окружению. Не превращайте старый validation result в текущий PASS.
3. Если задача создала действительно долговечный контекст, скопируйте текущую projection во временный файл и подготовьте полный replacement snapshot по [описанию схемы](.codex/skills/project-memory/references/schema.md) и [security workflow](.codex/skills/project-memory/references/security-workflow.md). Для нового store начните с template.
4. Добавьте только необходимые source refs через `source hash`. Не кладите в snapshot diff, логи, stdout/stderr, записи БД, секреты или персональные данные.
5. Запустите `lint`, затем `checkpoint --dry-run`, вручную просмотрите точный JSON и только после этого сделайте один checkpoint.
6. После записи выполните `validate`, затем `inspect`: первая команда проверяет структуру/цепочку/projection/path safety, вторая сообщает live source и Git drift. Коммитьте store лишь если политика целевого репозитория и полномочия задачи этого требуют.

Read-only, trivial, no-op и inconclusive задачи не должны создавать checkpoint. Запись выполняет только coordinating/main agent: это сохраняет одного владельца линейного журнала.

## Подключение через AGENTS.md

Готовый фрагмент находится в [`examples/AGENTS.snippet.md`](examples/AGENTS.snippet.md). Его смысл прост: обязать агента начать нетривиальную работу с read-only `inspect`, проверять память по живым источникам и разрешить checkpoint только координатору в конце действительно значимой задачи.

Если Skill установлен глобально, не вставляйте в AGENTS.md несуществующий project-local путь. Попросите агента разрешить путь установленного Skill и запускать helper из целевого worktree.

## Troubleshooting

- **`current location is not inside a Git worktree`** — перейдите внутрь целевого репозитория. Если используете `--root`, он должен указывать ровно на top-level текущего worktree.
- **`authoritative HISTORY.ndjson is missing`** — store не инициализирован или повреждён. Для нового репозитория используйте `init`; не создавайте journal вручную.
- **Projection `missing`, `stale` или `invalid`** — журнал остаётся авторитетным. Read-only команды ничего не чинят; следующий разрешённый checkpoint обновит проекцию под lock.
- **Lock conflict** — не удаляйте lock наугад. Сначала докажите, что writer не работает, проверьте metadata и common Git directory, затем выполните явную operator recovery по security workflow, после чего `doctor`, `validate` и dry run.
- **Source ref отклонён** — файл должен быть bounded UTF-8, tracked, committed, non-ignored и без staged/worktree изменений. Сначала завершите и закоммитьте именно этот источник или уберите ref из snapshot.
- **Linked worktree mutation refused** — записывайте journal только из primary worktree. Не копируйте и не сливайте расходящиеся stores.
- **8 MiB limit reached** — v1 fail-closed; автоматического rollover нет. Нужна отдельная, явно спроектированная миграция/архивация, которой этот пакет пока не предоставляет.
- **Sensitive-material rejection** — сообщение специально не повторяет найденное значение. Удалите сырые данные и запишите безопасное краткое утверждение; успешное повторное сканирование всё равно требует человеческого review.

Для проверки самого пакета:

```bash
npm ci --ignore-scripts
npm run check
npm run audit:dev
```

`check` проверяет публичную упаковку, schema/template, фиксированный payload Skill и запускает прямые тесты helper. `audit:dev` отдельно проверяет npm dependency graph, который нужен только для package/schema validation; у runtime helper npm-зависимостей нет.

## Лицензия и статус проекта

Репозиторий публичный и source-visible, но пока **не предоставляет лицензию на копирование, изменение, распространение или использование**. В `package.json` намеренно указано `UNLICENSED`, npm publication заблокирована через `private: true`, а вводящий в заблуждение `LICENSE` не добавлен. До выбора владельцем лицензии получите отдельное разрешение на любые описанные выше действия. Если владелец позже выберет, например, MIT или Apache-2.0, явно добавленная лицензия сможет разрешить публичное использование и reuse на её условиях.

Это неофициальный community project. Он не связан с OpenAI, не одобрен и не поддерживается OpenAI. Названия Codex и OpenAI используются только для описания совместимости.

## English summary

Project Memory is an unofficial Codex Skill for bounded, source-backed continuity across fresh chats. It keeps a hash-chained authoritative `HISTORY.ndjson`, a replaceable `CURRENT.json` projection, selected committed-source hashes, and bounded Git drift evidence. A checkpoint is a full replacement snapshot, never a patch or merge. Treat memory as navigation, not truth: `validate` checks the journal/chain/projection/path safety, while `inspect` reports live source and Git drift. The runtime has no npm dependencies, but Git and Node.js `>=22 <25` are required. Public v1 is capped at an 8 MiB linear journal, refuses mutation from linked worktrees, and uses best-effort sensitive-data guards. This source-visible repository is currently `UNLICENSED`; only the owner or separately authorized users may copy, install, modify, distribute, or use it. It is unofficial and not affiliated with OpenAI.
