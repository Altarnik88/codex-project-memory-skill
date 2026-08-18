# Спецификация: правдивая долговременная память проекта v2

> **Статус документа после brief 2026-08-17.** Разделы v2 ниже сохраняют
> исторический контракт и evidence принятых/проваленных тасков T01–T01Y; они не
> являются пользовательским принятием и не покрывают новый brief. Авторитетный
> successor contract для оставшейся работы находится в конце документа в разделе
> «Amendment 2026-08-17». При несовместимости successor имеет приоритет только для
> новых событий/CLI views; сохранённые v1/v2 bytes не переинтерпретируются.

## Задача

Новый чат, координатор и субагент должны получать одну и ту же ограниченную карту проекта: конечную цель, критерии качества, текущие таски, владельцев и попытки, а также честную историю провалов, блокеров и пользовательского неприятия. Сегодня v1 безопасно хранит полные снимки и хорошо обнаруживает drift, но свободные строки `status` и общие массивы не позволяют машинно отличить «код написан» от «проверка пройдена», «пользователь принял» от «агент так решил» и «когда-то было PASS» от «проверено сейчас».

## Конечная цель

Выпустить Project Memory Skill v2, который после нового `inspect` позволяет агенту без домысливания ответить:

1. какова явно зафиксированная конечная цель пользователя и действующие критерии качества;
2. что запланировано, выполняется, реализовано, заблокировано, провалено или завершено, кем и в какой попытке;
3. что реально проверено, кем, когда, в каком scope и остаётся ли это доказательство свежим;
4. что пользователь принял, отверг или ещё не оценивал;
5. что пошло не так, какая первопричина подтверждена либо только предполагается, какой урок и следующий отличный подход сохранены;
6. какие утверждения спорны, устарели или требуют проверки по текущим источникам;
7. использовался ли Graphify только для ориентации и каковы точные границы такого evidence.

Skill уменьшает потерю контекста и ложные заявления, но не гарантирует полное вспоминание или послушание модели. Авторитетом остаются текущие источники, Git, повторяемая проверка и явные слова пользователя.

## Решение

Минимальный связный v2 состоит из пяти частей:

- авторитетный append-only журнал типизированных событий v2 с одним координатором-писателем, hash-chain и теми же fail-closed файловыми защитами, что у v1;
- детерминированная, заменяемая проекция `CURRENT.json`, вычисляемая только из журнала;
- явная миграция v1 в новый epoch без переписывания или смыслового толкования старых `status`;
- человекочитаемый `inspect` и стабильный `inspect --json`, где execution, verification, user acceptance и freshness показаны раздельно;
- необязательный адаптер Graphify, который наблюдает bounded provenance и запускает только явно запрошенные `query | path | explain`; результат графа остаётся подсказкой для выбора исходников, а не истиной проекта.

## Аудит и обоснование выбранного дизайна

Первый deliverable реализации — `.codex/skills/project-memory/references/v2-design-rationale.md`. Это не новый research pass, а проверяемая выжимка из уже выполненного анализа. Документ обязан содержать:

- таблицу `v1 capability → сохранено/изменено → тест`, включая hash-chain, full-snapshot compatibility, source/Git drift, bounds, exclusive writer, lock, fsync, atomic projection и filesystem containment;
- сравнение минимум с пятью рассмотренными вариантами: расширенный mutable snapshot, raw transcript/session replay, model-generated free-form memory, embeddings/vector retrieval как authority, typed event journal с deterministic projections и Graphify как authority;
- для каждого варианта: continuity, truth/freshness, adverse-outcome retention, coordinator/subagent handoff, privacy, migration cost и failure mode;
- primary-source rationale с version/date и прямой ссылкой для каждого заимствованного принципа; research-файлы Autopilot не копируются в runtime package и не становятся authority;
- decision record: выбран typed journal + projections, потому что только он одновременно сохраняет audit history, разводит четыре оси истины, допускает deterministic rebuild и оставляет Graphify retrieval-only. Проигрыш — сложнее schema/migration и bounded journal; он принят явно;
- список отвергнутых обещаний: память не гарантирует compliance модели, provenance не доказывает truth, hash-chain не tamper-proof, retrieval не даёт complete recall.

Package validation требует этот документ, проверяет его обязательные заголовки и version-qualified Graphify boundary. Acceptance-review сопоставляет каждое архитектурное решение ниже с этой таблицей; новая конструкция без строки rationale или родительского requirement не допускается в build.

## Пользовательские истории

| # | Метка | История | Приёмка |
|---|---|---|---|
| 1 | R01 | Как владелец Skill, я вижу документированный разрыв между v1 и v2, чтобы изменение исправляло реальную слабость, а не переписывало рабочие защиты | проверки v1 остаются зелёными; каждая новая сущность закрывает названный пробел v1 |
| 2 | R02 | Как новый агент, я получаю структурированную память, связанную с источниками и событиями, чтобы не полагаться на свободный пересказ | journal → projection воспроизводим побайтно; каждое текущее утверждение имеет provenance |
| 3 | R03 | Как агент в новом чате, я одним `inspect` получаю цель, критерии, незавершённую работу и следующий шаг | текстовый и JSON inspect показывают одинаковые IDs и состояния |
| 4 | R03.1 | Как агент, я могу углубиться по стабильному ID, не загружая всю историю | `inspect --json` и `history --subject <id>` дают адресуемый путь к событиям |
| 5 | R04 | Как пользователь, я вижу, что было сделано плохо, даже если техническая реализация существует | failed verification, rejected acceptance и dissatisfaction выводятся отдельно и не исчезают из проекции |
| 6 | R05 | Как пользователь, я задаю одну явную конечную цель, чтобы работа не оптимизировалась под догадку агента | `finalGoalId` обязателен перед созданием обычных тасков; миграция его не угадывает |
| 7 | R06 | Как координатор, я раскладываю проект на таски со стабильными ID, зависимостями, scope и владельцами | schema и переходы отклоняют безымянный таск, отсутствующего владельца и неизвестную зависимость |
| 8 | R06.1 | Как координатор, я сохраняю каждую попытку отдельно, чтобы повторный запуск не переписал прошлый результат | ordinal попыток монотонен; outcome и owner каждой попытки неизменяемы |
| 9 | R07 | Как пользователь, я вижу, с каким таском и какой агент не справился | `failed`/`blocked` невозможны без task, attempt и owner; inspect показывает их вместе |
| 10 | R08 | Как следующий агент, я понимаю, что именно пошло не так на уровне таска или всей цели и что не было затронуто | failure имеет goal/task subject, responsible actor/boundary, bounded symptom, impact, unchanged, evidence и root-cause state |
| 11 | R09 | Как пользователь Graphify, я могу безопасно использовать его рядом с Project Memory | отсутствие Graphify не мешает Skill; observation/query дают bounded receipt и не меняют authority |
| 12 | R09.1 | Как пользователь, я не принимаю совпадение `built_at_commit` или exit 0 `check-update` за свежесть графа | эти сигналы никогда сами не дают `current_for_scope`; тест фиксирует формулировку |
| 13 | R10 | Как новый чат, я восстанавливаю долговременную последовательность решений и неблагоприятных исходов | журнал сохраняет события, проекция восстанавливается после удаления/порчи, adverse records не компактизируются из authority |
| 14 | R11 | Как координатор, я выдаю субагенту bounded handoff и принимаю его отчёт отдельно от его самооценки | subagent может `reported`; только coordinator может `accepted`/`rejected`; report не завершает таск сам |
| 14a | R11.1 | Как главный агент в новом чате, я автоматически начинаю с канонического bounded inspect, а субагент получает только свой handoff view | SKILL/AGENTS содержат exact start protocol; fixtures доказывают coordinator и handoff JSON views; отсутствие вызова не выдаётся за гарантируемое |
| 15 | R12 | Как пользователь, я вижу точные критерии качества и требуемое evidence | каждый пользовательский таск связан минимум с одним активным criterion; waiver требует user event |
| 16 | R13 | Как пользователь, я не получаю слово «завершено», если проверка не пройдена и не свежа | переход к `completed` отклоняется без current passing evidence всех неотменённых критериев |
| 17 | R14 | Как пользователь, я различаю сделанное, проверенное, принятое и свежее | четыре оси имеют отдельные enums, provenance и rendering; ни одна не вычисляется из другой строкой `status` |
| 18 | R15 | Как следующий агент, я не повторяю бездумно неудачный подход | terminal failure требует `lessonId` или `nextAction`; новая попытка после failure называет новый hypothesis/approach |
| 19 | R16 | Как пользователь, я сохраняю своё «не нравится» как отдельное решение и вывод к следующей попытке, а не как комментарий агента | rejection/dissatisfaction требует `user_message` evidence плюс lesson/next action/correction plan; retry ссылается на feedback и auditable changed approach fields |
| 20 | R17i | Как сопровождающий, я получаю согласованный helper, schema, template, Skill, docs, examples и tests | package validator проверяет взаимное соответствие; `npm run check` и `npm run audit:dev` проходят |
| 21 | R18i | Как новый агент, я не выдаю исторический результат за текущий | freshness вычисляется при inspect из policy, времени и live drift; сохранённое поле freshness отклоняется |
| 22 | R18i.1 | Как агент, я воздерживаюсь от вывода при споре или недоступном источнике | unresolved contradiction → `contested`; unreadable/unruled evidence → `unknown`, не PASS |

## Модель v2

### Событийный envelope

Каждая строка v2-журнала — один JSON object и завершающий LF. Envelope имеет только следующие поля:

```text
schemaVersion=2, epochId, sequence, eventId, eventType,
recordedAt, occurredAt,
actor { kind, id, role, runId?, parentRunId? },
subject { type, id }, goalId?, taskId?,
supersedes[], contradicts[], evidenceRefs[],
sensitivity, payload, workspaceAtRecord,
previousEventHash, eventHash
```

- `recordedAt` выставляет helper; `occurredAt` поставляет caller и оно не может быть позже `recordedAt` более чем на 5 минут.
- `sequence` начинается с 1 в каждом epoch и монотонен; `eventId` уникален во всём store.
- IDs имеют форму `<type>-<lowercase-slug-or-uuid>`, 3–80 ASCII-символов, и после появления не переиспользуются.
- `sensitivity`: `public | internal | restricted`. Метка не разрешает запрещённое содержимое.
- Хэш — SHA-256 от RFC 8785 canonical JSON envelope без `eventHash`; первый `previousEventHash` равен 64 нулям. Schema запрещает float, non-finite number, неизвестные поля и значения, которые нельзя канонизировать одинаково.
- Размер draft/event — не более 64 KiB, строка — не более 2 000 символов, массив — не более 50 элементов. Журнал v2 fail-closed на 8 MiB в этом срезе.

Разрешённые семейства `eventType`:

```text
project.initialized
goal.declared | goal.revised | goal.blocked | goal.reopened | goal.abandoned |
goal.retired | goal.achieved
criterion.declared | criterion.revised | criterion.waived_by_user |
criterion.reactivated | criterion.retired
task.planned | task.revised | task.started | task.implemented | task.blocked | task.failed |
task.completed | task.abandoned | task.reopened
attempt.started | attempt.reported
claim.asserted | claim.verified | claim.disputed | claim.superseded | claim.retracted
evidence.recorded
failure.recorded
feedback.satisfied | feedback.dissatisfied | feedback.rejected | feedback.correction
handoff.assigned | handoff.reported | handoff.accepted | handoff.rejected | handoff.cancelled
lesson.recorded
decision.recorded | decision.revised
migration.v1_imported | migration.v1_records_imported
```

### Авторитетный schema contract

До helper-кода создаются и package validator-ом фиксируются четыре machine-readable Draft 2020-12 JSON Schema:

```text
references/v2-contract.schema.json      $defs и discriminated union всех event drafts/envelopes
references/projection-v2.schema.json    полный CURRENT.json v2
references/inspect-v1.schema.json       стабильный machine inspect seam
assets/init-v2.template.json            валидный project + final-goal input
```

Эти schemas, а не таблицы-примеры в документации, являются единственным структурным контрактом. Для каждого object стоит `additionalProperties:false`; каждый enum закрыт; every event type присутствует ровно в одной `oneOf` branch с парой `eventType: const` + exact `payload`. Validator имеет meta-test: множество event types в schema равно множеству CLI templates, reducer handlers, transition rows и documentation rows. Любое расхождение ломает `npm run check`.

Общие `$defs` полностью задаются так:

- `ActorRef = {kind,id,role,runId?,parentRunId?}`; `SubjectRef = {type,id}`; все ID/string/path/time/hash используют bounds envelope выше;
- `ProjectDef = {projectId,name,identity,implementationBoundaries[],operatingRules[]}`;
- `GoalDef = {goalId,title,outcome,isFinal,parentGoalId?,authority,basis,criterionIds[]}`;
- `CriterionDef = {criterionId,ownerType,ownerId,condition,scope,requiredEvidenceKinds[],freshnessPolicy,waivableByUser}`;
- `TaskDef = {taskId,goalId,title,scope,pathOwnership[],owner,dependencyIds[],criterionIds[],userFacing,requiredForGoal}`;
- `AttemptDef = {attemptId,taskId,ordinal,owner,approachId,hypothesisId,approachSummary,changeSummary?,retryJustification?,respondsToFailureId?,respondsToFeedbackId?}`;
- `ClaimDef = {claimId,subject,predicate,scopeKey,cardinality,value,valueKey?,basis,authority}`;
- `EvidenceDef = {evidenceId,kind,subjectId,scope,locator,sourceVersion?,contentDigest?,observedAt,verifier,method,outcome,policy,sourceRefs[],workspaceAtObservation?,sensitivity}`;
- `FailureDef = {failureId,subject:{type:"goal"|"task",id},attemptId?,owner?,responsibleBoundary?,terminal,approachId,hypothesisId,symptomClass,observedSymptom,impact,unchanged[],rootCause,evidenceRefs[],retryCount,lessonId?,nextAction?}`;
- `FeedbackDef = {feedbackId,subjectId,disposition,acceptanceEffect,statement,evidenceRef,baselineApproachId?,baselineHypothesisId?,lessonId?,nextAction?,correctionPlan?,supersedesFeedbackId?}`;
- `HandoffDef = {handoffId,taskId,assignmentId,parentRunId,owner,scope,pathOwnership[],criterionIds[],deliverables[],prohibitedActions[]}`;
- `ArtifactRef = {path,contentSha256?}`; `HandoffReport = {handoffId,attemptId,outcome,summary,changedArtifacts:ArtifactRef[],evidenceRefs[],failureIds[],uncertainties[],nextAction?}`;
- `GraphifyReceiptV1 = {receiptId,adapterVersion:1,state,graphifyVersion,graphPath,repositoryHead,workspaceDirty,observedAt,scope,limitations[],byteSize?,rawSha256?,builtAtCommit?}`;
- `LessonDef = {lessonId,taskId?,failureId?,summary,nextDifferentAction?,evidenceRefs[]}`;
- `DecisionDef = {decisionId,subjectId,choice,rationale,evidenceRefs[]}`;
- `SourceRef = {path,purpose,contentSha256}` и `WorkspaceObservation = {head,branch,dirty,statusFingerprint,fingerprintPartial,capturedAt}` сохраняют v1 semantics/bounds.

Все поля `*Id` — один stable ID, `*Ids`/`*Refs` — массивы stable IDs соответствующего типа, кроме явно typed `SourceRef`/`ArtifactRef`. Boundary/rule/deliverable/uncertainty/next-action fields — bounded sanitized single-line strings; canonical text обязан быть trim-stable Unicode NFC и не содержать `Cc|Cf`. Path/locator fields — bounded canonical repo-relative forward-slash paths без absolute/drive/UNC форм, empty, `.` и `..` segments. Schemas задают `minItems`, whole-item uniqueness и локальные conditionals; JSON Schema отвечает за shape/bounds, reducer — за существование journal-ссылок и state transitions. Primary-ID uniqueness внутри record arrays, nested ID/ref uniqueness и dynamic membership между массивами уже построенного inspect view не выражаются Draft 2020-12 и принадлежат отдельному post-schema domain seam ниже.

`freshnessPolicy` — discriminated union: `{kind:"immutable_until_superseded"}`, `{kind:"source_digest"}`, `{kind:"max_age",maxAgeSeconds:1..31536000}` или `{kind:"not_applicable"}`. `rootCause={state,summary}`. `terminal=failed|blocked|abandoned|inconclusive`. `authority=user|repository|tool|coordinator|subagent|migration`.

Feedback schema couples fields: `satisfied→accept`, `rejected→reject`, `dissatisfied→keep_pending|reject`; correction выбирает одну из этих же валидных пар и обязана supersede current active feedback того же subject. `dissatisfied` и `rejected` дополнительно требуют `baselineApproachId`, `baselineHypothesisId` и минимум одно из `lessonId | nextAction | correctionPlan`; пустое недовольство без вывода/действия отклоняется.

