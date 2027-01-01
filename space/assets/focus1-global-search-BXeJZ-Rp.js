import{C as e,D as t,E,S,_ as i,i as d,l,m,o,p,s,u,v,w}from"./focus1-index-CRKnWjmA.js";import{a,c}from"./focus1-knowledge-data-NkoVdjfP.js";import{a as g,o as _}from"./focus1-prompt-data-DP-RyAwv.js";var f={name:`globe`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20`,key:`13o1zl`}],[`path`,{d:`M2 12h20`,key:`9i4pu4`}]]};f.node;var y=E(f),b=t(),x={daily:[`Личное`,`Personal`],knowledge:[`Знания`,`Knowledge`],work:[`Работа`,`Work`],projects:[`Проекты`,`Projects`]},r=(e,t,E,S,i,d)=>({id:e,category:t,guide:E,prompt:S,ru:i,en:d}),C=[r(`daily-note`,`daily`,`notes-template-workflow`,`week-plan`,{title:`Ежедневная заметка`,description:`Начни день с результата, а закончи короткой проверкой.`,sections:[`## Три главных результата
- [ ] 
- [ ] 
- [ ] `,`## Расписание и обязательства
- `,`## Входящие мысли
- `,`## Итоги дня
- Что сделано:
- Что мешало:
- Один шаг на завтра:`],example:`Главный результат: закончить план презентации. Остальное — после него.`},{title:`Daily note`,description:`Start with an outcome and finish with a short review.`,sections:[`## Three key outcomes
- [ ] 
- [ ] 
- [ ] `,`## Schedule and commitments
- `,`## Inbox
- `,`## Daily review
- Done:
- Blocker:
- One step for tomorrow:`],example:`Main outcome: finish the presentation outline. Everything else comes after it.`}),r(`quick-capture`,`daily`,`capture-to-action`,`para-triage`,{title:`Быстрая входящая заметка`,description:`Зафиксируй мысль за минуту и обработай её позже.`,sections:[`## Что пришло в голову
- `,`## Контекст / источник
- `,`## Это задача, идея или справка?
- `,`## Следующий шаг при обработке
- [ ] Определить место
- [ ] Связать или уточнить`],example:`Идея: сравнить две версии текста на кнопке. Обработать в пятницу.`},{title:`Quick capture`,description:`Capture a thought in a minute and process it later.`,sections:[`## Thought
- `,`## Context / source
- `,`## Task, idea or reference?
- `,`## Next action when processing
- [ ] Find a home
- [ ] Link or clarify`],example:`Idea: compare two button labels. Process on Friday.`}),r(`permanent-note`,`knowledge`,`second-brain-actionable-insights`,`reusable-note`,{title:`Постоянная заметка`,description:`Одна мысль своими словами, с источником и связями.`,sections:[`## Суть своими словами
`,`## Почему это важно
`,`## Пример применения
`,`## Связи
- [[Название связанной заметки]]`,`## Источник и уверенность
- Источник:
- Что ещё проверить:`],example:`Мысль: короткое название облегчает поиск. Источник: личное наблюдение; проверить на пяти заметках.`},{title:`Permanent note`,description:`One idea in your own words, with evidence and connections.`,sections:[`## Idea in my own words
`,`## Why it matters
`,`## Example application
`,`## Connections
- [[Related note]]`,`## Source and confidence
- Source:
- What to verify:`],example:`Idea: shorter titles make retrieval easier. Source: personal observation; test on five notes.`}),r(`reading-note`,`knowledge`,`second-brain-actionable-insights`,`reusable-note`,{title:`Заметка о книге`,description:`Не переписывай всю книгу: сохраняй идеи, вопросы и применения.`,sections:[`## Библиография
- Автор:
- Название:
- Ссылка / страницы:`,`## Главная идея
`,`## Три полезные мысли
- 
- 
- `,`## Что применю
- [ ] `,`## Вопросы и связанные заметки
- `],example:`Идея: ограничивать число активных задач. Применение: выбрать три результата на неделю.`},{title:`Reading note`,description:`Keep useful ideas, questions and applications instead of copying a book.`,sections:[`## Reference
- Author:
- Title:
- Link / pages:`,`## Main idea
`,`## Three useful insights
- 
- 
- `,`## What I will apply
- [ ] `,`## Questions and related notes
- `],example:`Idea: limit active tasks. Application: choose three outcomes for the week.`}),r(`lecture-note`,`knowledge`,`obsidian-first-vault`,`active-recall`,{title:`Учебный конспект`,description:`Приём вопросов, объяснение и самопроверка в одной заметке.`,sections:[`## Тема и цель
`,`## Ключевые понятия
- `,`## Пример своими словами
`,`## Вопросы для самопроверки
- 
- `,`## Короткое резюме после занятия
`,`## Что повторить
- [ ] `],example:`Тема: Git. Вопрос: чем коммит отличается от сохранения файла?`},{title:`Study / lecture note`,description:`Questions, explanations and retrieval practice in one place.`,sections:[`## Topic and goal
`,`## Key concepts
- `,`## My own example
`,`## Recall questions
- 
- `,`## Summary after the lesson
`,`## Review next
- [ ] `],example:`Topic: Git. Question: how is a commit different from saving a file?`}),r(`research-source`,`knowledge`,`ai-fact-check`,`fact-check`,{title:`Карточка источника`,description:`Проверяй утверждения и храни первоисточники, а не случайные цитаты.`,sections:[`## Источник
- URL:
- Автор / организация:
- Дата публикации:
- Дата проверки: {{date}}`,`## Проверяемое утверждение
`,`## Что источник действительно подтверждает
`,`## Ограничения / неопределённость
`,`## Независимое подтверждение
- `,`## Где использовать
- [[Связанная заметка]]`],example:`Утверждение: сервис поддерживает экспорт Markdown. Проверить документацию и текущую версию.`},{title:`Research source card`,description:`Verify claims and retain primary sources, not loose quotations.`,sections:[`## Source
- URL:
- Author / organization:
- Published:
- Checked: {{date}}`,`## Claim to verify
`,`## What the source actually supports
`,`## Limits / uncertainty
`,`## Independent corroboration
- `,`## Apply to
- [[Related note]]`],example:`Claim: the service supports Markdown export. Check official documentation and current version.`}),r(`meeting-note`,`work`,`decision-and-meeting-notes`,`meeting-actions`,{title:`Заметка встречи`,description:`Сохраняй решения, ответственных и сроки вместо стенограммы.`,sections:[`## Цель встречи
- Участники:
- Контекст:`,`## Решения
- `,`## Действия
- [ ] Задача — ответственный — срок`,`## Открытые вопросы
- `,`## Следующая контрольная точка
- `],example:`Решение: первым выпустить базовую версию. Действие: проверить список задач — владелец — пятница.`},{title:`Meeting note`,description:`Capture decisions, owners and deadlines rather than a transcript.`,sections:[`## Meeting goal
- Participants:
- Context:`,`## Decisions
- `,`## Actions
- [ ] Task — owner — due date`,`## Open questions
- `,`## Next checkpoint
- `],example:`Decision: ship the basic version first. Action: review the task list — owner — Friday.`}),r(`decision-log`,`work`,`decision-and-meeting-notes`,`comparison-matrix`,{title:`Журнал решений`,description:`Запоминай не только что выбрал, но и почему.`,sections:[`## Решение
`,`## Контекст и ограничения
`,`## Альтернативы
- Вариант A:
- Вариант B:`,`## Причина выбора
`,`## Риски и условия пересмотра
`,`## Дата проверки / результат
- `],example:`Выбор: один каталог вместо двух магазинов. Пересмотреть, если различия рынков мешают оплате.`},{title:`Decision log`,description:`Remember not only what you chose but why.`,sections:[`## Decision
`,`## Context and constraints
`,`## Alternatives
- Option A:
- Option B:`,`## Why this option
`,`## Risks and revisit conditions
`,`## Review date / outcome
- `],example:`Choice: one catalog instead of two shops. Revisit if payment differences cause friction.`}),r(`project-brief`,`projects`,`para-basics`,`project-next-action`,{title:`Паспорт проекта`,description:`Один файл с результатом, ограничениями, этапами и действиями.`,sections:[`## Итоговый результат
`,`## Критерии готовности
- [ ] `,`## Ограничения
- Срок:
- Бюджет:
- Что не входит:`,`## Этапы
- [ ] `,`## Ближайшее действие
- [ ] `,`## Связанные материалы
- [[Название заметки]]`],example:`Проект: запустить библиотеку. Готовность: десять проверенных заметок на двух языках.`},{title:`Project brief`,description:`One file with the outcome, constraints, milestones and actions.`,sections:[`## Final outcome
`,`## Definition of done
- [ ] `,`## Constraints
- Deadline:
- Budget:
- Out of scope:`,`## Milestones
- [ ] `,`## Next action
- [ ] `,`## Related material
- [[Related note]]`],example:`Project: launch a note library. Done: ten verified notes in two languages.`}),r(`weekly-review`,`daily`,`weekly-routine-without-overengineering`,`week-plan`,{title:`Обзор недели`,description:`Закрой открытые хвосты, оцени прогресс и выбери следующий фокус.`,sections:[`## Что получилось
- `,`## Что не сработало и почему
- `,`## Входящие и активные проекты
- [ ] Разобрать Inbox
- [ ] Проверить сроки`,`## Три результата следующей недели
- [ ] 
- [ ] 
- [ ] `,`## Что не делаю
- `],example:`Хвост: два незавершённых гайда. Выбрать один и закончить, другой перенести.`},{title:`Weekly review`,description:`Close open loops, review progress and choose next week’s focus.`,sections:[`## What worked
- `,`## What did not and why
- `,`## Inbox and active projects
- [ ] Process inbox
- [ ] Check deadlines`,`## Three outcomes for next week
- [ ] 
- [ ] 
- [ ] `,`## Not doing
- `],example:`Open loops: two unfinished guides. Finish one and defer the other.`}),r(`troubleshooting`,`work`,`capture-to-action`,`process-checklist`,{title:`Разбор проблемы`,description:`Зафиксируй воспроизведение, гипотезы и проверенное решение.`,sections:[`## Симптом и ожидаемое поведение
`,`## Как воспроизвести
1. 
2. `,`## Условия и версия
- `,`## Гипотезы / эксперименты
- [ ] Гипотеза — проверка — результат`,`## Причина и исправление
`,`## Регрессионная проверка
- [ ] `],example:`Симптом: кнопка не прокручивает страницу. Проверить обработчик истории и повторить после исправления.`},{title:`Troubleshooting note`,description:`Record reproduction, hypotheses and a verified fix.`,sections:[`## Symptom and expected behavior
`,`## Steps to reproduce
1. 
2. `,`## Environment and version
- `,`## Hypotheses / experiments
- [ ] Hypothesis — test — outcome`,`## Root cause and fix
`,`## Regression check
- [ ] `],example:`Symptom: button fails to scroll. Check history handling and reproduce after fixing.`}),r(`map-of-content`,`knowledge`,`second-brain-actionable-insights`,`reusable-note`,{title:`Карта знаний (MOC)`,description:`Собери вход в тему без дублирования её содержимого.`,sections:[`## Для чего эта карта
`,`## Ключевые понятия
- [[Понятие 1]]
- [[Понятие 2]]`,`## Практические сценарии
- [[Применение]]`,`## Открытые вопросы
- `,`## Следующее изучение
- [ ] `],example:`Тема: продуктивность. Связи: [[PARA]], [[Обзор недели]], [[Фокус-блоки]].`},{title:`Map of content (MOC)`,description:`Create an entry point to a subject without duplicating its notes.`,sections:[`## Purpose of this map
`,`## Key concepts
- [[Concept 1]]
- [[Concept 2]]`,`## Practical applications
- [[Application]]`,`## Open questions
- `,`## Explore next
- [ ] `],example:`Topic: productivity. Links: [[PARA]], [[Weekly review]], [[Focus blocks]].`})],h=e=>e.toLowerCase().replace(/ё/g,`е`).normalize(`NFKC`).replace(/[^\p{L}\p{N}\s-]/gu,` `).trim(),T={daily:`ежедневник заметка daily notes today планер`,"action-vault":`пара PARA файлы порядок организация archive проекты areas`,"focus-blocks":`помодоро Pomodoro таймер интервалы focus timer концентрация отдых`,"second-brain":`второй мозг second brain знания идеи связи knowledge`,focus:`notion notion планирование задачи канбан productivity`,prompt:`AI ИИ промпт промпты ChatGPT запросы prompts`,ai:`AI ИИ нейросети guide toolkit фактчекинг`};function n(e,t,E=`all`,S=[]){let i=h(t).split(/\s+/).filter(Boolean),d=[...function(e){return[...o.map(t=>({id:t.id,kind:`product`,title:t[e].name,subtitle:t[e].desc,category:s[e][t.category],terms:[t.id,t.ru.desc,t.en.desc,T[t.id],...t[e].parts].join(` `)})),...a.map(t=>({id:t.id,kind:`guide`,title:t[e].title,subtitle:t[e].description,category:c[e][t.topic],terms:[t.id,t.ru.title,t.en.title,t.ru.description,t.en.description,t[e].sections.map(e=>e.title).join(` `)].join(` `)})),..._.map(t=>({id:t.id,kind:`prompt`,title:t[e].title,subtitle:t[e].description,category:g[e][t.category],terms:[t.id,t.ru.title,t.en.title,t.ru.description,t.en.description].join(` `)})),...C.map(t=>({id:t.id,kind:`note`,title:t[e].title,subtitle:t[e].description,category:x[t.category][e===`ru`?0:1],terms:[t.id,t.ru.title,t.en.title,t.ru.description,t.en.description,`Obsidian Markdown заметка шаблон template`].join(` `)}))]}(e),...S].filter(e=>E===`all`||e.kind===E).map(e=>{let t=h(e.title),E=h(e.subtitle),S=h(e.terms+` `+e.category),d=0;for(let l of i){let i=t.includes(l)?8:E.includes(l)?4:S.includes(l)?2:0;if(!i)return{...e,score:-1};d+=i}return{...e,score:d}}).filter(e=>e.score>=0).sort((e,t)=>t.score-e.score);return i.length||E!==`all`?d:d.filter(e=>e.kind===`product`).slice(0,7)}var D=d(),O={ru:{placeholder:`Продукт, заметка, гайд или промпт…`,all:`Все`,product:`Продукты`,guide:`Гайды`,prompt:`Промпты`,note:`Заметки`,tool:`ИИ`,heading:`Найди нужное.`,intro:`Ищи по названиям и задачам, на русском и английском.`,results:`результатов`,empty:`Ничего не найдено. Попробуй другое слово.`,clear:`Очистить`,popular:`Быстрый доступ`,finder:`Подобрать систему`,compare:`Сравнить продукты`,saved:`Сохранённое`},en:{placeholder:`Product, note, guide or prompt…`,all:`All`,product:`Products`,guide:`Guides`,prompt:`Prompts`,note:`Notes`,tool:`AI tools`,heading:`Find what you need.`,intro:`Search by name or task, in Russian or English.`,results:`results`,empty:`Nothing found. Try a different word.`,clear:`Clear`,popular:`Quick access`,finder:`Find my system`,compare:`Compare products`,saved:`Saved products`}},k={product:S,guide:w,prompt:u,note:i,tool:y};function A({lang:t,onSelect:E,onDiscover:S}){let i=O[t],[d,o]=b.useState(``),[s,u]=b.useState(`all`),[w,a]=b.useState(12),c=b.useRef(null),[g,_]=b.useState([]),[f,y]=b.useState(!1);b.useEffect(()=>{let e=new AbortController;return _([]),y(!1),fetch(`/content/tools-search-`+t+`.json`,{signal:e.signal,cache:`no-store`}).then(e=>{if(!e.ok)throw Error(`tool search unavailable`);return e.json()}).then(e=>{Array.isArray(e.tools)&&_(e.tools.filter(e=>e.kind===`tool`&&/^[a-z0-9][a-z0-9-]{0,47}$/.test(e.id)&&typeof e.title==`string`&&typeof e.subtitle==`string`&&typeof e.terms==`string`&&typeof e.category==`string`))}).catch(()=>{e.signal.aborted||y(!0)}),()=>e.abort()},[t]);let x=b.useMemo(()=>n(t,d,s,g),[t,d,s,g]);return b.useEffect(()=>{c.current?.focus()},[]),b.useEffect(()=>a(12),[d,s]),D.jsxs(`section`,{className:`global-search`,"aria-label":i.heading,children:[D.jsxs(`div`,{className:`global-search-head`,children:[D.jsx(`span`,{children:`GIN TOKS / SEARCH`}),D.jsxs(`h2`,{children:[i.heading,D.jsx(`b`,{children:`_`})]}),D.jsx(`p`,{children:i.intro}),D.jsxs(`label`,{className:`global-search-input`,children:[D.jsx(p,{size:20}),D.jsx(`input`,{ref:c,type:`search`,value:d,onChange:e=>o(e.currentTarget.value),placeholder:i.placeholder,"aria-label":i.placeholder,onKeyDown:e=>{e.key===`Enter`&&x[0]&&(e.preventDefault(),E(x[0]))}}),d&&D.jsx(`button`,{type:`button`,"aria-label":i.clear,onClick:()=>{o(``),c.current?.focus()},children:D.jsx(l,{size:18})})]})]}),D.jsx(`div`,{className:`global-search-filters`,role:`group`,"aria-label":i.all,children:[`all`,`product`,`guide`,`prompt`,`note`,`tool`].map(e=>D.jsx(`button`,{type:`button`,"aria-pressed":s===e,onClick:()=>u(e),children:i[e]},e))}),!d&&s===`all`&&D.jsxs(`div`,{className:`global-quick`,children:[D.jsx(`strong`,{children:i.popular}),D.jsxs(`div`,{children:[D.jsxs(`button`,{type:`button`,"data-discovery":`finder`,onClick:()=>S(`finder`),children:[D.jsx(v,{size:17}),i.finder]}),D.jsxs(`button`,{type:`button`,"data-discovery":`compare`,onClick:()=>S(`compare`),children:[D.jsx(m,{size:17}),i.compare]}),D.jsxs(`button`,{type:`button`,"data-discovery":`saved`,onClick:()=>S(`saved`),children:[D.jsx(e,{size:17}),i.saved]})]})]}),D.jsxs(`p`,{className:`global-search-count`,"aria-live":`polite`,children:[x.length,` `,i.results]}),D.jsxs(`div`,{className:`global-search-results`,children:[x.slice(0,w).map(e=>{let t=k[e.kind];return D.jsxs(`button`,{type:`button`,"data-kind":e.kind,"data-result-id":e.id,className:`global-search-hit`,onClick:()=>E(e),children:[D.jsx(`span`,{className:`global-search-icon`,children:D.jsx(t,{size:20})}),D.jsxs(`span`,{className:`global-search-text`,children:[D.jsxs(`small`,{children:[i[e.kind],` / `,e.category]}),D.jsx(`strong`,{children:e.title}),D.jsx(`span`,{children:e.subtitle})]})]},e.kind+`-`+e.id)}),!x.length&&D.jsx(`p`,{className:`global-search-empty`,children:s===`tool`&&f?t===`ru`?`Не удалось загрузить список. Открой каталог ИИ.`:`Could not load tools. Open the directory.`:i.empty}),s===`tool`&&D.jsx(`a`,{className:`global-more`,href:`/space/`+t+`/tools/`,children:t===`ru`?`Каталог ИИ`:`AI directory`}),w<x.length&&D.jsx(`button`,{className:`global-more`,type:`button`,onClick:()=>a(e=>e+12),children:t===`ru`?`Показать ещё`:`Show more`})]})]})}export{A as default};