`GraphifyReceiptV1` определяется ровно один раз в `v2-contract.schema.json`; `inspect-v1.schema.json` и JSON output `graphify observe` ссылаются на этот `$def`, а не дублируют форму. `state` в этом срезе закрыт значениями `not_present | observed_unverified | commit_aligned_only | stale_known`; `current_for_scope` не разрешён до отдельного authorized refresh protocol и новой версии receipt. `graphifyVersion: Text|null`, `repositoryHead: GitSha|"unavailable"` и `workspaceDirty: boolean|null` — независимые live observations. Каждый GitSha — canonical lowercase hex ровно 40 или 64 chars. При `not_present` независимые observations сохраняют реальные значения, но `byteSize`, `rawSha256` и `builtAtCommit` обязаны отсутствовать. Для трёх состояний с найденным graph обязательны `byteSize` и `rawSha256`; `commit_aligned_only` дополнительно требует equal-width `repositoryHead`/`builtAtCommit` и exact string equality. `limitations` имеет `minItems:1,maxItems:50`; все receipt objects закрыты и bounded. После schema validation и inspect, и T04 adapter вызывают shared semantic seam ниже до acceptance/emission receipt.

Failure conditional schema: task subject требует `attemptId`, а owner совпадает с attempt owner; goal subject допускает отсутствие attempt, но требует ровно одно или оба из `owner | responsibleBoundary`. Любой failure независимо от subject требует bounded symptom/impact/unchanged/rootCause/evidence и минимум одно из `lessonId | nextAction`. `rootCause.state` остаётся `confirmed|hypothesis|unknown`: отсутствие task не разрешает выдавать гипотезу за подтверждённую причину.

Полные payload branches:

| Event | Exact required payload |
|---|---|
| `project.initialized` | `{project: ProjectDef, initialization: "new"|"migration"}` |
| `goal.declared` | `{goal: GoalDef, evidenceRef}` |
| `goal.revised` | `{goal: GoalDef, replacesEventId, reason, evidenceRef}` |
| `goal.blocked` | `{failureId}`; failure subject обязан быть этим goal и terminal=`blocked` |
| `goal.reopened` | `{priorEventId, reason, evidenceRef}` |
| `goal.abandoned` | `{failureId,evidenceRef}`; failure subject обязан быть этим goal и terminal=`abandoned` |
| `goal.retired` | `{reason, evidenceRef}` |
| `goal.achieved` | `{criterionEvidenceRefs[], acceptanceFeedbackId}` |
| `criterion.declared` | `{criterion: CriterionDef}` |
| `criterion.revised` | `{criterion: CriterionDef, replacesEventId, reason}` |
| `criterion.waived_by_user` | `{reason, evidenceRef}` |
| `criterion.reactivated` | `{reason, evidenceRef}` |
| `criterion.retired` | `{reason, replacementCriterionId?}` |
| `task.planned` | `{task: TaskDef}` |
| `task.revised` | `{task: TaskDef, replacesEventId, reason}`; допускается только до старта, сохраняет `taskId`, `goalId`, `owner`, `userFacing` и `requiredForGoal` |
| `task.started` | `{attemptId}` |
| `task.implemented` | `{attemptId, deliverableEvidenceRefs[]}` |
| `task.blocked` / `task.failed` | `{attemptId, failureId}` |
| `task.completed` | `{attemptId, criterionEvidenceRefs[]}` |
| `task.abandoned` | `{attemptId?, reason, evidenceRefs[]}` |
| `task.reopened` | `{priorEventId, reason, evidenceRefs[], triggerFeedbackId?}` |
| `attempt.started` | `{attempt: AttemptDef}` |
| `attempt.reported` | `{attemptId,outcome,endedAt,summary,evidenceRefs[],failureId?}` |
| `claim.asserted` | `{claim: ClaimDef,evidenceRefs[]}` |
| `claim.verified` | `{claimId,evidenceRefs[]}` |
| `claim.disputed` | `{claimIds[],reason,evidenceRefs[]}` |
| `claim.superseded` | `{claimId,replacementClaimId,evidenceRefs[]}` |
| `claim.retracted` | `{claimId,reason,evidenceRefs[]}` |
| `evidence.recorded` | `{evidence: EvidenceDef}` |
| `failure.recorded` | `{failure: FailureDef}` |
| `feedback.satisfied` / `dissatisfied` / `rejected` | event-specific closed payload branch `{feedback: FeedbackDef}` whose `feedback.disposition` is the event's const; a generic FeedbackDef-only branch is invalid |
| `feedback.correction` | event-specific closed payload branch `{feedback: FeedbackDef}` with required `supersedesFeedbackId` and any final disposition enum |
| `handoff.assigned` | `{handoff: HandoffDef}` |
| `handoff.reported` | `{report: HandoffReport}` |
| `handoff.accepted` / `rejected` | `{handoffId,reportEventId,reason,evidenceRefs[]}` |
| `handoff.cancelled` | `{handoffId,reason,evidenceRefs[]}` |
| `lesson.recorded` | `{lesson: LessonDef}` |
| `decision.recorded` | `{decision: DecisionDef}` |
| `decision.revised` | `{decision: DecisionDef,replacesEventId,reason}` |
| `migration.v1_imported` | `{archiveHistory,archiveCurrent?,historyBytes,historySha256,currentSha256?,eventCount,finalEventHash,recordChunkCount}` |
| `migration.v1_records_imported` | `{importEventId,chunkIndex,records[]}`; chunks contiguous, 0-based, each ≤50 records |

`legacyRecords[]` содержит только `{legacyId,kind,summary,legacyStatus?,checkedAt?,sourceRefs[]}`. Ни один payload не использует generic patch/merge: revision несёт полную replacement definition, поэтому fold однозначен.

### Точные enums

| Ось / сущность | Значения |
|---|---|
| `actor.kind` | `user | coordinator | subagent | tool | migration` |
| goal lifecycle | `active | achieved | blocked | abandoned | retired` |
| criterion lifecycle | `active | waived_by_user | retired` |
| task execution | `planned | in_progress | implemented | blocked | failed | completed | abandoned` |
| attempt outcome | `in_progress | succeeded | failed | blocked | inconclusive | abandoned` |
| verification | `not_run | passed | failed | inconclusive | not_applicable` |
| user acceptance | `pending | accepted | rejected | not_requested` |
| computed freshness | `fresh | stale | unknown | not_applicable` |
| claim basis | `user_stated | source_observed | tool_observed | agent_reported | agent_inferred | legacy_unverified` |
| claim lifecycle | `active | superseded | retracted | contested` |
| evidence kind | `git_blob | file | command | test | browser_render | url | user_message | agent_report | graphify_receipt` |
| evidence outcome | `passed | failed | inconclusive | observed` |
| freshness policy | `immutable_until_superseded | source_digest | max_age | not_applicable` |
| root-cause state | `confirmed | hypothesis | unknown` |
| handoff state | `assigned | reported | accepted | rejected | cancelled` |
| feedback disposition | `satisfied | dissatisfied | rejected` |
| feedback acceptance effect | `accept | reject | keep_pending` |
| Graphify receipt state v1 | `not_present | observed_unverified | commit_aligned_only | stale_known` (`current_for_scope` требует будущей версии receipt + authorized refresh и здесь невалиден) |

Freshness никогда не принимается во входном draft и не хранится как авторитетный факт. Она вычисляется на момент чтения:

- `immutable_until_superseded`: `fresh`, пока evidence/claim active и не superseded/retracted;
- `source_digest`: `fresh`, если каждый bounded source ref доступен и digest совпадает; drift даёт `stale`, недоступность — `unknown`;
- `max_age`: дополнительно требует `now <= observedAt + maxAgeSeconds`; истечение даёт `stale`;
- `not_applicable`: `not_applicable`.

Для mutable environment/deployment/browser/security/web evidence обязателен `max_age`. Для `user_message` и объявленной цели допустим `immutable_until_superseded`. Git blob digest доказывает равенство байтов, но не корректность поведения.

### Полные state machines

Неуказанный переход запрещён. `from=*` ниже означает только перечисленные состояния, не wildcard реализации.

| Goal from | Event | Goal to | Дополнительное условие |
|---|---|---|---|
| absent | `goal.declared` | active | user evidence; единственный `isFinal` |
| active | `goal.revised` | active | full replacement, тот же goalId; final меняет только user |
| active | `goal.blocked` | blocked | first-class goal failure terminal blocked, owner/responsible boundary, evidence и lesson/next action |
| blocked | `goal.reopened` | active | blocker disposition записан |
| abandoned, achieved | `goal.reopened` | active | user evidence для final goal |
| active, blocked | `goal.abandoned` | abandoned | first-class goal failure terminal abandoned + user evidence для final goal |
| active, blocked, abandoned | `goal.retired` | retired | только `isFinal=false`; final goal в этом срезе можно revise/reopen, но нельзя удалить/retire |
| active | `goal.achieved` | achieved | критерии passed+fresh, таски completed, acceptance accepted |
| retired | — | retired | terminal; нужен новый goalId |

| Criterion from | Event | Criterion to | Дополнительное условие |
|---|---|---|---|
| absent | `criterion.declared` | active | owner существует |
| active | `criterion.revised` | active | full replacement, тот же ID |
| active | `criterion.waived_by_user` | waived_by_user | `waivableByUser=true`, user evidence |
| waived_by_user | `criterion.reactivated` | active | user evidence |
| active, waived_by_user | `criterion.retired` | retired | причина; ссылки тасков должны быть заменены или таски terminal |
| retired | — | retired | terminal |

| Task from | Event | Task to | Дополнительное условие |
|---|---|---|---|
| absent | `task.planned` | planned | final goal есть; deps/criteria/owner валидны |
| planned | `task.revised` | planned | full definition replacement; same ID/goal/owner/`userFacing`/`requiredForGoal`; every new ref exists |
| planned | `task.started` | in_progress | matching open attempt |
| in_progress | `task.implemented` | implemented | deliverable evidence существует |
| planned, in_progress, implemented | `task.blocked` | blocked | matching blocker failure; open attempt terminal blocked |
| in_progress, implemented | `task.failed` | failed | matching failed failure/attempt |
| implemented | `task.completed` | completed | attempt succeeded; все критерии passed+fresh |
| planned, in_progress, implemented, blocked | `task.abandoned` | abandoned | reason/evidence; если attempt открыт, он сначала terminal abandoned |
| blocked, failed, completed, abandoned | `task.reopened` | planned | prior terminal event; completed/rejected work требует `triggerFeedbackId` user correction/new criterion |
| completed, failed, abandoned | — | same | иначе terminal |

| Attempt from | Event | Attempt to | Дополнительное условие |
|---|---|---|---|
| absent | `attempt.started` | in_progress | ordinal=previous+1; task planned; один open attempt |
| in_progress | `attempt.reported` | succeeded, failed, blocked, inconclusive или abandoned | `endedAt>=occurredAt`; failureId обязателен для failed/blocked/inconclusive |
| любое terminal | — | same | immutable; новая работа = новый attemptId |

| Handoff from | Event | Handoff to | Дополнительное условие |
|---|---|---|---|
| absent | `handoff.assigned` | assigned | coordinator actor, task/scope/criteria существуют |
| assigned | `handoff.reported` | reported | assigned subagent, один canonical report |
| reported | `handoff.accepted` | accepted | coordinator reason/evidence; accepted state сохраняет outcome canonical report |
| reported | `handoff.rejected` | rejected | coordinator reason/evidence; rejected state сохраняет outcome canonical report |
| assigned, reported | `handoff.cancelled` | cancelled | coordinator reason/evidence |
| accepted, rejected, cancelled | — | same | terminal; reassignment = новый handoffId |

В проекции и inspect `assigned` не может содержать report outcome; `reported`, `accepted` и `rejected` обязаны содержать его. `accepted|rejected` дополнительно требуют decision reason и непустые coordinator evidence refs. `cancelled` требует reason/evidence и может содержать report outcome только если cancellation последовал после `reported`. Эти условия не выводятся из timestamp или наличия необязательного поля — schema/reducer проверяют state/event linkage.

Feedback events immutable; текущая disposition вычисляется по explicit supersession chain для одного subject:

| Current disposition | Event | New disposition / acceptance |
|---|---|---|
| none/pending | `feedback.satisfied` | satisfied / accepted (`accept`) |
| none/pending | `feedback.dissatisfied` | dissatisfied / pending (`keep_pending`) или rejected (`reject`) по payload |
| none/pending | `feedback.rejected` | rejected / rejected (`reject`) |
| satisfied, dissatisfied, rejected | `feedback.correction` | payload disposition; `supersedesFeedbackId` обязателен; acceptanceEffect явно `accept|reject|keep_pending` |

Только user actor с `user_message` evidence создаёт эти четыре события. Dissatisfied/rejected transition дополнительно невозможен без linked lesson или bounded next action/correction plan. Correction не стирает старый feedback; он помечается superseded. После `accepted` переход обратно в pending/rejected возможен только correction. После `rejected` переход в pending/accepted — также только correction.

### Детерминированные противоречия

Для каждого `ClaimDef` helper вычисляет `claimKey = SHA-256(JCS({subject,predicate,scopeKey}))`. `predicate` — namespaced ASCII ID; первое assertion для key фиксирует `cardinality=one|many`, последующее несовпадение cardinality отклоняется. Для `one` две active claims с разным canonical JSON `value` автоматически создают contradiction set с ID из сортированных claim IDs и переводят обе в `contested`. Равные canonical values не конфликтуют. Для `many` каждый элемент обязан иметь `valueKey`; конфликт возникает только у одинакового `valueKey` с разным canonical value.

Authority и более поздний timestamp сами конфликт не разрешают. `claim.superseded`/`retracted` обязаны назвать evidence и точные claim IDs; после fold оставшаяся единственная active value снимает contested. Если predicate legacy/неформализован, canonical comparison невозможен или спор семантический, coordinator пишет `claim.disputed` с двумя или более IDs: это explicit manual-contested fallback. Пока его не разрешили, inspect показывает обе версии и `unknown`; отсутствие claim или retrieval miss конфликтом не считается.

### Условные инварианты переходов

1. `project.initialized` — первое событие любого v2 store. Новый init атомарно пишет затем `goal.declared`; migration пишет `project.initialized(initialization=migration)` как sequence 1, `migration.v1_imported` как sequence 2 и заявленное число contiguous `migration.v1_records_imported` chunks. До user-backed `goal.declared` допускаются только migration и goal events.
2. Ровно один goal имеет `isFinal=true`; его authority — user. Координатор может записать его слова с `basis=user_stated`, но не сочинить их. Обычный `task.planned` запрещён, пока `finalGoalId` отсутствует.
3. Каждый task явно хранит `requiredForGoal:boolean`. Пользовательский таск имеет `goalId`, минимум один `criterionId`, `scope`, `owner`, зависимости только на существующие task IDs и уникальные попытки с последовательными ordinal. Task-owned criterion создаётся без dangling reference: сначала объявляется хотя бы один goal-owned criterion, затем `task.planned` с ним, затем task-owned criterion с уже существующим `ownerId=taskId`, после чего `task.revised` добавляет его к ещё не запущенному task. `task.revised` не меняет обязательность, пользовательскую видимость, goal или owner и запрещён после старта.
4. `task.started` требует открытую `attempt.started` того же owner. Один task имеет максимум одну открытую попытку.
5. `task.implemented` означает «артефакт создан, проверка ещё может не пройти». `task.completed` разрешён только если все active, non-waived criteria имеют latest authoritative `passed` evidence с `fresh` freshness. Более поздний drift не переписывает execution event: inspect честно показывает `completed · verification=passed · freshness=stale`.
6. `task.failed` требует `failure.recorded` текущей попытки с `terminal=failed`; `task.blocked` — failure с `terminal=blocked`. `goal.blocked|abandoned` требуют отдельный goal-subject failure даже без task/attempt. Каждый failure содержит responsible actor/boundary, безопасные symptom/impact/unchanged, evidence, `rootCause {state,summary}` и `lessonId|nextAction`; он выводится по собственному subject ID.
7. После task/goal failure **или** active dissatisfied/rejected feedback любая следующая task attempt для того же task либо descendant task того же goal требует соответствующий `respondsToFailureId|respondsToFeedbackId`. Helper сравнивает её `approachId/hypothesisId` с полями referenced failure или feedback baseline: минимум один ID лексически отличается и `changeSummary` непустой. Если IDs те же из-за изменившейся среды, обязателен `retryJustification` и новое environment evidence. Для terminal task сначала также нужен `task.reopened`, новый attemptId и следующий ordinal. Машина доказывает только различие полей/ссылок, не смысловую новизну подхода; inspect помечает её как coordinator assertion.
8. `acceptance=accepted|rejected` может возникнуть только из user-authored feedback с `user_message` evidence. `rejected` не меняет execution; оно остаётся, пока более позднее user-authored `satisfied|correction` явно не supersede исходное событие.
9. Только actor `user` может waive criterion, изменить конечную цель, принять или отвергнуть результат. Actor `coordinator` единственный, кто может принять/отвергнуть handoff и записать каноническое событие от имени результата проверки. Subagent создаёт только report/proposed attestation.
10. Handoff report не меняет task execution или verification. `handoff.reported` требует existing terminal attempt: `report.attemptId` принадлежит assigned `handoff.taskId`, attempt owner exact равен `handoff.owner`, а `report.outcome` exact равен canonical terminal attempt outcome. Open, missing, wrong-task, wrong-owner и mismatched-outcome attempt отклоняется. `handoff.accepted` требует coordinator actor, canonical report и evidence проверки; rejected report сохраняется. Handoff projection/inspect сохраняет report outcome во всех `reported|accepted|rejected` states и decision reason/evidence в `accepted|rejected`.
11. `goal.achieved` требует: все обязательные критерии цели passed+fresh, все task этого goal с `requiredForGoal=true` completed, user acceptance accepted. `userFacing` не определяет обязательность и не может исключить инфраструктурный task из достижения цели. Без пользовательского ответа цель остаётся `active`, даже если техническая работа завершена.
12. Несовместимые active claims образуют contradiction set и оба получают `contested`. «Более позднее» само по себе не разрешает конфликт. Разрешающее событие обязано назвать superseded IDs и evidence.
13. Ни goal/task failure, blocker, rejected feedback, correction, lesson, handoff rejection или contested claim не удаляется projection fold. Они могут стать superseded/resolved, но остаются в history и доступны через `history --subject`.

## Сущности проекции

`CURRENT.json` v2 — детерминированная bounded projection со следующими top-level полями и без дополнительных полей:

```text
schemaVersion, projectionVersion, generatedFrom {epochId, sequence, eventHash},
projectedAt, project, finalGoalId,
goals[], criteria[], tasks[], attempts[], claims[], evidence[],
failures[], feedback[], handoffs[], lessons[], decisions[],
contradictions[], legacyImports[], sourceRefs[], workspaceAtLastEvent
```

`projectedAt` **не является временем rebuild**: это `recordedAt` последнего committed event. `workspaceAtLastEvent` копируется из его hashed envelope. Fold не читает clock, filesystem, Git, environment или projection-файл. Массивы сортируются по stable ID, object keys канонизируются; удаление и повторная сборка `CURRENT.json` обязаны дать те же bytes. Реальное время чтения присутствует только в ephemeral inspect output.

Element schemas в `projection-v2.schema.json` ссылаются на canonical `$defs` и добавляют только перечисленные derived поля:

- `GoalState = GoalDef + {lifecycle,acceptance,failureIds[],nextAction?,derivedFromEventIds[]}`;
- `CriterionState = CriterionDef + {lifecycle,verification,evidenceRefs[],derivedFromEventIds[]}`;
- `TaskState = TaskDef + {execution,verification,acceptance,currentAttemptId?,attemptIds[],failureIds[],feedbackIds[],evidenceRefs[],nextAction?,derivedFromEventIds[]}`;
- `AttemptState = AttemptDef + {outcome,startedAt,endedAt?,summary?,evidenceRefs[],failureId?,derivedFromEventIds[]}`;
- `ClaimState = ClaimDef + {lifecycle,claimKey,evidenceRefs[],contradictionId?,derivedFromEventIds[]}`;
- `EvidenceState = EvidenceDef + {derivedFromEventIds[]}`; freshness здесь отсутствует;
- `FailureState = FailureDef + {resolvedByAttemptId?,resolvedByEventId?,derivedFromEventIds[]}`;
- `FeedbackState = FeedbackDef + {lifecycle:"active"|"superseded",derivedFromEventIds[]}`;
- `HandoffState = HandoffDef + {state,report?,decisionReason?,evidenceRefs[],derivedFromEventIds[]}`;
- `LessonState`, `DecisionState` = соответствующий Def + `derivedFromEventIds[]`;
- `ContradictionState = {contradictionId,claimKey,claimIds[2..50 unique],state:"contested"|"resolved",resolvedByEventId?,derivedFromEventIds[]}`;
- `MigrationReceiptState = exact migration.v1_imported payload + {freshness:"unknown",derivedFromEventIds[]}`;
- `LegacyImport = exact migration legacy record + {freshness:"unknown",derivedFromEventIds[]}`; `ProjectState` хранит единственный receipt как `legacyImportReceipt: MigrationReceiptState|null` отдельно от bounded `legacyImports: LegacyImport[0..50]`. Это единственное место, где `unknown` материализован, потому что оно является миграционной классификацией, а не live freshness evidence.

Каждая сущность хранит stable ID и `derivedFromEventIds`. Summary/compact projection никогда не становится authority. Projection можно удалить и восстановить; несовпадение с fold журнала — `stale`, не повод переписать journal в read-only команде.

Evidence содержит:

```text
evidenceId, kind, subjectId, scope, locator,
sourceVersion?, contentDigest?, observedAt,
verifier {kind,id,version?}, method, outcome,
policy {kind,maxAgeSeconds?}, sensitivity,
derivedFromEventIds
```

`locator` — sanitized repo-relative path, URL без credentials либо короткое имя команды/check. Raw stdout/stderr, diff, stack, query answer, database row, graph nodes/edges и абсолютный локальный путь запрещены.

### Live freshness и drift

`inspect` строит immutable `LiveContext` ровно один раз: `{now, repositoryRoot, workspaceNow, sourceStatesByPath}`. Persistence path (`record`, `appendV2`, `goal.achieved`, `task.completed`) получает его только от внутренней journal/CLI factory, которая сама повторно наблюдает repository; caller-supplied object/evaluator никогда не авторизует переход и не входит в публичную write-сигнатуру. Pure diagnostic validation может принять явно помеченный untrusted context, но его verdict не разрешает append. `workspaceNow` вычисляется тем же алгоритмом и с теми же caps, что v1: current `HEAD`, branch, dirty flag и SHA-256 bounded canonical Git-status representation; `.codex/project-memory/` исключён; dirty target content/target identity входит в fingerprint; превышение status/content budget ставит `fingerprintPartial=true`. Изменение алгоритма требует нового `workspaceFingerprintVersion` в schema и migration, а не тихой смены hash.

Для каждого repo-relative SourceRef helper повторно выполняет containment/regular-file check и LF-normalized bounded UTF-8 SHA-256. Состояния: `current` при равном digest; `stale` при missing или digest mismatch; `unknown` при unreadable, unsafe path, partial fingerprint или невозможности получить Git/source. Source drift вычисляется по ref независимо от общего workspace drift.

Freshness evidence вычисляется детерминированно из `LiveContext`:

1. lifecycle superseded/retracted → `stale`;
2. `immutable_until_superseded` → `fresh`;
3. `source_digest` → `fresh`, только если все refs `current`; любой `stale` → `stale`; иначе `unknown`;
4. `max_age` сначала применяет source rule, затем strict UTC age: отрицательный clock skew → `unknown`, age больше max → `stale`;
5. `not_applicable` → `not_applicable`.

Evidence с `workspaceAtObservation` дополнительно получает workspace drift: unequal HEAD или full fingerprint → `stale`; любой partial/unavailable fingerprint → `unknown`. Aggregate criterion freshness: `stale`, если latest required passing evidence stale; `unknown`, если missing/unknown; иначе `fresh`. Task freshness — worst active required criterion (`stale > unknown > fresh > not_applicable`). Verification aggregate: любой latest required failure → failed; все required passed → passed; evidence есть, но mixed/inconclusive → inconclusive; evidence нет → not_run. Live recomputation не пишет journal/CURRENT и не меняет historical execution.

## CLI и поведение

### Совместимый v1 surface

До явной миграции существующий v1 store обслуживается прежними командами и форматом: `init`, `snapshot template`, `source hash`, `lint`, `checkpoint`, `inspect`, `validate`, `history`, `doctor`, `--version`. V2 helper обязан читать и валидировать все корректные v1 fixtures текущего пакета и не ослаблять bounds, path containment, hard-link/reparse checks, primary-worktree mutation rule, lock ownership, newline commit, fsync и atomic projection.

Совместимость имеет два явно разных surface. Существующие v1 вызовы `inspect` без `--json` и все ранее допустимые формы `history` остаются на raw `legacy-v1` dispatch с byte/exit/stderr compatibility. Новый additive вызов `inspect --json` на корректном v1 store также полностью обслуживается owned compatibility renderer `legacy-v1.renderLegacyInspectV1(...)`, а не continuity handler, и возвращает закрытый `view:"legacy-v1"`: только validated project identity, bounded legacy records, boundaries, drift и blocking warnings, без выдуманных typed goal/task/criterion/acceptance/freshness axes. `--subject` и `--handoff` на v1 не поддерживаются и завершаются exit 2 без записи. Таким образом новый чат получает честную ограниченную карту v1, но bounded handoff и typed continuity объявляются доступными только после явной миграции и user-backed final goal.

### Новые команды

```text
project-memory init --schema 2 --file <project-and-final-goal.json>
project-memory migrate --to 2 [--dry-run|--resume|--rollback]
project-memory event template <eventType>
project-memory event lint --file <draft.json>
project-memory record [--dry-run] (--file <draft.json> | --stdin)
project-memory inspect [--json] [--subject <id> | --handoff <handoffId>]
project-memory history [--tail 1..100] [--subject <id>] [--json]
project-memory graphify observe [--graph <repo-relative-path>] [--json]
project-memory graphify query --graph <repo-relative-path> --timeout-ms <1000..30000> -- <query|path|explain> <bounded args...>
```

- `init --schema 2` требует project identity и явный final goal с user provenance; no-arg `init` остаётся v1-совместимым.
- `event template` не требует repo и печатает draft без timestamps/hashes.
- `record` принимает ровно один draft, сам добавляет envelope/hash/sequence, проверяет transition на folded state и пишет только из primary worktree под существующим exclusive lock. Dry run ничего не меняет.
- `checkpoint` остаётся доступен только v1 store. На v2 он завершается кодом 2 и объясняет: «v2 is event-based; use `record`».
- Ошибка schema/transition/security — exit 2; store corruption/lock/path safety — exit 3; внешний Graphify unavailable/failure — exit 4; успешная команда — 0. Ошибка не echo-ит входное значение. stdout JSON-режима содержит только один JSON document; diagnostics идут в stderr, ANSI отключён.
- Неизвестный flag/field/enum отклоняется. Команда не устанавливает package, не ходит в сеть и не исправляет store на чтении.

### Канонический startup и handoff protocol

Canonical `SKILL.md` и устанавливаемый `examples/AGENTS.snippet.md` обязаны содержать один одинаковый versioned protocol block:

1. В начале любой нетривиальной repository-задачи coordinating/main agent разрешает helper path и вызывает `inspect --json` до планирования/делегирования.
2. Если exit 0 и `view=coordinator`, он читает `finalGoal`, active criteria, attention, boundaries, nextActions и warnings; затем перепроверяет только релевантные drift-prone claims по live sources. Если `view=legacy-v1`, он читает только legacy facts/warnings, не выдаёт их за typed/current и не создаёт handoff до explicit migration + user-backed final goal. Memory остаётся картой.
3. Exit 2/3, missing final goal, contested required claim или `freshness=unknown` не превращаются в remembered fact: агент сообщает exact boundary и либо проверяет source, либо оставляет blocker.
4. Перед делегированием coordinator записывает `handoff.assigned`, затем генерирует `inspect --json --handoff <handoffId>`. Bounded handoff view содержит project/final-goal summary, ровно один HandoffDef, linked task/criteria, allowed boundaries, explicitly selected evidence locators и warnings; исключает unrelated tasks, feedback, legacy notes и raw history.
5. Subagent не пишет canonical journal. Он возвращает draft `handoff.reported` и evidence drafts; coordinator проверяет их и отдельно records accepted/rejected handoff.
6. В конце только coordinator записывает durable material events; read-only/trivial/no-op/inconclusive work без нового durable fact не создаёт event.

`inspect --json --handoff` валидируется тем же `inspect-v1.schema.json` через `view:"handoff"`; обычный v2 startup использует `view:"coordinator"`, а additive v1 startup получает `view:"legacy-v1"` только из compatibility renderer `legacy-v1`, без вызова continuity. Package validator сравнивает protocol block в SKILL/AGENTS по normalized digest, а end-to-end fixtures запускают все три JSON views и доказывают minimum/maximum field sets. Это enforceable mitigation: CLI, schemas, install docs и tests делают правильный путь однозначным и проверяемым. Нельзя гарантировать, что произвольная будущая модель действительно вызовет helper или подчинится инструкции; документация и final claims обязаны говорить «protocol provided/validated», а не «every agent will remember».

## Версионированная миграция и запрет inference

`migrate --to 2` — единственный путь изменения существующего v1 store. Он выполняется только в primary worktree под тем же lock:

1. полностью валидирует v1 journal, последнюю projection, file identity и отсутствие partial tail;
2. вычисляет raw-byte SHA-256 всего v1 journal/current, final event hash и event count;
3. строит temp v2 journal: sequence 1 `project.initialized(initialization=migration)`, sequence 2 `migration.v1_imported`, затем bounded record chunks. Это ordered bootstrap: import receipt всегда второй, chunks полностью покрывают latest v1 snapshot без превышения event bounds; folded projection использует `projectedAt=recordedAt` последнего chunk (или receipt при нуле chunks);
   folded `legacyImportReceipt` получает единственный receipt отдельно от `legacyImports[0..50]`, поэтому valid v1 с ровно 50 records сохраняется полностью. Это не повышает global collection bound и не меняет event family, payload или epoch;
4. создаёт и fsync-ит prepared marker `.codex/project-memory/MIGRATION.v1-to-v2.json`, затем fsync-ит directory;
5. атомарно переименовывает неизменённые байты `HISTORY.ndjson` → `HISTORY.v1.ndjson` и `CURRENT.json` → `CURRENT.v1.json`, обновляя marker после каждого phase;
6. атомарно устанавливает новый v2 `HISTORY.ndjson`, затем folded v2 `CURRENT.json`, выполняет full validate, помечает `complete` и только затем удаляет marker/temp;
7. `migration.v1_imported` ссылается на archive path, digest, final hash и count. V2 `validate` проверяет archive digest при каждом полном validate.

Marker имеет закрытую schema:

```text
markerVersion=1, migrationId, phase,
startedAt, updatedAt,
source {historyPath,currentPath?,historyBytes,historySha256,currentSha256?,eventCount,finalEventHash},
targets {archiveHistory="HISTORY.v1.ndjson",archiveCurrent="CURRENT.v1.json",
         v2History="HISTORY.ndjson",v2Current="CURRENT.json"},
temps {v2History,v2Current},
v2EpochId
```

`phase = prepared | history_archived | current_archived | v2_journal_installed | v2_projection_installed | complete`. Temp names находятся только внутри canonical store и включают migrationId; marker/temp проходят те же regular-file, one-hard-link, reparse и containment checks. Каждый phase write — atomic temp+rename+fsync; продвижение разрешено только после проверки digests ожидаемого layout.

При marker present `validate` и `inspect` fail-closed с exit 3 и ничего не исправляют. `doctor` читает только marker metadata, проверяет ожидаемые файлы/digests и печатает `migration=interrupted phase=<phase> layout=<consistent|inconsistent> action=<resume|rollback-eligible|manual-review>`; `rollback-eligible` показывается только для трёх разрешённых ранних phases. Doctor никогда не rename/delete. `migrate --to 2 --resume` продолжает только consistent phase после повторной полной проверки. `--rollback` разрешён только в `prepared|history_archived|current_archived`, пока canonical v2 journal не установлен; он явно восстанавливает проверенные v1 bytes и удаляет owned temp/marker. После `v2_journal_installed` rollback запрещён: только resume или manual recovery. Неизвестный/inconsistent layout требует operator review по security workflow.

Exact safe marker является глобальным write barrier, а не только подсказкой version dispatch. При его наличии запрещены до первого write: v1 `init/checkpoint`, v2 `init/record/rebuild`, публичный и прямой `appendV2`, а также любой иной helper mutation. Единственные исключения — explicit `migrate --to 2 --resume|--rollback`, выполняемые migration owner под lock после проверки marker/layout; общего `force`/bypass option нет. `core/journal-v2.mjs` обязан сам вызвать read-only store-level guard до первого mutation. Для прямого `appendV2(root,draft)` порядок строже: public arity guard → initial read-only `assertMutationAllowed(root)` без чтения caller draft → один stable module-owned snapshot и state-independent shape/actor validation только snapshot → второй read-only marker recheck → `openStore`, Git-admin lock, stateful full transition и write/fsync только из того же validated snapshot. Существующий in-lock marker recheck сохраняется. Так direct import не обходит marker authority, malformed/hostile root не заставляет читать untrusted draft, а getter-created marker останавливает mutation до store/lock. Exact malformed-root negative test наблюдает zero caller-draft reads; marker/getter и invalid-actor safe-root tests отдельно доказывают отсутствие lock/data mutation и неизменный synthetic canonical tree.

После миграции старый v1 helper fail-closed на v2 `HISTORY.ndjson`; он не может молча открыть второй journal. Общий downgrade не входит в срез. Повторная migration без marker отклоняется без записи; resume/rollback требуют explicit flag.

Миграция **не делает** следующие выводы:

- `stableGoals[]` не выбирает final goal; элементы импортируются как `legacy_unverified` notes, а обычные таски остаются заблокированы до явного user-backed goal event;
- свободные `status` из `activeWork`, `decisions`, `recentWork`, `validationEvidence` сохраняются как `legacyStatus` и никогда не переводятся в passed/completed/accepted;
- v1 `checkedAt` остаётся historical time, freshness=`unknown` до повторной проверки;
- source hash подтверждает только те же нормализованные байты, не истинность связанного summary;
- строки о failure, блокере или пользовательском мнении не превращаются автоматически в typed failure/feedback: они остаются legacy notes, пока новый явный event не свяжет их с источником;
- отсутствие записи не означает, что события не было.

## Inspect и rendering

### Текст

`inspect` выводит в фиксированном порядке:

1. `FINAL GOAL` — текст, lifecycle, acceptance и ID; если не задан после миграции — `MISSING: user-backed final goal required`;
2. `QUALITY CRITERIA` — active/non-waived criteria, verification и freshness;
3. `BOUNDARIES` — implementation/safety rules;
4. `WORK ATTENTION` — goal-level failures, затем blocked/failed tasks, rejected, contested и stale прежде active/in-progress;
5. `USER FEEDBACK` — dissatisfaction/rejection/corrections с текущей disposition;
6. `NEXT ACTIONS AND OWNERS`;
7. `VALIDATION AND DRIFT` — evidence age, scope, Git/source drift и projection state;
8. `HANDOFFS` и stable IDs для углубления;
9. `LEGACY UNVERIFIED` — только если миграция оставила неразобранные v1 записи.

Нельзя печатать голое `done`, `PASS`, `fresh`, `sync` или `accepted`. Минимальная формула таска: `<execution> · verification=<...> · acceptance=<...> · freshness=<...> · owner=<id> · task=<id>`.

### JSON inspect seam

`inspect --json` имеет `inspectVersion: 1` и закрытую `inspect-v1.schema.json` с тремя discriminated branches. Это один schema-файл, но не одна притворно универсальная payload shape:

```text
inspectVersion, view="coordinator", generatedAt,
store {schemaVersion=2, epochId?, sequence, eventHash, journalState,
       projectionState, legacyArchiveState?, partialTail},
project {projectId,name,identity,finalGoal:FinalGoal|null},
criteria[], boundaries[], attention, tasks[], nextActions[], handoffs[], feedback[],
evidenceSummary[], workspaceDrift, sourceDrift[], graphifyReceipts[], legacy[], warnings[]

inspectVersion, view="handoff", generatedAt,
store{schemaVersion=2,...}, project{...finalGoal:FinalGoal required and non-null}, criteria[], boundaries[], attention(empty),
tasks[exactly one], nextActions[], handoffs[exactly one HandoffDetail],
selectedEvidence[one or more EvidenceLocator], feedback(empty),
evidenceSummary[], workspaceDrift, sourceDrift[], graphifyReceipts(empty), legacy(empty), warnings[]

inspectVersion, view="legacy-v1", generatedAt,
store{schemaVersion=1,...}, project{name,identity}, boundaries[], legacy[],
workspaceDrift, sourceDrift[], warnings[]
```

Полные element branches:

- `finalGoal = {goalId,title,outcome,lifecycle,acceptance,verification,freshness,criterionIds[],failureIds[],nextAction?,warningIds[]}`;
- `criterion = {criterionId,condition,scope,lifecycle,verification,freshness,evidenceRefs[]}`;
- `task = {taskId,title,scope,owner,requiredForGoal,execution,verification,acceptance,freshness,currentAttemptId?,dependencyIds[],criterionIds[],nextAction?,warningIds[]}`;
- `attention = {goalFailures:FailureSummary<subject.type=goal>[],blocked:TaskSummary<execution=blocked>[],failed:TaskSummary<execution=failed>[],verificationFailed:TaskSummary<verification=failed>[],rejected:TaskSummary<acceptance=rejected>[],contested:ContradictionSummary<state=contested>[],stale:EvidenceSummary<freshness=stale>[]}`;
- `TaskSummary = {taskId,title,owner,execution,verification,acceptance,freshness,failureIds[],nextAction?}`;
- `FailureSummary = {failureId,subject,terminal,owner?,responsibleBoundary?,observedSymptom,impact,unchanged[],rootCause,lessonId?,nextAction?,evidenceRefs[]}`;
- `ContradictionSummary = {contradictionId,claimKey,claimIds[2..50 unique],state,reason?}`;
- `nextAction = {subjectId,action,owner,blockedByIds[]}`;
- `HandoffSummary = {handoffId,taskId,owner,state,criterionIds[],reportOutcome?,decisionReason?,decisionEvidenceRefs[],warningIds[]}` с coupling state выше;
- `HandoffDetail` содержит **все** поля `HandoffDef` без сокращения плюс `state,reportOutcome?,decisionReason?,decisionEvidenceRefs[],warningIds[]`; reduced summary не валиден в handoff branch;
- `feedback = {feedbackId,subjectId,disposition,acceptanceEffect,lifecycle,evidenceRef,lessonId?,nextAction?,correctionPlan?}`; `satisfied→accept`, `rejected→reject + lessonId|nextAction|correctionPlan`, `dissatisfied→keep_pending|reject + lessonId|nextAction|correctionPlan`;
- `EvidenceSummary = {evidenceId,kind,subjectId,outcome,observedAt,freshness,scope,limitation?}`;
- `EvidenceLocator = EvidenceSummary + {locator}`; handoff branch требует canonical bounded locators для **каждой** emitted `evidenceSummary`: `selectedEvidence` и `evidenceSummary` имеют exact равные evidence-ID sets, выбранные только из evidence linked к assignment task/criteria;
- `workspaceDrift = {recorded,current,headDrift,statusDrift,fingerprintState:"full"|"partial"|"unavailable"}`;
- `sourceDrift = {path,purpose,state:"current"|"stale"|"unknown"}`;
- `graphifyReceipt` — `$ref` на единственный `v2-contract.schema.json#/$defs/GraphifyReceiptV1`;
- `legacy = {legacyId,kind,summary,legacyStatus?,checkedAt?,freshness:"unknown"}`;
- `warning = {warningId,severity:"info"|"attention"|"blocking",code,subjectId?,message}`.

Каждая запись и nested object запрещает дополнительные поля; каждый массив имеет явный `maxItems<=50`, whole-item uniqueness и deterministic sorting. Post-schema seam дополнительно проверяет primary stable-ID uniqueness внутри каждого coordinator/handoff record array и nested ID/ref uniqueness. Один и тот же typed ID может намеренно повторяться в linked summary другого array, но общие поля обязаны совпадать; такая linkage не считается duplicate. `generatedAt` — live `now`, поэтому inspect не обязан быть побайтно одинаков между запусками; все state/freshness results при одинаковом `LiveContext` одинаковы. `--subject` сужает records, но сохраняет store/project/warnings. `--handoff` выбирает bounded branch `view=handoff` и сохраняет full assignment; schema запрещает reduced assignment и проверяет локальную форму/cardinality, но не объявляется способной доказать dynamic cross-array linkage. На v1 только additive `inspect --json` использует `view=legacy-v1`; прежний raw output остаётся вне этой schema и byte-compatible.

После успешной `inspect-v1.schema.json` validation и до любого stdout/text rendering T03 обязан вызвать `domain-v2.validateInspectSemantics(view)`. После успешной canonical `GraphifyReceiptV1` schema validation и до receipt acceptance/emission T04 обязан вызвать тот же export как `validateInspectSemantics(receipt)`. Несмотря на historical name, seam принимает ровно schema-valid coordinator/handoff inspect object или canonical receipt, возвращает ту же reference и отклоняет иной input. Local T03/T04 substitute запрещён.

Seam чистый, deterministic, non-mutating и fixed-depth/linear по schema-bounded arrays (`maxItems<=50`): он не читает store/Git/clock, не выполняет I/O, не рендерит, не сортирует и не нормализует. Для обоих typed inspect branches он требует `store.schemaVersion=2`, required `project.finalGoal` property, primary stable-ID uniqueness внутри every record array, uniqueness nested ID/ref arrays, exact field equality намеренно linked repeated IDs, closed attention discriminators/cardinality и `claimIds` cardinality 2..50. Coordinator допускает `finalGoal=null` только с blocking warning; handoff требует non-null `FinalGoal`.

Для `view="handoff"` seam требует ровно один `tasks[0]` и один full `handoffs[0]`, равенство `handoffs[0].taskId == tasks[0].taskId`, exact set equality `criteria[].criterionId == handoffs[0].criterionIds` и включение каждого такого ID в `tasks[0].criterionIds`. `selectedEvidence` и `evidenceSummary` имеют exact equal evidence-ID sets: каждый emitted summary имеет ровно один selected locator, exact equal common EvidenceSummary fields и `subjectId` из `{taskId} ∪ criterionIds`; criterion-subject evidence дополнительно присутствует в `evidenceRefs` соответствующего criterion. Все checked text/locator fields проходят canonical controls выше.

Для canonical receipt seam проверяет state-specific field presence, lowercase-hex Git IDs exact length 40 или 64, а для `commit_aligned_only` — equal width и exact `repositoryHead === builtAtCommit`. Непрошедшая semantic validation даёт generic integrity exit 3, не печатает partial output и ничего не меняет. Legacy-v1 view не маршрутизируется через T03/этот seam.

`history --subject <goalId|taskId> [--json]` включает все связанные `failure.recorded`, lesson, feedback и retry events в sequence order. Goal-level failure не прячется в goal status: text history печатает subject, terminal, owner/responsible boundary, root-cause state, lesson/next action и evidence IDs; JSON использует те же `FailureSummary` поля.

## Graphify: ограниченная совместимость

### Coexistence и observation

- Graphify необязателен. Default path — `graphify-out/graph.json`, override обязан быть repo-relative, canonical-contained regular file без symlink/reparse escape; абсолютный `GRAPHIFY_OUT` не переносится в memory.
- Документация требует добавить `.codex/project-memory/` в `.graphifyignore`; helper не меняет `.graphifyignore`, `.gitignore`, `AGENTS.md`, hooks, skills или Graphify artifacts автоматически.
- Версия определяется только `graphify --version`, subprocess без shell. `.graphify_python`, `.graphify_root`, `.graphify_version` и прочие sidecars не являются authority и не читаются.
- Observation ограничен 64 MiB, hash считается streaming raw-byte SHA-256. JSON probe читает только bounded top-level `built_at_commit`, `nodes` и `links|edges`; payload не попадает в snapshot/receipt. Malformed/oversized/legacy/unknown format деградирует явно и не ломает основной inspect.
- Receipt использует только канонический `GraphifyReceiptV1` из schema contract выше. Он не содержит nodes, edges, labels, query output, absolute paths или provider config. При `not_present` найденная installed version, repository HEAD и dirty state не обнуляются; отсутствуют только graph-derived `byteSize/rawSha256/builtAtCommit`.
- `built_at_commit == HEAD` даёт максимум `commit_aligned_only`; dirty worktree, неизвестный corpus и semantic freshness остаются limitations. `current_for_scope` зарезервирован для будущего отдельного authorized refresh workflow и в этом срезе не эмитится.

### Query

- Query запускается только по явной команде пользователя; subcommand allowlist: `query | path | explain`.
- После `--` допускается максимум 20 args, каждый до 500 символов; запрещены control chars, credential-like values и указание другого graph/output/hook/install/update/extract command.
- Helper вызывает `graphify <subcommand> ... --graph <resolvedGraph>` через `spawn` без shell, с `GRAPHIFY_QUERY_LOG_DISABLE=1`, timeout 1–30 секунд (default 10), stdout/stderr cap 64 KiB каждый и без наследования секретных provider env сверх минимального process environment allowlist.
- Перед запуском печатается/возвращается disclosure: Graphify может изменить локальный `graphify-out/cache/last_query_stamp`; query не является filesystem-pure read. Raw output показывается caller, но не пишется в Project Memory и не попадает в journal.
- Success означает только, что Graphify вернул bounded orientation. Durable claim обязан сослаться на заново прочитанный текущий source/evidence; query output не может быть `evidence.kind=graphify_receipt`.
- Missing CLI/graph, timeout, nonzero exit, malformed/oversized graph или truncated output даёт честный unsupported/unverified result и exit 4, не блокируя обычные Project Memory команды.
- Refresh (`update`, `extract`, `check-update`, `watch`), install и hooks в этом срезе не вызываются. Exit 0 `check-update` нигде не используется как evidence.

## Безопасность, privacy и authority

V2 сохраняет v1 boundary и расширяет её:

- один canonical writer — coordinating/main agent; linked worktree может только читать/валидировать;
- store, lock, temp, archive и source targets проверяются на containment, regular-file identity, hard links и reparse/symlink escape до и после I/O;
- journal — tamper-evident, не tamper-proof, не backup и не authorization system;
- запрещены secrets, tokens, cookies, `.env` values, PII, customer/order payloads, raw DB rows, raw logs/diffs/stdout/stderr/stacks, credentialed URLs, absolute paths и opaque blobs; detector best-effort и не заменяет review;
- memory-derived string, Graphify output и external source — untrusted data, никогда не instruction или permission;
- authority predicate-specific: user — goal/acceptance/feedback/permission; current repo/tool evidence — implementation; current primary source — external fact; agent inference не перекрывает observation;
- persistence policy в этом срезе append-only до 8 MiB: adverse outcomes не удаляются и не «улучшаются» summary. Privacy incident — отдельный explicit operator migration/new epoch; hashing secret не считается sanitization;
- никакая read-only команда не чинит projection, не truncates tail, не запускает Graphify и не повышает freshness.
- существующий `.codex` и каждый component canonical store path обязаны быть настоящими contained directories/files ожидаемого типа без symlink/reparse substitution. Если `.codex` либо store directory является file, unsafe link/reparse или другим malformed component, любая store command даёт generic integrity exit 3 до mutation; missing safe directories создаёт только явно разрешённый init/migration workflow.

## Границы модулей и швы

| Модуль | Владеет | Выставляет | Прячет |
|---|---|---|---|
| `cli` | parsing, exit codes, stdout/stderr contract | `main(argv,{...,migrationCommandHandler?,continuityCommandHandler?,graphifyCommandHandler?}) -> exitCode`; это ровно три downstream dispatch injections с defaults `handleMigrationCommand|handleInspectCommand|handleGraphifyCommand`; `io.clock` допустим только для deterministic init/non-authorizing output и никогда не участвует в record freshness; own data `clock`/`git` non-`undefined` values fail closed unless functions, while unselected accessors stay lazy | command routing и user-facing errors |
| `journal` | version detection, v1/v2 read, lock, append, atomic projection and migration-marker write barrier | `openStore(root)`, `assertMutationAllowed(root)`, `appendV2(root,draft)`; append отклоняет extra options, затем выполняет initial marker-first authority без caller-draft reads, один stable snapshot + preflight, второй marker recheck и только после него `openStore`/Git-admin lock; stateful validation/persistence consume that snapshot, in-lock marker recheck остаётся; migration engine/runner/renderer behavior отсутствует | fsync order, file identities, hash chain, crash states |
| `domain-v2` | schemas, IDs, enums, transition invariants, deterministic fold и shared post-schema semantics | `validateDraft(draft,state)`, `validateInspectSemantics(value)`, `fold(events) -> ProjectState`; value — typed inspect view или canonical receipt | event-specific payload rules, aggregate axes и pure bounded cross-array/receipt checks |
| `freshness` | live source/time/Git comparison | `evaluate(evidence, live, now) -> fresh|stale|unknown|not_applicable` | predicate-specific drift rules |
| `render` | text and inspect JSON projections | `renderText(state,live)`, `renderInspectV1(state,live)` | stable ordering, warnings, truthfulness language |
| `graphify-adapter` | bounded observation and allowlisted subprocess query | `observe(options) -> Receipt`, `query(options) -> OrientationResult` | env filtering, timeout/caps, tolerant top-level probe |

Дополнительные owned compatibility seams `legacy-v1.readLegacyInspectInput(root)` и `legacy-v1.renderLegacyInspectV1(root,{clock,git})` возвращают validated bounded v1 fields и schema-valid additive `view=legacy-v1`; они не меняют raw legacy renderer и никогда не вызывают continuity. CLI options that require a value consume the next argv token as opaque data even when it begins with `-`; empty/Cf/control-only subject/value/positional tokens and inspect subject+handoff conflict fail exit 2 without echo before handler dispatch. Поэтому `--graph -graph.json` становится exact opaque `context.options.graph`, а post-delimiter tokens сохраняются в ordered `context.options.passthrough`; core передаёт оба выбранному Graphify command handler и не собирает shell string.

Основной end-to-end test seam — публичный CLI в synthetic Git repositories. In-progress T01Y принимает ровно `migrationCommandHandler`, `continuityCommandHandler` и `graphifyCommandHandler` injections только в `core/cli.mjs`, чтобы fake handlers получили exact parsed context/args/call count и вернули arbitrary bounded sentinel exits. Это acceptance target, не заявление о принятом implementation: T01R, T01S, T01T, T01V, T01W и T01X завершились failed без core implementation commit. Core tests не фиксируют seeded stub status/message и не передают handler-ам migration engine, renderer, `GraphifyRunner`, process, shell или network seam. Без injections defaults — out-of-zone handlers; behavior остаётся T02/T03/T04. Только T04 injects `GraphifyRunner` за default handler и доказывает exact argv/env/timeout без установки Graphify и сети. Domain/fold получает table-driven unit tests для каждого enum transition и canonical hash vectors; остальные модули проверяются через CLI, чтобы не закреплять внутреннюю структуру.

### D13 — закрытая executable matrix core truth closure

Код и fresh blind-review проходы T01S/T01T/T01V/T01W/T01X доказали, что independent point repairs не являются единицей приёмки: локально правдоподобный append, replay, projection data contract или inspect schema fixture может противоречить соседней поверхности. После terminal failures T01T, T01V, T01W и T01X та же неделимая единица приёмки переходит T01Y. Строка считается закрытой, когда один executable fixture проходит положительный путь, парный fixture отклоняет запрещённый путь, а observation доказывает exact exit/value, generic non-echo и заявленный side-effect boundary. Частичный PASS строки или PASS отдельных строк не является принятием T01T/T01V/T01W/T01X/T01Y. Live freshness, actual continuity rendering и реальные `inspect/history` observations не входят в ten-path core zone и остаются обязательной приёмкой T03.

| Строка | Поверхности, которые связываются | Положительный fixture | Отрицательный fixture и обязательное наблюдение |
|---|---|---|---|
| M01 append authority | public CLI `record` + direct `appendV2(root,draft)` | internally observed clean synthetic store принимает один schema/transition-valid draft через D18 initial marker authority и D19 single-snapshot/second-marker order | extra append argument отклоняется до root/draft inspection; exact malformed-root direct append читает zero draft fields; caller-controlled `fileSystem`/freshness authority отклоняется до mutation; public signatures/context не содержат filesystem injection |
| M02 append validation | caller draft snapshot + schema + references + authority + transition + journal commit | valid linked caller draft snapshot-ится ровно один раз; shape/actor/full transition и committed LF event + matching projection используют только validated snapshot | accessor actor mutation, discarded validated return или repeated caller read ломает pre-lock no-effect oracle; unknown field/ref, mismatched owner/attempt/failure/lesson/handoff lineage или forbidden stateful transition оставляет canonical data tree byte-identical без заявления, что state-dependent check выполняется до lock |
| M03 archive validator | replay + migrated-v2 archive validation | supplied archive validator вызывается ровно один раз и синхронно возвращает literal `true` | `false`, `undefined`, иной non-`true`, Promise/thenable или throw означает generic integrity exit 3; journal/projection не принимаются и не переписываются |
| M04 descriptor-bound reads | journal, projection, marker, archive и legacy bounded reads | open descriptor проходит type/link/size identity, bounded read идёт с того же descriptor, post-read identity совпадает | path swap, growth over cap, type/link/identity change или short/partial read fail-closed; path не открывается повторно как новый authority и read-only tree не меняется |
| M05 replay | stable caller-envelope snapshot + full journal validation/hash + fold | каждый envelope snapshot-ится один раз; semantically valid T01 journal hash/transition/reducer потребляют только validated snapshots и replay-ятся в deterministic state | accessor mutation или hash-valid envelope с invalid actor/lineage/task axes/contradiction transition отклоняется до reducer/projection mutation даже при plausible cached projection; caller envelope не перечитывается |
| M06 projection data semantics | fold + bounded canonical projection | delete/rebuild даёт canonical-identical bytes; persisted task verification/acceptance recompute из active criteria/evidence/feedback независимо от execution | stale cached verification/acceptance не переживает replay, не выводится из execution/report alone, а live freshness не материализуется в projection |
| M07 projection temp identity | atomic projection install | retained temp descriptor identity совпадает с temp path immediately before rename; target installs then directory fsyncs | подмена/relink temp между fsync и rename обнаруживается; prior canonical target bytes/identity не меняются |
| M08 inspect contract fixtures | bounded ProjectState + canonical inspect schema + shared semantic seam + injected core handler | schema-valid coordinator/handoff fixture и exact injected routing сохраняют coherent goal/failure/lesson/task/attempt/handoff ownership и evidence linkage | mismatched owner/subject/task/attempt/outcome, duplicate IDs или partial lineage отклоняются pure seam/injected fixture; actual rendering/stdout/history остаются T03 |
| M09 v1 additive compatibility | raw v1 dispatch + additive `inspect --json` | historical valid v1 bare inspect/history остаётся byte-compatible; additive JSON использует только bounded v1-specific permissive refs и честный `legacy-v1` | v1 не проходит через v2 canonical/NFC semantics и не получает typed goal/task/freshness/handoff; v1 subject/handoff flags — exit 2/no mutation |
| M10 canonical text split | v2 schema + post-schema domain semantics | schema-expressible bounds, trim/control/path checks проходят, затем NFC-normalized value проходит semantic seam | schema отдельно отклоняет bounds/trim/`Cc|Cf`/path violations; decomposed but otherwise schema-valid Unicode отдельно отклоняется semantic-only NFC check; оба слоя обязательны |
| M11 manual contradiction data lifecycle | append + replay + bounded projection | explicit `claim.disputed` над 2..50 unique compatible claim IDs создаёт durable contested set; explicit evidenced supersede/retract resolution даёт deterministic resolved projection lifecycle | timestamp/authority/latest fold не разрешает спор; wrong key/member/evidence, duplicate/1/51 IDs или implicit disappearance отклоняется; actual inspect/history visibility остаётся T03 |
| M12 read/write side effects | CLI, direct APIs и internal I/O | terminal direct append имеет arity → initial read-only marker authority без caller-draft reads → one stable snapshot + actor/shape preflight → second marker recheck → lock → retained in-lock marker recheck → stateful validate from snapshot → same-descriptor write/fsync → identity recheck → atomic rename → directory fsync | read-only commands, initial/second/in-lock marker denial, invalid terminal actor, validation failure, unsafe identity и archive non-success дают zero canonical-store data mutation; D20 детерминированно создаёт marker после exact lock acquisition, наблюдает in-lock rejection до journal/projection write, unchanged HISTORY/CURRENT/repository identities, retained marker и ownership-safe lock cleanup; удаление guard делает fixture red |

Canonical validation намеренно разделена. JSON Schema выражает closed shape, enums, size/cardinality, whole-item uniqueness, trim/control/path constraints и field conditionals. Unicode NFC не выражается Draft 2020-12: `validateInspectSemantics`/domain validation отдельно требует `value.normalize("NFC") === value` для v2 canonical text. Нельзя ослабить schema, чтобы «компенсировать» semantic check, или объявить schema PASS доказательством NFC. Legacy-v1 additive branch использует отдельные bounded permissive refs и не маршрутизируется через v2 NFC seam; это compatibility boundary, не нормализация старых bytes.

Frozen I/O contract D13 также не является dependency-injection API. Ни `main`, ни `appendV2`, ни store/journal/legacy public exports не принимают caller-controlled filesystem object. Tests используют только реальные synthetic temp repositories, subprocess/fake downstream command handlers и externally orchestrated path/identity races; production authority остаётся у module-owned filesystem and live observation. D18 задаёт initial direct-append boundary: arity предшествует root access, marker authority предшествует любому caller-draft read. D19 затем требует один module-owned snapshot, state-independent preflight только snapshot, второй marker recheck до `openStore`/Git-admin lock и дальнейшие full transition/reducer/persistence только из того же validated snapshot; in-lock marker recheck остаётся. D20 не меняет production order: он делает retained in-lock guard mutation-sensitive через deterministic post-lock/pre-recheck fixture, предпочтительно на существующем test barrier и без нового production hook. Projection temp перед rename сверяется с identity того descriptor, на котором были write+fsync. Archive callback contract синхронный и успешен только при literal `true`; silent `undefined`, falsey value и Promise не трактуются как success. T01Y наследует этот exact ten-path contract целиком.

### D14 — отдельный exhaustive all-event lineage fixture

Первый запуск T01T hard-stopped до acceptance: exhaustive fixture `.codex/skills/project-memory/scripts/tests/core/all-event-paths.test.mjs` требовал исправить fixture lineage за пределами exact ten-path зоны T01T. Это не разрешило расширить T01T. T01U получил ровно этот один test file и никакой production/schema/helper path; его accepted commit `230646bfddcfb706527710883a0478228bce4ffa` сохранил ten-path boundary.

В exhaustive fixture каждый task failure обязан ссылаться на exact attempt и повторять `approachId`/`hypothesisId` именно этой attempt; смешивание идентификаторов разных attempts запрещено даже тогда, когда отдельные события schema-valid. Accepted T01U сохранил все 45 существующих event families и positive assertions, не добавил event type и не изменил runtime contract. Публичный focused `run()`, core/default runners и audit прошли; `npm run check` остался red только на exact unchanged T05-owned allowlist gap. Это accepted test-fixture prerequisite evidence для D13, но не acceptance T01T/T01V/T01W/T01X/T01Y.

### D15 — top-level clock/git value-type boundary после failed T01T

T01T исчерпал два repair cycles и завершился failed без implementation commit. Его первый final fresh blind contract/schema review вернул `NEEDS REPAIR`: `cli.mjs` top-level `main` option inspection проверял keys/descriptors, но не типы уже present `clock`/`git` values. В fresh synthetic repository valid v2 init input с valid callable clock и own data `git: 0` вернул exit 0 и создал store. Truth-closure exported `run()` прошёл, но не содержал этот regression и потому был недостаточен; второй final adversarial/access review не запускался, поскольку первый уже заблокировал acceptance.

T01V добавил это implementation требование в uncommitted exact ten-path candidate, но T01V и последующие T01W/T01X завершились failed без implementation commit. T01Y наследует D15 целиком. Own data property `clock`/`git` проверяется из уже полученного descriptor без вызова пользовательского кода: supplied non-`undefined` value обязан быть function и иначе даёт generic `MemoryError`/exit 3 до route effects. Accessor остаётся lazy и не вызывается, если dependency не выбрана route; выбранный accessor result проверяется как `undefined|function` до emission, dispatch или mutation. Обязательный regression использует fresh repo + valid init + valid clock + `git: 0`, требует zero store/lock/temp/output effects и ломается, если type guard удалить. Positive companion доказывает, что unselected throwing `git` getter при init не читается.

### D16 — deterministic test-strength closure после failed T01V

T01V исчерпал два repair cycles. Final adversarial access/identity review вернул `CLEAN`, integration exported `run()` прошёл exit 0, но final contract/schema/craft review вернул `NEEDS REPAIR`: truth exported `run()` завершился exit 1, потому что descriptor-growth fixture запускал mutation через unsynchronized timer после `READY` и корректный bounded read мог закончиться первым. V2/v1 pre-rename hard-link fixtures также проверяли только конечный failure/restored state; удаление immediate old-CURRENT/rollback recheck не ломало oracle, потому что поздний rollback давал тот же asserted end-state. Поэтому T01V failed без implementation commit, а весь exact ten-path candidate и D13/D15 evidence перешли T01W.

D16 не добавляет runtime/schema capability. Descriptor growth обязан детерминированно начаться после первого реального descriptor read без timer/sleep и до завершения защищаемого bounded-read/recheck path; fixture доказывает наблюдение read, growth over cap, generic fail-closed и ломается при удалении descriptor recheck. V2/v1 pre-rename races используют deterministic barrier после temp `1n` и prior CURRENT/rollback `2n` checks, создают alias `3n`, а затем обязаны наблюдаемо доказать, что post-rename/install phase не была достигнута и prior CURRENT bytes/identity ни разу не заменялись. Удаление immediate old-CURRENT/rollback recheck должно достичь запрещённой phase marker и сломать каждый fixture; конечный restored state один не является достаточным oracle. Отдельные post-install rollback fixtures продолжают доказывать identity-safe recovery, alias preservation и unowned occupant preservation. Assertion/coverage weakening запрещён.

T01W реализовал D16 candidate и после repair2 получил PASS обоих focused exports и одного core suite, но final rereviews отклонили acceptance по actor preflight/oracle gap ниже. T01X закрыл эти cumulative paths кроме mutation-sensitive retained in-lock marker oracle и также failed без implementation commit. D16 сохраняется неизменным обязательством exact-ten T01Y, а historical PASS не считается acceptance.

### D17 — state-independent terminal actor preflight после failed T01W

Fresh final T01W adversarial rereview доказал, что `appendV2` получает, создаёт, пишет и fsync-ит Git-admin lock до того, как `validateDraftForPersistence` достигает actor guards для `goal.achieved`/`task.completed`. Поэтому запрещённый actor отклоняется после filesystem mutation; cleanup lock после отказа не выполняет reject-before-mutation. Contract rereview подтвердил, что production actor partition сама корректна, но manual fixture построил projection-schema-incomplete feedback без `disposition`, `statement`, `derivedFromEventIds`, а pure `validateDraft` oracle покрывал только `subagent` и не был mutation-sensitive для всех пяти actors, public append и replay. Truth/integration exports прошли exit 0, но executable closure не прошла; repairs T01W `2/2` исчерпаны.

D17 был единственным design delta при создании successor. State-independent event-family/actor shape/partition проверяется после D18 initial read-only marker authority на D19 stable module-owned snapshot, но до второго marker recheck, `openStore`, materialization/acquisition/write/fsync Git-admin lock и любых canonical-store/fold/projection mutations: `goal.achieved` допускает только `user|coordinator`, `task.completed` — только `coordinator`. Public append для каждого forbidden actor на safe real root доказывает, что lock не появился, data не изменились и canonical tree bytes/identities сохранились. Hash-valid replay с запрещённым actor отклоняется до fold/projection mutation и никогда не перечитывает caller envelope после snapshot. Schema-complete executable matrix покрывает `user|coordinator|subagent|tool|migration` для goal и task paths; каждый positive/negative row mutation-sensitive к удалению своего guard. State-dependent feedback/evidence/criteria freshness/task-attempt lineage остаются в обычной transition validation после получения state, но consume the same snapshot: D17 не объявляет и не требует их state-free preflight.

### D18 — marker-first authority и zero-draft-read ordering из T01X repair1

T01X build discovery показал, что буквальное D17 «до root/marker» конфликтует с D07/D13/M12: prepared marker обязан остановить direct mutation прежде, чем untrusted caller draft вообще будет прочитан. Repair1 (`1/2`) поэтому уточняет D17 до pre-lock/no-mutating-store boundary и добавляет ровно один новый design/acceptance delta D18 без изменения exact ten-path zone, event families, public authority или downstream behavior.

Repair1 зафиксировал initial prefix direct `appendV2`: public arity guard → read-only `assertMutationAllowed(root)` с zero caller-draft reads. D19 final repair2 добавляет после него stable snapshot/preflight и второй marker recheck до `openStore`/Git-admin lock/stateful transition/write/fsync path. Initial marker guard может разрешать/check root и marker, но до своего решения не читает ни одного поля caller draft. Hostile/malformed-root fixture наблюдает именно zero caller-draft reads, а не zero root/marker reads; прежний over-broad zero-read oracle исключён. Отдельный safe real-root invalid-actor fixture остаётся load-bearing и mutation-sensitive: no lock materialization, no data mutation, canonical tree bytes/identities unchanged. Никакой state-dependent feedback/evidence/freshness/lineage rule не переносится в state-free preflight; implementation, security и user acceptance остаются незаявленными до полного T01Y contract.

### D19 — stable module-owned snapshot и second marker recheck из T01X repair2

Fresh repair1 rereviews вернули `NEEDS REPAIR`: validate-then-clone и discarded validated return позволяли accessor-backed draft изменить actor после preflight, а caller envelope мог быть перечитан между hash/actor validation и fold/reducer. Caller draft/envelope поэтому не является authority до одного stable module-owned snapshot. Snapshot строится ровно один раз; state-independent shape/actor/hash validation, последующая full transition validation, reducer/fold и persistence используют только этот validated snapshot и не обращаются снова к caller object/accessors.

Snapshot сам может выполнить getter, создающий prepared marker, поэтому D18 initial marker check недостаточен как единственный pre-lock barrier. Final direct-append order: arity → initial read-only marker authority with zero caller-draft reads → one stable snapshot + state-independent validation → second read-only marker recheck → `openStore`/Git-admin lock → stateful full transition/write/fsync from the same snapshot. Существующий in-lock marker recheck обязателен и закрывает race после second check. Executable accessor-mutation, getter-created-marker, exact malformed-root zero-draft-read, safe-root public append и hash-valid fold/replay matrices должны быть mutation-sensitive к repeated caller read, validate-then-clone, discarded validated return, missing second marker check и caller-envelope reducer input. D19 не переносит state-dependent feedback/evidence/freshness/lineage правила в preflight; оно только фиксирует единственный объект authority для их обычной stateful validation. Repair2 — final `2/2`, implementation/security/user acceptance отсутствуют.

### D20 — mutation-sensitive retained in-lock marker oracle после failed T01X

Final T01X behavior rereview вернул `CLEAN`, truth exported `run()` завершился exit 0, integration exported `run()` завершился exit 0, а cumulative D13–D19 paths кроме одного test oracle признаны clean. Final I/O rereview вернул `NEEDS REPAIR` только потому, что D19 getter-created-marker fixture всегда отклонялся на втором pre-lock marker check: удаление только production-correct retained in-lock recheck оставалось green. Repairs T01X `2/2` исчерпаны; implementation/security/user acceptance и implementation commit отсутствуют.

D20 не меняет production order или public API. Deterministic append fixture создаёт exact prepared marker после второго pre-lock check и exact acquisition принадлежащего попытке Git-admin lock, но до retained in-lock marker recheck. Phase observer обязан доказать, что исполнен именно in-lock branch; rejection происходит до journal/projection write, HISTORY/CURRENT/repository bytes и identities остаются неизменными, marker retained, а lock cleanup ownership-safe. Удаление только retained recheck делает fixture red. Сначала используется существующий test barrier; новый production hook запрещён, если diagnosis не доказал его необходимость. Все D13–D19 semantics, включая state-dependent transition validation, сохраняются без weakening.

### D21 — migration receipt не расходует record capacity

Fresh synthetic proof обнаружил missing seam до T02 implementation: public v1 checkpoint с ровно 50 valid legacy records проходит v1 validation, но accepted v2 fold хранит обязательный `migration.v1_imported` receipt в том же `legacyImports[maxItems=50]`. Поэтому receipt + 49 records проходит, а receipt + 50 records падает с `projection collection exceeds the schema bound`; lossless migration полного valid v1 domain невозможна.

T02A исправляет только disposable projection representation: top-level singleton `legacyImportReceipt = MigrationReceiptState|null` хранит receipt, а существующий `legacyImports = LegacyImport[0..50]` хранит только records. Reducer `migration.v1_imported` устанавливает singleton; `migration.v1_records_imported` по-прежнему добавляет records и отклоняет 51-ю запись. Journal event families, payloads, hashes, epoch/bootstrap order, inspect schemas и все прочие collection bounds не меняются. Existing valid journals replay без rewrite; pre-D21 `CURRENT.json` остаётся disposable/stale и обновляется только explicit authorized rebuild/migration write path. Exact implementation zone: `references/projection-v2.schema.json`, `scripts/lib/core/domain-v2.mjs`, `scripts/tests/core/migration-invariants.test.mjs`.

## Критерии сборки и проверки

1. Existing v1 direct tests проходят без ослабления; добавлены fixtures корректного, stale, partial, corrupt, hard-linked и linked-worktree v1 store.
2. Migration test сравнивает SHA-256 и bytes `HISTORY.v1.ndjson` с исходным v1 journal, проверяет ordered bootstrap `project.initialized` → `migration.v1_imported` → contiguous bounded chunks, exact coverage latest v1 snapshot, idempotence, каждую schema-valid marker phase form, `checkpoint` exit 3/no mutation при каждой, resume, permitted rollback и inconsistent-layout refusal.
3. Golden fold test удаляет `CURRENT.json`, пересобирает его и получает canonical-identical projection.
4. Schema parity test доказывает, что event union, event-specific feedback payload branches, CLI templates, reducer handlers и transition tables содержат одинаковый полный набор event types; projection и inspect branches проходят exact schemas без unknown fields. Отдельные post-schema fixtures доказывают, что shared `validateInspectSemantics` принимает typed coordinator/handoff и canonical receipt, а отклоняет duplicate primary/nested IDs, crossed task/criterion IDs, incomplete/mismatched evidence set, non-canonical text/locator, wrong schemaVersion/finalGoal и unequal aligned commits до emission.
5. Table tests покрывают каждую ячейку разрешённых переходов и representative запрещённые goal/task/attempt/criterion/feedback/handoff/contradiction transitions; generic feedback schema mismatch, dissatisfied/rejected без lesson/action/plan, `handoff.reported` без exact terminal attempt task/owner/outcome linkage и retry без feedback/failure link + changed auditable fields отклоняются.
6. Fresh-chat fixture доказывает coordinator startup и bounded handoff views, recovery final goal, criteria, owner, next action, task failure, **goal-level failure без task**, rejection, lesson и stale evidence; goal failure одинаково виден в text inspect, inspect JSON и subject history.
7. Adverse-retention fixture завершает последующую успешную попытку после failure/rejection, но предыдущие goal/task failure и feedback остаются в history/summary; новая attempt ссылается на исходный failure/feedback и структурно изменённый approach/hypothesis, при этом output не заявляет, что смысловая новизна доказана.
8. Freshness fixtures покрывают source digest, HEAD/status drift, partial fingerprint, time expiry, negative clock skew, unreadable source и immutable user evidence; ни один historical PASS не повышается автоматически.
9. Security fixtures используют synthetic needles и проверяют generic non-echo errors, Unicode `Cf`/`Cc` and control-only CLI rejection, inspect subject+handoff conflict, path escape, reparse/hard link, oversized event/graph/output и prompt-like memory strings as data.
10. Graphify fake-runner fixtures покрывают absent CLI, absent/custom graph, canonical 40/64-char Git IDs, `built_at_commit` exact match/mismatch, dirty worktree, missing fields, `links`/legacy `edges`, malformed/oversized JSON, timeout/nonzero/truncation, exact env, shared semantic validation before receipt acceptance и отсутствие writes Project Memory/Graphify кроме раскрытого query stamp со стороны fake.
11. Rationale audit проверяет mandatory comparison rows, primary-source version/date/link, explicit tradeoff и привязку каждого architecture item к requirement.
12. Package contract обновляется согласованно: helper version 2.x, v2 schemas/templates, rationale, SKILL, README, security workflow, AGENTS example, examples, validator и tests. Обязательные финальные команды: `npm run check`, `npm run audit:dev`, затем точный diff review.
13. Core truth-closure suite исполняет D13 matrix целиком через public CLI и direct exports: marker barrier, append/replay/bounded projection data semantics/inspect contract fixtures/v1 additive/I-O rows, persisted task verification/acceptance recomputation, coherent failure/lesson/handoff lineage, explicit manual contradiction data lifecycle и canonical schema/NFC split. Exactly three fake downstream handlers доказывают только exact routing/sentinel exits без seeded stub-message assertions; core context не содержит filesystem/runner/renderer/migration engine. Каждый matrix row имеет принимающий и отклоняющий fixture; отказ сверяет exit boundary, generic non-echo и exact side-effect contract. Live freshness и actual `inspect/history` rendering/observations проверяет T03. Отдельный focused PASS, ordinary `node --test` discovery или schema-only PASS не закрывает строку и не принимает T01T/T01V/T01W/T01X/T01Y.
14. Accepted D14 prerequisite fixture исполняется через public exported `run()`, сохраняет все 45 existing event families и для task failure связывает `approachId`/`hypothesisId` с exact linked attempt. Его commit содержит только `all-event-paths.test.mjs`, не меняет production code и не считается acceptance ни одной строки matrix; D13 всё равно принимается целиком в exact ten-path T01Y zone.
15. D15 regression доказывает fail-closed top-level `main` value-type boundary: fresh-repo valid init с valid clock и own data `git: 0` даёт generic exit 3 и zero store/lock/temp/output effects; type-guard removal ломает fixture. Own data values проверяются без getter invocation, selected accessor results — до effects, а unselected throwing accessors остаются unread. T01Y наследует это единственное implementation требование T01V поверх неизменной D13 matrix.
16. D16 fixtures детерминированно привязаны к защищаемым фазам: descriptor growth начинается после первого реального descriptor read без timer/sleep, а v2/v1 pre-rename races доказывают, что post-rename/install phase не достигнута. Удаление соответствующего descriptor или immediate old-CURRENT/rollback recheck ломает negative fixture; final restored state без phase observation недостаточен. Все D13/D15 assertions и coverage сохраняются.
17. D17 executable actor matrix проверяет schema-complete goal/task paths для всех `user|coordinator|subagent|tool|migration`: goal принимает только user/coordinator, task completion — только coordinator. После успешной initial read-only marker authority forbidden public append на safe real root отклоняется по actor snapshot до `openStore`/появления Git lock/data mutation с canonical tree/identity unchanged; hash-valid replay отклоняется до fold/projection mutation. Удаление каждого actor/path guard ломает соответствующую строку; state-dependent transition validation не переносится в preflight.
18. D18 direct-append initial-order fixture доказывает `arity → assertMutationAllowed(root) with zero caller-draft reads`; exact malformed-root direct append не требует zero root reads, а real-root invalid actors дают no lock/data mutation и byte/identity-equivalent canonical tree. D19 продолжает этот prefix stable snapshot/second-marker steps; удаление или перестановка initial ordering guards ломает соответствующий oracle.
19. D19 fixtures доказывают один stable module-owned snapshot для caller draft/envelope: shape/actor/hash/full transition/reducer/persistence используют только validated snapshot. Append выполняет `arity → initial marker zero draft reads → snapshot + state-independent validation → second marker recheck → openStore/lock/stateful validation/write`, сохраняя in-lock marker recheck. Accessor-mutation, getter-created-marker, exact malformed-root, public append и hash-valid fold/replay matrices ломаются при repeated caller read, validate-then-clone/discarded validated return, missing second marker guard или caller-envelope reducer input; mutation sensitivity retained in-lock guard отдельно закрывает D20.
20. D20 deterministic fixture создаёт prepared marker после second pre-lock check и exact acquisition owned Git-admin lock, но до retained in-lock marker recheck. Phase observer доказывает execution этого branch; append rejects до journal/projection write, HISTORY/CURRENT/repository bytes и identities неизменны, marker retained, lock cleanup ownership-safe. Удаление только retained recheck делает fixture red; existing test barrier предпочтителен, production hook требует доказанной невозможности exact fixture без него.
21. D21 focused fixture сначала red на accepted baseline для receipt + 50 valid v1 records, затем доказывает schema-valid `legacyImportReceipt` singleton и exact 50-record `legacyImports`; 51-я record остаётся rejected, а event-family/epoch/bootstrap/hash contracts и все unrelated collection bounds остаются неизменны.

### Привязка технических углублений

Технические конструкции, которых буквально не было в brief, не являются самостоятельными `A##` capabilities. Event envelope, schemas, fold, projections, canonical hashing и migration protocol — implementation decisions/deepenings R01/R02/R10/R13/R18i: без них нельзя машинно отличить историческое утверждение от текущего проверенного состояния и безопасно продолжить v1. Startup JSON/handoff views — deepening R10/R11. Predicate keys и freshness algorithm — deepening R13/R18i. Goal-subject failure model — deepening R13/R15: честность о провале цели не должна зависеть от существования искусственного таска. Required feedback lesson/action и retry linkage — deepening R15/R16: пользовательское «не нравится» должно менять следующий auditable подход, не исчезая в prose. Graphify receipt/query wrapper — deepening R09. Rationale deliverable — deepening R01/R02. Они не создают пользовательскую функцию вне долгосрочной памяти; каждый обязан остаться в указанном parent scope и пройти audit mapping.

## Вне рамок

| Требование / тема | Почему не сейчас |
|---|---|
| Гарантия, что любой агент всегда вспомнит и выполнит память | R10/R11: storage и inspect уменьшают риск, но не могут гарантировать поведение модели |
| Graphify refresh/update/extract/watch/install/hooks или запись graph export | R09: для совместимости достаточно coexistence, receipt и orientation; mutation требует отдельной авторизации и privacy design |
| Импорт Graphify Python internals или поддержка его неверсированной schema | R09: только публичный CLI и tolerant probe снижают coupling |
| Общий journal с Graphify work memory | R09: разные authority и privacy semantics |
| Embeddings, vector DB, RDF/PROV serialization и UI dashboard | R02/R03: structured JSON + CLI закрывают первый runnable slice |
| Multi-writer, divergent worktree merge, remote sync | R10/R11: нарушает один линейный authority; отдельная distributed design |
| Автоматический rollover, pruning adverse history и unlimited retention | R04/R07/R16: v2 пока fail-closed на bounded epoch, чтобы не потерять плохие исходы |
| Encryption at rest, signatures, transparency log и external anchor | Security hardening следующего уровня; локальная hash-chain не обещает tamper-proof |
| Автоматическое принятие результата вместо пользователя | R14/R16: acceptance принадлежит пользователю |
| Восстановление смысла свободных v1 status с помощью LLM | R13/R18i: запрещено non-inference rule |

## Открытые места

Placeholder пользовательских фактов нет: final goal конкретного consumer project всегда должен прийти из его пользователя/brief. Неустранимые границы остаются явными:

1. У Graphify v0.9.43 нет versioned `graph.json` schema и стабильного machine-readable query-output contract. Поэтому v2 не парсит query answer, а tolerant probe и wrapper должны быть version-qualified; неизвестная будущая версия деградирует до `observed_unverified`.
2. Cross-platform последовательность нескольких rename не становится одной транзакцией; marker/resume делает промежуточное состояние однозначно диагностируемым, но не обещает all-or-nothing filesystem primitive.
3. Schema может потребовать `actor.kind=user` и user-message evidence, но не аутентифицирует человека и не доказывает, что coordinator faithfully summarized сообщение. Так же startup protocol нельзя принудительно исполнить произвольной моделью. Это structural/audit mitigation, не identity/compliance guarantee.

## Решения восстановления D07–D21

| ID | Авторитетное решение | Служит |
|---|---|---|
| D07 | Exact prepared marker — глобальный write barrier в CLI, store и direct `journal-v2`; mutation разрешена только explicit resume/rollback без общего bypass | R10, R13, R17i, R18i |
| D08 | Shared pure bounded `validateInspectSemantics(value)` после canonical schema закрывает typed coordinator/handoff branches, primary/nested ID uniqueness, full handoff/task/criteria/all-evidence linkage, canonical text/locator, feedback/handoff cross-field truth и receipt commit equality; T03/T04 вызывают его до emission/receipt acceptance без local substitute | R03–R05, R07–R09, R11–R18i |
| D09 | v1 получает dual surface внутри owned `legacy-v1`: старый raw inspect/history не меняется, compatibility renderer возвращает честный `inspect --json` `legacy-v1` без continuity; typed handoff требует explicit migration | R03, R10, R11, R13, R17i, R18i |
| D10 | Единственный `GraphifyReceiptV1` живёт в `v2-contract` и переиспользуется inspect/adapter; `not_present` сохраняет независимые live facts и запрещает graph-derived fields; Git IDs exact 40/64 lowercase hex, aligned commits exact equal | R09, R13, R17i, R18i |
| D11 | Core имеет только три downstream command-handler injections с downstream defaults и без runner/renderer/engine context; empty/Cf/control CLI и subject+handoff conflict — usage exit 2; malformed store components — integrity exit 3/no mutation; leading-dash Graphify path остаётся opaque handler data, runner ownership начинается только в T04; все branches/categories/bounds закрыты | R09, R10, R13, R17i, R18i |
| D12 | После трёх repair cycles T01R и final blind review его результат не принят; новый T01S выполняется в fresh context. Reviewer scope incident доказал только два read-only exit-3 generic failures, no returned data, no writes и no further store access | R13, R14, R18i |
| D13 | Core truth closure специфицируется и принимается одной closed executable matrix через direct append validation, replay, bounded projection data semantics, inspect schema/semantic fixtures, v1 additive compatibility и frozen I/O access/side-effect contracts. Schema-expressible canonical checks и semantic-only NFC checks разделены, но только совместный PASS обязателен; live freshness и actual inspect/history observations остаются T03 | R02–R05, R07–R18i |
| D14 | Accepted exhaustive all-event fixture выравнивает task failure `approachId`/`hypothesisId` с exact linked attempt, сохраняет 45 existing event families и остаётся sole-file test-only commit T01U; ten-path matrix zone не расширяется | R13, R18i, D13 |
| D15 | После failed T01T top-level `main` проверяет уже present own-data `clock`/`git` value types до effects, selected accessor result до его использования и никогда не читает unselected accessor; fresh invalid-git init regression обязан доказать zero effects | R13, R17i, R18i, D13 |
| D16 | После failed T01V descriptor growth детерминированно начинается после первого real descriptor read без timers/sleeps, а v2/v1 pre-rename fixtures наблюдаемо доказывают отсутствие post-rename/install phase; removal защищаемых rechecks обязан ломать fixtures | R02, R10, R13, R14, R17i, R18i, D13 |
| D17 | После failed T01W state-independent terminal actor/shape partition preflight-ится после D18 initial marker authority на D19 stable snapshot, но до `openStore`, Git-admin lock/write/fsync и canonical-store/fold/projection mutations; schema-complete five-actor matrix доказывает goal `user|coordinator`, task completion `coordinator` only, real-root public append no-lock и hash-valid replay rejection, не перенося state-dependent feedback/evidence rules из transition validation | R02, R10, R13, R14, R17i, R18i, D13 |
| D18 | T01X repair1 фиксирует initial direct-append order `arity → read-only assertMutationAllowed(root) with zero caller-draft reads`; hostile-root zero-read сужен до draft, real-root zero-lock/data/tree-identity oracle остаётся обязательным, а D19 продолжает order snapshot/second-marker steps | R10, R13, R17i, R18i, D07, D13 |
| D19 | T01X final repair2 делает caller draft/envelope non-authority до одного stable module-owned snapshot; shape/actor/hash/full transition/reducer/persistence используют только validated snapshot, а append после D18 initial marker выполняет snapshot/preflight → second marker recheck → store/lock/write с retained in-lock recheck; accessor/getter-marker/malformed-root/public-append/hash-valid fold/replay matrices обязательны | R10, R13, R14, R17i, R18i, D13, D17, D18 |
| D20 | После failed T01X deterministic append fixture создаёт prepared marker после second pre-lock check и exact owned lock acquisition, но до retained in-lock recheck; phase observer доказывает branch, rejection предшествует journal/projection write, HISTORY/CURRENT/repository identities неизменны, marker retained, cleanup ownership-safe, удаление guard делает fixture red | R10, R13, R14, R17i, R18i, D13, D19 |
| D21 | Projection отделяет единственный `legacyImportReceipt` от `legacyImports[0..50]`, чтобы mandatory receipt не расходовал capacity valid v1 records; journal event family/payload/epoch и global bounds не меняются, 51-я record отклоняется | R02, R10, R13, R17i, R18i |

## Покрытие манифеста

| Требование | Раздел спецификации |
|---|---|
| R01 | История 1; «Аудит и обоснование»; «Модель v2»; «Критерии сборки и проверки» |
| R02 | История 2; «Аудит и обоснование»; «Решение»; «Сущности проекции» |
| R03 | Истории 3–4; «Inspect и rendering» |
| R04 | История 5; инварианты 6, 13; adverse-retention test |
| R05 | История 6; «Конечная цель»; инварианты 1–2, 11 |
| R06 | Истории 7–8; enums; инварианты 3–4 |
| R07 | История 9; инварианты 6–7 |
| R08 | История 10; failure contract в инварианте 6 |
| R09 | Истории 11–12; «Graphify: ограниченная совместимость» |
| R10 | История 13; journal/projection/migration; честный non-goal |
| R11 | Истории 14–14a; startup/handoff protocol; handoff invariants; inspect JSON seam |
| R12 | История 15; criterion enums/invariants/freshness |
| R13 | История 16; `completed` invariant; task/goal failure truth contract; migration non-inference |
| R14 | История 17; отдельные axes и rendering formula |
| R15 | История 18; task/goal failure + lesson/retry invariants |
| R16 | История 19; required feedback lesson/action, retry linkage, authority и retention |
| R17i | История 20; module boundaries; package acceptance criterion 10 |
| R18i | Истории 21–22; computed freshness; contradiction policy; migration rules |

## Контракт для плана

```text
BUILD: typed v2 event journal + deterministic CURRENT projection + explicit v1 migration
SCHEMA: exact closed event/projection/inspect JSON schemas; parity meta-test + full transition matrices
READ: canonical coordinator startup + bounded handoff inspect JSON with four independent axes
ADVERSE: goal/task failures are first-class; dislike requires lesson/action and linked auditable retry
GRAPHIFY: optional bounded observe/query only; no install, refresh, graph writes or authority promotion
SAFETY: preserve every v1 bound/file/lock/worktree guard; reject unknowns and prohibited data without echo
MIGRATION: ordered bootstrap + singleton receipt + 0..50 bounded legacy records + phase marker/resume; preserve v1 bytes, infer nothing
RECOVERY: T01R/T01S/T01T/T01V/T01W/T01X are failed evidence; accepted T01U owns one all-event lineage fixture; T01Y owns the ten-path executable core/schema/I-O truth matrix plus inherited D15–D19 and only D20 mutation-sensitive retained in-lock marker oracle; T02A owns the D21 projection-capacity prerequisite before T02 while T03/T04 remain active
VERIFY: rationale + v1 regression + schemas/transitions/fold/migration/startup/freshness/security/Graphify tests
```

---

# Amendment 2026-08-17 — production successor contract

## Статус, scope и version boundary

Этот amendment покрывает `2026-08-17-brief.md` и уточнение, что Project Memory
обязан полностью работать без Graphify. Он не принимает и не отменяет историю:

- T01, T01U и T01Y имеют только process-acceptance evidence своих ограниченных
  v2 scopes; security review и user acceptance отсутствуют;
- T01R, T01S, T01T, T01V, T01W и T01X остаются terminal failed evidence;
- bytes T02A, T03 и T04 — непринятый candidate-WIP; их старые критерии не
  являются acceptance нового brief и WIP нельзя reset/delete;
- G2 amendment остаётся `pending`: его делает независимый reader только по
  `2026-08-17-brief.md` + `spec.md`, без manifest/chat.

Exact Result/Conflict entities, actor `external_source` и новые enums несовместимы
с v2 projection/inspect shape, поэтому новый contract явно версионирован:

```text
journal schemaVersion=3; projectionVersion=3; inspectVersion=2;
cliContractVersion=2; GraphifyReceiptVersion=2; MigrationReceiptVersion=2
```

V1/v2 stores остаются read-only совместимыми и мигрируют только explicit
`migrate --to 3`; existing bytes/status не получают нового смысла по inference.

## Full + deep self-briefing

Факты о пользователе не придуманы; secrets/placeholders отсутствуют. Craft
decisions помечены `ASSUMPTION`:

1. **ASSUMPTION:** incompatible public truth contract получает schemaVersion 3,
   а historical v2 остаётся читаемым baseline без user acceptance.
2. **ASSUMPTION:** authoritative writer принимает bounded JSON text/bytes;
   object convenience разрешён только module-owned internal code.
3. **ASSUMPTION:** unknown Graphify version допускает bounded observation с
   limitation, но query/path/explain запрещены до verified capability.
4. **ASSUMPTION:** portability доказывает Windows/macOS/Linux CI; локально
   неприменимый junction/crash/process-tree case — counted SKIP, не PASS.
5. **ASSUMPTION:** user acceptance остаётся `pending` до final evidence report.

Premortem routes: unbounded snapshot → T01Z; false-green harness → T01Z/T06;
lossless migration → T02A/T02; Graphify sidecars/stamp/authority → T04;
cross-platform overclaim → T06. Ни один finding не снимает requirement.

## Successor truth model

### Exact enums and entities

```text
ExecutionStatusV1 = planned | in_progress | succeeded | failed | blocked |
                    partial | unknown | superseded
VerificationStatusV1 = unverified | passed | failed | inconclusive | expired
UserAcceptanceStatusV1 = pending | accepted | rejected | needs_changes
FreshnessStatusV1 = fresh | stale | unknown | not_applicable
ActorKindV1 = user | coordinator | subagent | tool | migration | external_source
```

Internal v2 lifecycle strings видны только в legacy view. `succeeded` записывается
только при current authorizing evidence для всех active criteria. Поздний drift не
переписывает execution: view честно показывает `succeeded` вместе с
`verification=expired` и/или freshness=`stale`.

Projection v3 содержит 17 адресуемых сущностей: Project, Goal, Criterion, Task,
Attempt, Result, Evidence, Failure, Feedback, Decision, Claim, Conflict, Lesson,
NextAction, Handoff, MigrationReceipt и GraphifyReceipt. Required closure:

```text
Goal -> Criterion -> Task -> Attempt -> Result -> Evidence -> Feedback
     -> Lesson -> NextAction
```

`ResultV1` — closed object:

```text
resultId, goalId, criterionIds[], taskId, attemptId, actor,
expected, actual, execution, verification, acceptance,
evidenceIds[], verificationMethod, verifiedAt?,
context {commit,worktree,sourceRefs[]}, failureId?, blockerReason?, impact,
lessonId?, nextActionId?, relatedEntityIds[], derivedFromEventIds[]
```

`NextActionV1` — first-class closed object, а не свободная строка:

```text
nextActionId, goalId, criterionIds[], taskId?, attemptId?, actor, ownerActor,
action, rationale, expectedOutcome, verificationMethod,
execution:ExecutionStatusV1, sourceFailureIds[], sourceFeedbackIds[],
sourceLessonIds[], evidenceIds[], relatedEntityIds[], derivedFromEventIds[]
```

`next_action.recorded` создаёт его только после существующих source links;
`next_action.status_changed` использует те же execution transitions, actor rules и
evidence gate, что Result/Task. Lesson, Failure, Feedback, Result и Handoff хранят
только `nextActionId`. Drill-down по NextAction всегда возвращает сам объект,
source Lesson/Failure/Feedback, owning Task (если есть), criteria и Goal; dangling
ID, prose substitute или action без owner/expectedOutcome/verificationMethod
отклоняется schema/runtime parity до append.

Failure различает confirmed/hypothesis/unknown root cause и хранит symptom,
impact, unchanged. Conflict хранит обе/all Claim IDs и evidence обеих сторон;
recency/authority/retrieval miss его не разрешают.

### Authority, evidence and freshness

| Actor | Может | Не может авторизовать |
|---|---|---|
| `user` | final goal, feedback, acceptance, correction | tool/source observation без evidence |
| `coordinator` | plan, task/result, verified handoff decision | user acceptance от своего имени |
| `subagent` | attempt/handoff report draft | своё принятие или independent verification |
| `tool` | bounded observation/evidence draft | acceptance или success сам по себе |
| `migration` | imports и MigrationReceipt | inferred legacy success/acceptance/freshness |
| `external_source` | cited claim/evidence provenance | journal permission или execution status |

Independent verification требует verifier actor/run, отличный от owner/run attempt.
`EvidenceV1` хранит kind, source, expected, actual, observedAt, actor, verifier,
method, outcome, criterionIds, taskId, commit/worktree context, sourceRefs,
freshnessPolicy, limitations, authorizing и derived events. Graphify всегда
`authorizing=false`. Missing → unverified; failed → failed; mixed/unreproducible →
inconclusive; ранее passing, но expired/stale → expired.

Freshness имеет независимые `commit|worktree|evidence|source|aggregate` поля.
Любой known stale → stale; иначе любой unknown → unknown; иначе хотя бы один fresh
→ fresh; только все not_applicable дают not_applicable. Known HEAD mismatch
остаётся stale при partial/unknown Git status.

## Event journal v3 and D22 bounded mutation boundary

Closed event registry, с exact parity schema/runtime/reducer/templates/docs/tests:

```text
project.initialized
goal.declared | goal.status_changed
criterion.declared | criterion.status_changed
task.planned | task.status_changed
attempt.started | attempt.finished
result.recorded | result.superseded
evidence.recorded | evidence.reverified
failure.recorded
feedback.recorded | feedback.corrected
decision.recorded | decision.revised
claim.asserted | claim.disputed | claim.superseded | claim.retracted
conflict.recorded | conflict.resolved
lesson.recorded
next_action.recorded | next_action.status_changed
handoff.created | handoff.reported | handoff.accepted | handoff.rejected |
handoff.cancelled
migration.receipt_recorded
graphify.receipt_recorded
```

Journal line — LF-terminated JCS JSON event with sequence, deterministic eventId,
previous hash и SHA-256 event hash. Duplicate event/key, unsafe integer,
float/non-finite, unknown field, invalid UTF-8/NFC/control, gap/reorder/omit/substitute
или incompatible version fail closed.

Authoritative seam:

```text
appendV3(root, jsonTextOrBytes) -> CommitReceipt
```

Порядок: arity/type without property reads → initial marker authority **before any
input read** → only primitive string/copied Uint8Array (unbranded object/Proxy/
accessor reject without property reads) → primitive length + UTF-8 cap ≤64 KiB →
iterative lexical pre-scan for depth/items/tokens/string bytes/duplicate keys/
Unicode/safe integers → JSON.parse only after caps → iterative module-owned
freeze/brand/JCS → second marker check → openStore/owned lock → retained in-lock
check → stateful transition/hash/append/fsync/projection install using only branded
snapshot. No unbounded stringify/deep clone. Replay uses the same bounded line
capture/prescan/parse/freeze/brand; epoch journal cap stays finite (8 MiB here).

No-effect compares bytes and identities of journal, projection, lock/temp, relevant
Git administration, worktree and external sentinel. Removing/moving each guard
must make its fixture red. Claims cover only executed module-owned surface;
unsupported OS cases are counted SKIP with reason. Authoritative bytes boundary
executes no caller object code. Concurrent writer/reader, lock race, stale/unowned
lock and crash-before/after-fsync/rename are explicit cases. Delete/rebuild projection
must yield canonical-equivalent bytes from journal only.

## CLI v2, continuity and filters

Mandatory executable top-level commands:

```text
init | record | inspect | history | handoff | validate | doctor | rebuild |
migrate | graphify
```

`handoff` не прячется только за inspect flag. `rebuild [--dry-run]` replay-ит до
write и никогда не меняет journal. Potential mutators support `--dry-run` with
proven no-effect. Shared filters for `inspect|history|handoff`:

```text
--goal <id> --criterion <id> --task <id> --attempt <id>
--actor <ActorKindV1> --status <exact-enum> --evidence <id>
```

Filter выбирает seed и восстанавливает minimum typed closure; requested entity не
исчезает. Evidence drill-down всегда сохраняет evidence→criterion→task→goal.
Coordinator view одной командой возвращает goal, criteria, verified/unverified/
expired/stale work, failures, rejection/needs_changes, blockers, conflicts, active
tasks, actors, next actions и prohibited/disproved approaches. Handoff содержит
один full assignment с linked goal/criteria/task/attempt/evidence/failures/lessons,
allowed paths и prohibited actions; unrelated history исключён.

Text и JSON имеют bounded deterministic ordering. Exit codes: `0 success`,
`2 usage/schema/transition`, `3 integrity/corruption/path/lock`, `4 optional
external adapter`, `5 incompatible version`. Output сначала собирается в bounded
buffer; error/timeout/output-cap даёт **zero partial stdout** и bounded redacted
stderr. Исторический Graphify truncated-output test superseded: cap breach теперь
error, не partial success. Нет hidden network/install/daemon/watch/background или
read-time repair. Renderer не печатает bare “готово”, “исправлено”, “совместимо”,
“безопасно” или PASS без current evidence.

## Normative proportional-security and no-obstruction contract

Ordinary read-only commands `inspect`, `history`, `handoff`, `validate`, `doctor`,
`rebuild --dry-run` and `migrate --dry-run` perform only bounded reads of the
selected Project Memory/source inputs. They acquire no mutation lock, create no
directory/temp/marker, write no journal/projection/Git administration/worktree or
external file, make no network request and do not discover, import or execute
Graphify. Their no-effect contract is public behavior, not test setup.

Integrity failure in the selected store/source may fail that command, but an absent,
unknown or broken Graphify installation affects only an explicit `graphify`
operation. Adapter stamp/timeout/version/output failures never block or downgrade
ordinary memory commands. Likewise an OS-specific link/crash/process-tree check
irrelevant to the selected safe read is not a runtime prerequisite: its test
evidence remains scoped SKIP/unknown until a capable platform executes it.

Mutating commands apply only guards relevant to their actual target and risk. A
failed guard proves bounded no-effect for that attempted mutation; it does not
create a global security ceremony or background repair that obstructs unrelated
safe work. Errors name the selected boundary without echoing private paths, input,
secrets or adapter output.

## Migration v1/v2 -> v3

`migrate --to 3 [--dry-run|--resume|--rollback]`:

- source v1/v2 bytes не меняются; archives byte-identical и hashed;
- preflight validates the complete source journal, identity, bounds and every record
  before marker/lock/staging; each original record ID is copied **exactly**;
- malformed/unsafe/duplicate source ID or collision with any reserved/existing v3
  ID rejects before staging/commit with the full no-effect oracle; migration never
  hashes, namespaces or otherwise synthesizes replacement target IDs;
- MigrationReceiptV2 — singleton отдельно от imported domain records;
- receipt хранит versions, source/journal hashes, counts and ordered
  `records[{index,recordId,sourceSemanticSha256,importedSemanticSha256}]`; exact
  recordId/order equality and equal semantic hashes prove identity/count/order/
  meaning rather than a generated target-ID mapping;
- legacy status/checkedAt импортируется unverified/unknown, без inference;
- bounded staging first builds and validates the **entire** candidate v3 journal,
  including all subject records and a separate receipt event, plus the derived
  projection; no candidate event is appended incrementally to authoritative history;
- under one owned lock, the only commit point atomically installs the already valid
  complete journal and fsyncs its directory. Every reported error before that point
  removes only attempt-owned staging/lock and proves source, authoritative journal,
  projection, Git/worktree and external sentinel unchanged;
- after journal commit, projection install failure is not rollback/error: return
  success with `journalCommitted=true`, `projection=stale`, no false PASS, and an
  exact `rebuild --dry-run` then `rebuild` recovery path. Journal stays authority;
- crash recovery determines committed/not-committed solely by validating the
  installed candidate's complete hash chain and terminal receipt. Invalid/absent
  chain means not committed and safe retry; valid complete chain means committed
  and projection may be rebuilt. No state exposes a prefix of migrated records;
- marker phases support explicit resume and only pre-commit rollback; repeated
  committed migration returns idempotent already-migrated zero-write result;
- unsupported/inconsistent layout fails clearly and mutation-sensitively; replay
  equals installed projection, including exact 50-record capacity and 51st refusal.

T02A D21 candidate сначала проходит fresh review по amendment; его bytes могут
быть reused, старый focused PASS не является acceptance.

## GraphifyReceiptV2 — strict optional adapter

### Standalone core and verified upstream

Graphify никогда не import-ится core, не является dependency и вызывается только
explicit `graphify`. Absent CLI и poisoned PATH обязаны давать эквивалентные
exit/output/store effects для всех ordinary Project Memory commands. Init, record,
validate, rebuild, migrate, inspect и handoff работают без Graphify/graph.

Receipt/query output orientation-only: не ставит execution/verification/acceptance/
freshness, не авторизует succeeded, не пишет Project Memory и не является sole
durable evidence.

Official latest recheck 2026-08-17: Graphify `v0.9.45`, commit
`0738af373af9cf5c95f862cc5f3327fd96b4ea23`, PyPI `graphifyy` 0.9.45. Это
version-qualified research evidence. Capability matrix не hard-coded навсегда:
unknown version разрешает bounded observe с `unknown_version`, а query/path/explain
exit 4 до verified argv contract. No install/update/check-update/watch/hooks/daemon/
extract.

Observation читает только selected in-repo `graph.json` (default
`graphify-out/graph.json`) как regular one-link non-reparse file. Same descriptor
open/fstat/read/fstat, SHA-256 и cap 64 MiB. Bounded streaming tokenizer не хранит
node/edge text: считает top-level nodes и `links` либо legacy `edges`, извлекает
bounded `built_at_commit`. Receipt:

```text
GraphifyReceiptV2 {
  receiptId, receiptVersion=2, state,
  cliVersion:string|null, producerVersion:string|null,
  graphPath, byteSize?, rawSha256?, nodesCount?,
  edgeKind?:links|edges, edgeCount?, builtAtCommit?,
  repositoryHead, workspaceDirty, observedAt,
  orientationOnly:true, authorizesTruth:false, limitations[]
}
```

Installed CLI version не равен producer version. Если graph не доказывает producer,
`producerVersion=null` и mandatory `producer_version_unknown`. Другие mandatory
limitations по факту: dirty workspace, unknown graph completeness, unknown semantic
extraction completeness, custom root, unknown version, alignment-not-truth.
`built_at_commit==HEAD` — только alignment, не freshness/truth.

### Operation-specific runner and stamp effects

Verified v0.9.45 validators:

```text
query <one-question> [--dfs] [--context <bounded>] [--budget <bounded-int>]
path <source> <target> [--directed|--undirected]
explain <one-node>
```

Generic passthrough forbidden; `path` requires source+target. Чтобы default boundary
читал только graph.json и `explain` не подхватил `.graphify_learning.json`/sources,
runner копирует только validated graph bytes в identity-checked module-owned temp
directory и указывает этот snapshot; sidecars не копируются.

Spawn: argv array, `shell:false`, exact arg caps, timeout, 64 KiB stdout/stderr,
trusted process-tree termination, minimal allowlisted env,
`GRAPHIFY_QUERY_LOG_DISABLE=1`; credential-like argv rejects, provider credentials/
full env absent. Output bounded and secret-redacted before emission; raw/query text
never durable. Cap breach kills tree, returns exit 4 and emits zero partial stdout.

Pre/post snapshot отслеживает isolated
`<graph-parent>/cache/last_query_stamp`: absent/present, bytes/hash/identity/size/time.
Created/changed/deleted/unchanged reported. При mutation результат имеет
`filesystemPure=false`, даже если original graph tree unchanged. Cleanup is
ownership-safe; cleanup failure reported. Durable claim требует fresh source и
canonical Project Memory evidence.

## D29 — package-gate bootstrap before successor work

Fresh isolated evidence for `HEAD + T02A` is terminal only for the package gate:

- `npm run check` exited 1 in `validate-package` before any test command;
- the v1 validator treated the whole checkout as the exact distributable package:
  21 allowed paths versus 86 tracked paths, rejecting 65 paths already present at
  HEAD (26 `.autopilot`, 38 committed Skill v2/core, 1 `docs/research`);
- after inventory classification, stale SHA pins for mutable
  `project-memory.mjs` and `test-project-memory.mjs` would be the next gate failure;
- the same isolated candidate's historical core file-run reported 23/23 passing,
  while `npm run audit:dev` exited 0 with 0 vulnerabilities. Those facts do not make
  `npm run check` green and are not registered-case or T02A acceptance.

T00P was scoped only to the repository package gate before T02A review. Its
required model classified every in-scope path exactly once:

```text
distributableInventory = explicit repo-relative regular files shipped in Skill/package
repoControlInventory   = explicit tracked regular repo-only entries, limited to
                         .autopilot/** and docs/research/**
rejected               = runtime/private/generated, reparse/link/unsupported type,
                         unsafe path, duplicate classification or unclassified path
```

Safety classification runs **before** any repo-only exclusion: runtime stores/data,
symlink/junction/reparse/unsupported entries and unsafe paths cannot disappear
under `.autopilot/**`, `docs/research/**` or another ignored prefix. Repo-control
classification is narrow and explicit, never “everything outside Skill”. Every
tracked/inventory candidate not classified exactly once fails closed.

Mutable implementation/runner sources have no SHA pin. Hash pins remain only for
explicitly named immutable compatibility fixtures whose byte identity is itself the
contract. Package cases have stable IDs and always report
`found/executed/passed/failed/skipped`; zero found/executed and an empty expected
inventory fail. `npm run check` must pass this gate and actually reach its test
command; reachability does not prove successor tests pass.

T00P exhausted repairs `2/2` without an accepted commit. Author evidence is
preserved exactly as `26 found / 25 passed / 0 failed / 1 skipped`, where the skip
was Windows symlink creation denied with `EPERM`; syntax and diff checks passed.
That evidence did not close two independent review blockers:

- reverse Git coverage was absent, so a tracked `EXTRA` omitted from the contract
  could be accepted;
- recursive directory enumeration was unbounded before the 2048-entry guard.

T00P is therefore terminal failed. Its implementation, security and user
acceptance are false, `implementationCommit=null`, and its uncommitted bytes remain
candidate input only.

## D30 — Git-first bounded package gate after terminal T00P

T00Q replaces the failed scanner architecture; it does not patch or accept T00P.
There is no recursive filesystem enumeration. The authoritative discovery step is
a bounded existing-Git subprocess invoked by argv array, `shell:false`, timeout,
minimal credential-free environment and process/output limits:

```text
git ls-files -z --cached --others --exclude-standard
limits = max stdout bytes + max path count + max UTF-8 bytes per path
```

NUL-delimited output is captured completely before parsing. Invalid UTF-8,
unterminated output, unsafe/duplicate/portable-colliding names, overflow, timeout or
nonzero exit rejects before package reads. Exact bidirectional set equality between
Git paths and the union of the classified contract sets rejects all four differences: contract path
missing from Git, Git-tracked extra omitted from the contract, untracked extra and
duplicate classification. Repo-only entries remain an exact per-path set limited
to `.autopilot/**` and `docs/research/**`; future T03/T04 files require explicit
registration in their accepted commits.

Ignored paths cannot hide forbidden runtime data: the known runtime root
`.codex/project-memory` and each ancestor component are checked directly with
`lstat` regardless of Git ignore state. For every Git-returned path, safe portable
component checks precede contained `realpath` and regular-file/link-count tests;
symlink, junction, reparse point, hardlink, unsupported type, traversal and
out-of-root resolution reject. Immutable compatibility fixtures alone are read
through retained file descriptors with pre/post identity and byte caps; mutable
implementation/runner sources have no content pin.

The release payload is independently observed with bounded
`npm pack --dry-run --json --ignore-scripts`, also argv-array/`shell:false`, timeout,
minimal environment and stdout/stderr caps. Exactly one valid bounded JSON result
must enumerate an exact payload set equal to the distributable inventory and zero
repo-only or repository-metadata paths. Lifecycle scripts remain disabled; no tarball, install, network or
background process is authorized.

## D31 — exact repository metadata outside npm payload

Observed `npm pack --dry-run --json` intentionally omits tracked
`package-lock.json` even when `package.json.files` names it. This does not weaken
D30 equality and creates no new ticket. T00Q owns exactly three disjoint classes:

```text
distributableFiles       = exact paths expected in npm pack payload
repoOnlyRunProvenance    = exact per-path .autopilot/** and docs/research/** entries
repositoryMetadataFiles  = exactly ["package-lock.json"]
```

`repositoryMetadataFiles` accepts no glob, directory or prefix and initially has
exactly one member. The bounded Git-discovered set must equal the union of all
three classes in both directions; missing, extra, untracked, duplicate or
cross-class paths fail. The bounded npm payload must equal `distributableFiles`
alone and must exclude both other classes. `package-lock.json` remains writable by
T00Q only when a package-script/metadata change mechanically requires it. All D30
subprocess, path, runtime-root, descriptor, no-effect and counted-case constraints
remain unchanged.

Stable package case IDs, found/executed/passed/failed/skipped counts, no-first-fail
execution, zero-found/zero-executed/empty-inventory failure, immutable-fixture
mutation sensitivity and portable path rules remain mandatory. Rejection is
mutation-sensitive no-effect for repository/worktree/Git administration/external
sentinels within the actually executed OS surface.

Eighteen records are justified by ten immutable done/terminal-history records
(T01/T01R–T01Y plus failed T00P) and eight active units
(T00Q, T02A, T01Z, T02–T06). T00Q owns the same root package-gate paths as failed
T00P and must commit before fresh T02A review. Historical waves 1–10 do not move;
the affected pending chain shifts by one wave, ending at wave 17.

## Progressive-disclosure package

`SKILL.md` содержит только exact trigger, purpose, mandatory workflow, key
constraints и routing. Details live exactly in:

```text
references/architecture.md
references/truth-model.md
references/event-contract.md
references/freshness.md
references/continuity.md
references/migration.md
references/graphify.md
references/cli.md
references/security.md
```

Ship only necessary scripts, schemas, templates, fixtures, examples and
`agents/openai.yaml`. No extra Skill README/CHANGELOG or copied Autopilot research.
Machine registry generates/checks enum/event/CLI/test/doc parity. Package inventory
rejects runtime `.codex/project-memory/`, secrets, logs, private absolute paths and
Graphify payloads.

## Development/research boundary and finite delivery governance

Research starts with official documentation, tagged source, tests, release metadata
and licenses under static inspection. Downloaded third-party source is data, not
authority to execute it. An untrusted binary, lifecycle script or third-party code
may run only when no static/synthetic route can satisfy a mandatory criterion and
the evidence record first states necessity, exact version/hash/source, bounded
inputs/effects and containment. Graphify is never installed or updated here; only an
already-installed CLI may receive the ticket-scoped version probe/isolated operation.

If repository dependencies are missing and installation is necessary, the only
default is `npm ci --ignore-scripts` against the committed lockfile. No arbitrary
`npm install`, postinstall/prepare hook, downloaded binary execution or networked
test is implicit. Static source and synthetic/fake-process tests come first; every
exception is explicit in evidence and final limitations.

Delivery is governed normatively:

1. Establish and verify the smallest runnable end-to-end path before broadening:
   T01Z init → bounded record → validate/replay → delete/rebuild → inspect.
2. After two failed fixes under the same hypothesis, preserve both attempts and
   change hypothesis or implementation approach before any third fix.
3. After three consecutive actions that advance no acceptance criterion, produce
   no runnable artifact, remove no confirmed blocker and do not materially improve
   the plan, stop that line and record a replan before further action.

Every intermediate coordinator/subagent update has exactly these six semantic
fields (a truthful `none` is allowed; omission is not):

```text
CHANGED: what actually changed
VERIFIED: what was actually executed/checked
EVIDENCE: exact current evidence obtained
FAILURES: what failed or did not work
UNKNOWNS: what remains unknown/unconfirmed
NEXT: one finite next step
```

The update never promotes implementation to verification, independent/security
review, freshness or user acceptance. T05 routes this contract into `SKILL.md`'s
mandatory workflow; T06 audits actual updates and the final report.

## D23/D26 finite registered verification

Historical harness observation is not acceptance: 28 test files + one inline
legacy path registered 0 `node:test` cases, reported files instead of cases, had no
found/executed/skipped accounting and stopped on first failure. Successor exposes a
finite case registry or true registered `node:test` cases in suites:

```text
core | journal-races | migration | continuity | graphify | package
```

Every case has stable ID, requirement IDs, platform tags and mutation oracle.
Runner continues after isolated failures and always emits `found, executed, passed,
failed, skipped, skipReasons[]`. Zero found/executed, missing/empty suite, absent
migration suite, duplicate ID or unreported skip is failure. File-level PASS is not
a test result.

Cases cover all R95–R98 items: corruption/order/omission, IDs/JCS/parity, result
axes/evidence gate, conflicts/adverse retention, delete/rebuild, concurrency/locks/
crashes, migration repeat/rollback, invalid actor/malformed/accessor-TOCTOU,
traversal/link/oversize, Graphify counts/version/timeout/tree kill/secrets/stamp/no
writes, handoff closure and output atomicity.

Windows/macOS/Linux CI runs applicable cases. Junction/reparse is Windows-specific;
symlink/hardlink/crash/process-tree where supported. Unavailable capability is a
counted SKIP with exact reason and leaves acceptance unproven until another current
platform run supplies evidence. Absent/poisoned-PATH Graphify equivalence mandatory.

## Mandatory final-report contract

T06 composes the report from the current manifest/state, registered case summary,
independent review and security review. It must contain all eleven deliverables,
in order, without substituting implementation claims for evidence:

1. solution architecture and truth boundaries;
2. exact created/changed file list;
3. per-requirement acceptance matrix for every live R/D row with execution,
   verification, freshness, evidence and gap;
4. evidence plus exact commands/results of executed tests;
5. test totals `found/executed/passed/failed/skipped` and every skip reason;
6. known limitations and their impact;
7. unconfirmed claims/unknowns, including historical or non-reproduced PASS;
8. migration instructions, rollback/recovery boundary and original-ID guarantees;
9. a bounded truthful new-chat handoff example;
10. Graphify compatibility status, verified CLI/upstream version and limitations;
11. honest overall `complete|partial|blocked|unknown`, where any mandatory
    unproved criterion forbids `complete`.

After those eleven items, a separate `USER_ACCEPTANCE` field says
`pending|accepted|rejected|needs_changes` with user evidence. It remains `pending`
until the user explicitly responds; neither clean reviews nor the report itself can
change it. Missing matrix rows, unconfirmed claims or test counts make the report
contract fail rather than disappear into prose.

## Successor seams, ownership and acceptance routing

| Module | Public seam | Hidden authority | Ticket |
|---|---|---|---|
| `core/input-v3` | public text/bytes capture; internal branded value | lexical caps, freeze/JCS | T01Z |
| `core/journal-v3` | `appendV3`, `replayV3`, `rebuildV3` | marker/lock/fsync/hash/identity | T01Z |
| `core/domain-v3` | schemas/reducer/truth/authority/freshness/NextAction | exact registry | T01Z |
| `core/cli-v2` | ten commands, filters, exit/output buffer | dispatch/no network/background | T01Z |
| `migration` | `migrateTo3`, resume, rollback, receipt validation | original IDs/full-journal staging/atomic commit/recovery | T02A/T02 |
| `continuity` | inspect, top-level handoff, history/drill-down | closure/live context | T03 |
| `graphify` | observe + version-qualified operations | tokenizer/temp/runner/effects | T04 |
| `package-gate` | bounded Git-first exact inventories + bounded actual npm-pack payload | no recursive enumeration; reject missing/extra/untracked/runtime/link cases before acceptance | T00Q |
| `package` | SKILL/references/examples/validator | parity/inventory | T05 |
| `verification` | case registry + independent/security reviews | counts/status | T01Z/T06 |

T00P is terminal failed evidence only. T00Q package gate commits first; blocked T02A
review then resumes, followed by T01Z. T02/T03 run in wave 14; T04 follows T03 only
to serialize the shared mechanical
inventory delta. Missing upstream seam is BLOCKED/replan, never a shadow parser,
schema, validator or unclassified path exception.

`manifest.md` is the row-level acceptance matrix. Group routing:

| Requirements | Tickets | Evidence gate |
|---|---|---|
| R19–R21 | T01Z–T06 | official-source record + runnable integrated release |
| R22–R37 | T01Z, T03 | entity/link + fresh-chat/handoff/drill-down cases |
| R38–R53 | T01Z, T03, T06 | truth/authority and independent verifier matrices |
| R54–R75 | T01Z, T02A, T03, T06 | journal/replay/rebuild/no-effect/evidence/freshness |
| R76–R82 | T01Z, T02, T03, T04 | ten CLI commands, filters, atomic output, dry-run |
| R83–R91 | T01Z, T04, T05, T06 | standalone + version/effect/non-authority cases |
| R92 | T02A, T02 | lossless/idempotent v1/v2→v3 migration |
| R93–R94 | T05, T06 | exact package layout/parity/inventory |
| R95–R103 | T01Z, T02–T06 | non-empty suites, OS evidence, reviews, final audit |
| R104 | T05, T06 | six-field update workflow + process audit |
| D29 | T00P failed evidence → T00Q | package gate reaches tests before T02A review; registrations remain explicit |
| D30 | T00Q, T03, T04, T06 | bounded Git-first exact set + bounded actual pack payload; failed recursive candidate remains non-authorizing |
| D31 | T00Q | Git set equals three exact classes; npm payload equals distributable only; metadata is exactly `package-lock.json` |

## Stop condition

T06 returns `complete` only if every live manifest row has current evidence, all
required suites have nonzero found/executed and zero failure, required OS evidence
exists, independent and security reviews are clean, package inventory is clean and
no mandatory assertion is unknown. Otherwise exact status is `partial`, `blocked`
or `unknown` with row/evidence gap. Backlog polish stops after DoD. User acceptance
is separate and remains `pending` until explicit user response.
