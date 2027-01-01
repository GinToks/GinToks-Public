(()=>{
'use strict';
const RU=document.documentElement.lang==='ru',L=RU?'ru':'en',T=(a,b)=>RU?a:b,KEY='gintoks-studio-workbench-v1';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s)),app=$('#app');if(!app)return;
const statusLabels={planned:T('Запланировано','Planned'),doing:T('В работе','In progress'),review:T('Проверка','Review'),done:T('Готово','Done')},projectLabels={active:T('Активный','Active'),paused:T('На паузе','Paused'),done:T('Готов','Completed')},presets={blank:T('Пустой проект','Blank project'),creator:'Creator',freelancer:'Freelancer',student:'Student'},views=['projects','detail','focus'];
const fresh=()=>({version:1,view:'projects',selected:null,projects:[],tasks:[],inbox:[],plans:[],sessions:[],timer:null});
const now=()=>Date.now(),id=()=>globalThis.crypto?.randomUUID?.()||('local-'+now().toString(36)+'-'+Math.random().toString(36).slice(2,12));
const localDate=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>localDate(new Date());
const dayObject=s=>new Date(s+'T12:00:00'),weekMonday=(date=new Date())=>{const d=new Date(date);d.setDate(d.getDate()-(d.getDay()+6)%7);return localDate(d)},addDays=(s,n)=>{const d=dayObject(s);d.setDate(d.getDate()+n);return localDate(d)};
let state=fresh(),available=true,damaged=false,week=weekMonday(),search='',boardFilter='all',timerLoop=null;
const el=(tag,attrs,...children)=>{
 const x=document.createElement(tag);if(attrs)for(const[k,v]of Object.entries(attrs)){if(v===null||v===undefined||v===false)continue;if(k==='class')x.className=v;else if(k==='text')x.textContent=String(v);else if(k==='checked'||k==='disabled'||k==='required'||k==='selected')x[k]=!!v;else if(k==='value')x.value=v;else if(k.startsWith('on')&&typeof v==='function')x.addEventListener(k.slice(2),v);else x.setAttribute(k,String(v))}
 for(const c of children.flat(Infinity))if(c!==null&&c!==undefined&&c!==false)x.append(c instanceof Node?c:document.createTextNode(String(c)));return x
};
const button=(text,cls,fn,attrs={})=>el('button',{type:'button',class:'button '+cls,onclick:fn,...attrs},text);
const input=(name,value='',attrs={})=>el('input',{name,value,...attrs});
const label=(name,control,wide=false)=>el('label',{class:'label'+(wide?' wide':'')},el('span',null,name),control);
const option=(value,text,selected=false)=>el('option',{value,selected},text);
function select(name,options,value,attrs={}){return el('select',{name,...attrs},options.map(([k,v])=>option(k,v,k===value)))}
const form=(children,fn,cls='form-grid')=>el('form',{class:cls,onsubmit:e=>{e.preventDefault();try{fn(new FormData(e.currentTarget),e.currentTarget)}catch(err){message(err.message||T('Проверь данные','Check your data'),true)}}},children);
const submit=(text,attrs={})=>el('button',{class:'button primary',type:'submit',...attrs},text);
const heading=(title,desc='',right=null)=>el('div',{class:'section-head'},el('div',null,el('h2',null,title),desc&&el('p',null,desc)),right);
const panel=(...nodes)=>el('section',{class:'panel'},nodes);
const empty=text=>el('p',{class:'empty'},text);
const actions=(...nodes)=>el('div',{class:'actions'},nodes);
const badge=(text,cls='')=>el('span',{class:'badge '+cls},text);
const displayDate=s=>{if(!s)return T('Без срока','No due date');try{return dayObject(s).toLocaleDateString(L,{month:'short',day:'numeric',year:'numeric'})}catch{return s}};
function message(s,bad=false){const n=$('#live');n.textContent=s;n.dataset.error=String(bad)}
function warn(s){const n=$('#storage-warning');n.hidden=false;n.textContent=s}
function string(v,max,min=0){if(typeof v!=='string'||v.length>max||v.length<min)throw Error(T('Некорректный текст','Invalid text'));return v}
function text(v,max,min=1){return string(v,max).trim().length>=min?string(v,max).trim():(()=>{throw Error(T('Заполни обязательное поле','Fill in the required field'))})()}
const identifier=v=>{if(typeof v!=='string'||!/^[a-zA-Z0-9-]{8,80}$/.test(v))throw Error('ID');return v};
const enumValue=(v,list)=>{if(!list.includes(v))throw Error('enum');return v};
function date(v){if(v==='')return '';if(typeof v!=='string'||!/^(19\d\d|20\d\d|2100)-\d{2}-\d{2}$/.test(v)||!Number.isFinite(dayObject(v).getTime())||localDate(dayObject(v))!==v)throw Error(T('Некорректная дата','Invalid date'));return v}
function timestamp(v){if(!Number.isSafeInteger(v)||v<0||v>now()+31536000000)throw Error('timestamp');return v}
function integer(v,min,max){if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('integer');return v}
function boolean(v){if(typeof v!=='boolean')throw Error('boolean');return v}
function object(v){if(!v||typeof v!=='object'||Array.isArray(v))throw Error('object');return v}
function array(v,max,fn){if(!Array.isArray(v)||v.length>max)throw Error('array');const out=v.map(x=>fn(object(x)));if(new Set(out.map(o=>o.id)).size!==out.length)throw Error('duplicate');return out}
function link(v){if(v==='')return '';v=string(v,1000);let u;try{u=new URL(v)}catch{throw Error(T('Введите полную http/https ссылку','Enter a complete http/https URL'))}if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname)throw Error(T('Только http/https ссылки без паролей','Only http/https links without credentials'));return u.href}
const bool=boolean;
function validate(raw){
 if(typeof raw!=='string'||raw.length>2_500_000)throw Error('size');const a=object(JSON.parse(raw));if(a.version!==1)throw Error('version');
 const o=fresh();
 o.projects=array(a.projects,100,x=>({id:identifier(x.id),title:text(x.title,110),status:enumValue(x.status,Object.keys(projectLabels)),deadline:date(x.deadline),template:enumValue(x.template,Object.keys(presets)),notes:string(x.notes,18000),checklist:array(x.checklist,100,c=>({id:identifier(c.id),title:text(c.title,200),done:bool(c.done)})),materials:array(x.materials,100,m=>({id:identifier(m.id),title:text(m.title,140),url:link(m.url)}))}));
 const pids=new Set(o.projects.map(p=>p.id));
 const projectRef=(v,optional=false)=>{if(optional&&v===null)return null;if(!pids.has(identifier(v)))throw Error('project reference');return v};
 o.tasks=array(a.tasks,500,x=>({id:identifier(x.id),projectId:projectRef(x.projectId),title:text(x.title,200),status:enumValue(x.status,Object.keys(statusLabels)),due:date(x.due),description:string(x.description,1000)}));
 o.inbox=array(a.inbox,200,x=>({id:identifier(x.id),title:text(x.title,240)}));
 o.plans=array(a.plans,500,x=>({id:identifier(x.id),projectId:projectRef(x.projectId,true),title:text(x.title,200),date:date(x.date)||(()=>{throw Error('date')})(),done:bool(x.done)}));
 o.sessions=array(a.sessions,1000,x=>({id:identifier(x.id),projectId:projectRef(x.projectId,true),title:string(x.title,110),finishedAt:timestamp(x.finishedAt),elapsedMs:integer(x.elapsedMs,1,7_200_000)}));
 o.timer=a.timer===null?null:(()=>{
  const t=object(a.timer),duration=integer(t.duration,1,120),projectId=projectRef(t.projectId,true);
  return {id:identifier(t.id),duration,projectId,title:string(t.title,110),remaining:integer(t.remaining,0,duration*60000),running:bool(t.running),startedAt:Math.min(now(),timestamp(t.startedAt))}
 })();
 o.selected=a.selected===null?null:projectRef(a.selected);
 o.view=enumValue(a.view,views);return o
}
function load(){
 try{const raw=localStorage.getItem(KEY);if(raw)state=validate(raw)}
 catch{available=false;damaged=true;warn(T('Сохранённые данные повреждены или недоступны. Работай в этой вкладке или восстанови проверенную копию JSON. Старые данные не будут перезаписаны без явного восстановления.','Saved data is damaged or unavailable. Work in this tab or restore a valid JSON backup. Old data will not be overwritten without explicit restore.'))}
}
function persist(){
 if(!available)return;
 try{const raw=JSON.stringify(state);if(new TextEncoder().encode(raw).length>2_500_000)throw Error('size');localStorage.setItem(KEY,raw)}
 catch{available=false;warn(T('Браузер не смог сохранить изменения. Они доступны в этой вкладке; скачай резервную копию JSON.','The browser could not save changes. They remain in this tab; download a JSON backup.'))}
}
function commit(s){persist();render();if(s)message(s)}
function findProject(pid){return state.projects.find(p=>p.id===pid)||null}
function findTask(tid){return state.tasks.find(x=>x.id===tid)||null}
function requireLimit(arr,max){if(arr.length>=max)throw Error(T('Достигнут лимит записей','Record limit reached'))}
const confirmReset=s=>window.confirm(s);
function makeTask(pid,title,status='planned',due='',description=''){requireLimit(state.tasks,500);const task={id:id(),projectId:pid,title:text(title,200),status:enumValue(status,Object.keys(statusLabels)),due:date(due),description:string(description,1000)};state.tasks.push(task);return task}
const templateContent={
 creator:{tasks:[T('Собрать факты и примеры','Collect facts and examples'),T('Создать черновик','Create draft'),T('Проверить и доработать','Review and revise'),T('Подготовить публикацию','Prepare publication')],check:[T('Определить аудиторию и формат','Define audience and format'),T('Проверить источники','Verify sources'),T('Проверить финальный материал','Check final material')],notes:T('# Идея\n\n## Для кого\n\n## Формат и цель\n\n## Следующий шаг','# Idea\n\n## Audience\n\n## Format and goal\n\n## Next step')},
 freelancer:{tasks:[T('Уточнить требования','Clarify requirements'),T('Согласовать объём работ','Agree scope'),T('Подготовить первый результат','Prepare first result'),T('Передать материалы','Deliver materials')],check:[T('Ожидаемый результат определён','Expected outcome defined'),T('Срок согласован','Deadline agreed'),T('Результат проверен','Outcome checked')],notes:T('# Задача\n\n## Результат\n\n## Ограничения\n\n## Вопросы','# Brief\n\n## Outcome\n\n## Constraints\n\n## Questions')},
 student:{tasks:[T('Определить цель обучения','Define learning goal'),T('Собрать материалы','Gather materials'),T('Выполнить практику','Complete practice'),T('Повторить и проверить','Review and verify')],check:[T('Источники проверены','Sources checked'),T('Конспект готов','Notes ready'),T('Проверка знаний пройдена','Knowledge check complete')],notes:T('# Тема\n\n## Цель\n\n## Ключевые идеи\n\n## Что проверить','# Topic\n\n## Goal\n\n## Key ideas\n\n## What to verify')}
};
function createProject(title,template='blank',deadline=''){
 requireLimit(state.projects,100);let p={id:id(),title:text(title,110),status:'active',deadline:date(deadline),template:enumValue(template,Object.keys(presets)),notes:'',checklist:[],materials:[]};
 const t=templateContent[template];if(t){if(state.tasks.length+t.tasks.length>500)throw Error(T('Лимит задач','Task limit'));p.notes=t.notes;p.checklist=t.check.map(title=>({id:id(),title,done:false}));}
 state.projects.push(p);if(t)t.tasks.forEach(title=>makeTask(p.id,title));
 state.selected=p.id;state.view='detail';return p
}
function deleteProject(p){if(!confirmReset(T('Удалить проект, его задачи, материалы и планы? История завершённых фокус-сессий сохранится.','Delete this project, its tasks, materials and plans? Completed focus history remains.')))return;
 if(state.timer?.projectId===p.id){state.timer.projectId=null}
 state.projects=state.projects.filter(x=>x.id!==p.id);state.tasks=state.tasks.filter(x=>x.projectId!==p.id);state.plans=state.plans.filter(x=>x.projectId!==p.id);state.sessions.forEach(x=>{if(x.projectId===p.id)x.projectId=null});
 if(state.selected===p.id)state.selected=state.projects[0]?.id||null;state.view='projects';commit(T('Проект удалён','Project deleted'))
}
function setView(view){if(!views.includes(view))return;state.view=view;persist();render();app.scrollIntoView({block:'start',behavior:'instant'})}
function openProject(pid){state.selected=pid;state.view='detail';persist();render();app.scrollIntoView({block:'start',behavior:'instant'})}
function projectOptions(optional=false){return [...(optional?[[ '',T('Без проекта','No project')]]:[]),...state.projects.map(p=>[p.id,p.title])]}
function getSelected(){return findProject(state.selected)||state.projects[0]||null}
function removeTask(t){if(!confirmReset(T('Удалить задачу?','Delete task?')))return;state.tasks=state.tasks.filter(x=>x.id!==t.id);commit(T('Задача удалена','Task deleted'))}
function statusControl(t){return label(T('Статус','Status'),select('status',Object.entries(statusLabels),t.status,{onchange:e=>{t.status=e.target.value;commit(T('Статус обновлён','Status updated'))}}))}
function makeProjectForm(){return form([label(T('Название проекта','Project name'),input('title','',{required:true,maxlength:110,placeholder:T('Например: серия материалов','e.g. Content series')}),true),label(T('Стартовый шаблон','Starter template'),select('template',Object.entries(presets),'blank')),label(T('Срок','Deadline'),input('deadline','',{type:'date'})),submit(T('Создать проект','Create project'),{class:'button primary wide'})],fd=>{createProject(fd.get('title'),fd.get('template'),fd.get('deadline'));commit(T('Проект создан','Project created'));app.scrollIntoView({block:'start',behavior:'instant'})})}
function projectCard(p){const tasks=state.tasks.filter(x=>x.projectId===p.id),done=tasks.filter(x=>x.status==='done').length;
 return el('article',{class:'project-card'+(state.selected===p.id?' selected':''),'data-project-search':norm([p.title,p.notes,projectLabels[p.status],...tasks.map(x=>x.title)].join(' '))},el('div',{class:'badges'},badge(projectLabels[p.status],p.status==='done'?'done':''),badge(p.template==='blank'?T('Без шаблона','Blank'):presets[p.template])),el('h3',null,p.title),el('p',{class:'mono'},displayDate(p.deadline)),el('p',{class:'muted'},done+' / '+tasks.length+' '+T('задач выполнено','tasks complete')),el('progress',{value:done,max:Math.max(1,tasks.length),'aria-label':T('Прогресс проекта','Project progress')}),button(T('Открыть проект ↗','Open project ↗'),'dark',()=>openProject(p.id),{'data-project-open':p.id}))
}
const norm=s=>String(s||'').toLocaleLowerCase().replace(/ё/g,'е').normalize('NFKC').trim();
function searchNow(){const q=norm(search);for(const n of $$('[data-project-search],[data-task-search],[data-inbox-search]')){const value=n.dataset.projectSearch??n.dataset.taskSearch??n.dataset.inboxSearch;n.hidden=!!q&&!value.includes(q)}for(const lane of $$('.lane')){const cards=$$('.task-card',lane).filter(n=>!n.hidden);$('.lane-count',lane).textContent=String(cards.length);const emptyN=$('.lane-empty',lane);emptyN.hidden=cards.length>0}}
function projectBoard(){
 const wrapper=panel();wrapper.classList.add('gap');
 const projectFilter=select('boardFilter',[[ 'all',T('Все проекты','All projects')],...projectOptions()],boardFilter,{onchange:e=>{boardFilter=e.target.value;render()}});
 wrapper.append(el('div',{class:'kanban-head'},el('div',null,el('span',{class:'kicker'},'CONTENT / PIPELINE'),el('h2',null,T('Задачи по этапам','Task pipeline')),el('p',{class:'muted'},T('Меняй этап из выпадающего списка. На телефоне не нужно перетаскивать карточки.','Change stages from the selector. No dragging required on mobile.'))),label(T('Проект','Project'),projectFilter)));
 const grid=el('div',{class:'kanban'});
 for(const key of Object.keys(statusLabels)){
  const lane=el('section',{class:'lane','data-lane':key},el('div',{class:'lane-head'},statusLabels[key],el('span',{class:'lane-count'},'0')));
  for(const task of state.tasks.filter(x=>x.status===key&&(boardFilter==='all'||x.projectId===boardFilter))){
   const p=findProject(task.projectId);if(!p)continue;
   lane.append(el('article',{class:'task-card','data-task-search':norm(task.title+' '+task.description+' '+p.title),'data-task-id':task.id},el('span',{class:'mono'},p.title),el('h3',null,task.title),badge(displayDate(task.due),task.due&&task.due<today()&&task.status!=='done'?'late':''),statusControl(task),button(T('Карточка проекта ↗','Project card ↗'),'secondary',()=>openProject(p.id))))
  }
  lane.append(el('p',{class:'lane-empty'},T('Нет задач','No tasks')));grid.append(lane)
 }
 wrapper.append(grid);return wrapper
}
function inboxCard(item){
 const picker=select('target',[[ '',T('Выбрать проект','Choose project')],...projectOptions()],state.selected||'');
 const convert=button(T('В задачу','To task'),'dark',()=>{try{const p=findProject(picker.value);if(!p)throw Error(T('Сначала выбери проект','Choose a project first'));makeTask(p.id,item.title.slice(0,200));state.inbox=state.inbox.filter(x=>x.id!==item.id);commit(T('Идея добавлена в задачи проекта','Idea added to project tasks'))}catch(err){message(err.message,true)}});
 const toProject=button(T('В проект','To project'),'secondary',()=>{try{createProject(item.title.slice(0,110));state.inbox=state.inbox.filter(x=>x.id!==item.id);commit(T('Идея стала проектом','Idea turned into a project'))}catch(err){message(err.message,true)}});
 const del=button('×','danger',()=>{if(confirmReset(T('Удалить идею?','Delete idea?'))){state.inbox=state.inbox.filter(x=>x.id!==item.id);commit(T('Идея удалена','Idea deleted'))}},{'aria-label':T('Удалить идею','Delete idea')});
 return el('li',{class:'entry','data-inbox-search':norm(item.title)},el('div',null,el('p',null,item.title),picker,actions(convert,toProject,del)))
}
function renderProjects(){
 if(!state.projects.some(p=>p.id===boardFilter))boardFilter='all';
 const metrics=el('div',{class:'metrics'},...[[state.projects.length,T('Проектов','Projects')],[state.tasks.filter(x=>x.status!=='done').length,T('Открытых задач','Open tasks')],[state.inbox.length,T('Идей во входящих','Inbox ideas')]].map(([n,label])=>el('div',{class:'metric'},el('strong',null,n),el('span',null,label))));
 const searchCtl=input('search',search,{type:'search',placeholder:T('Проекты, задачи, идеи…','Projects, tasks, ideas…'),maxlength:100,oninput:e=>{search=e.target.value;searchNow()}});
 const left=panel(heading(T('Мои проекты','My projects'),T('Открой проект или начни с понятного шаблона.','Open a project or begin with a starter template.')),label(T('Поиск по рабочей среде','Search workspace'),searchCtl));
 const list=el('div',{class:'project-list'},state.projects.map(projectCard));left.append(state.projects.length?list:empty(T('Пока нет проектов. Создай первый из формы справа или перенеси идею из входящих.','No projects yet. Create one using the form or turn an inbox idea into a project.')));
 const create=panel(heading(T('Новый проект','New project'),T('Creator, Freelancer и Student добавляют только стартовые задачи и чек-лист.','Creator, Freelancer and Student add only starter tasks and a checklist.')),makeProjectForm());
 const inbox=panel(heading(T('Быстрый захват','Quick capture'),T('Входящие — место для мысли до решения, что с ней делать.','Inbox is a place for a thought before deciding what to do.')),form([label(T('Идея или задача','Idea or task'),input('title','',{required:true,maxlength:240,placeholder:T('Что пришло в голову?','What just came to mind?')}),true),submit(T('Добавить во входящие','Capture idea'),{class:'button primary wide'})],fd=>{requireLimit(state.inbox,200);state.inbox.push({id:id(),title:text(fd.get('title'),240)});commit(T('Идея сохранена','Idea captured'))}));
 inbox.append(state.inbox.length?el('ul',{class:'entry-list'},state.inbox.map(inboxCard)):empty(T('Входящие пусты.','Inbox is empty.')));
 app.append(metrics,el('div',{class:'project-top'},left,el('div',{class:'stack'},create,inbox)),projectBoard(),el('aside',{class:'journeys-preview'},el('div',null,el('span',{class:'kicker'},'STUDIO / JOURNEYS'),el('h3',null,'Journeys · '+T('скоро','coming soon')),el('p',null,T('Готовые путешествия от идеи до результата, связывающие инструменты экосистемы.','Guided journeys from idea to result, connecting ecosystem tools.'))),badge(T('Платная функция · пока недоступна','Paid feature · not available yet'))));searchNow()
}
function taskEditor(t){
 const save=form([label(T('Название','Title'),input('title',t.title,{required:true,maxlength:200}),true),label(T('Этап','Stage'),select('status',Object.entries(statusLabels),t.status)),label(T('Срок','Due date'),input('due',t.due,{type:'date'})),label(T('Описание','Description'),el('textarea',{name:'description',maxlength:1000,rows:2},t.description),true),submit(T('Сохранить задачу','Save task')),button(T('Удалить','Delete'),'danger',()=>removeTask(t))],fd=>{t.title=text(fd.get('title'),200);t.status=enumValue(fd.get('status'),Object.keys(statusLabels));t.due=date(fd.get('due'));t.description=string(fd.get('description'),1000);commit(T('Задача сохранена','Task saved'))});
 return el('details',{class:'task-edit','data-task-editor':t.id},el('summary',null,el('span',null,t.title),badge(statusLabels[t.status],t.status==='done'?'done':t.status==='doing'?'progress':t.status)),save)
}
function projectTaskPanel(p){
 const tasks=state.tasks.filter(x=>x.projectId===p.id);
 const f=form([label(T('Задача','Task'),input('title','',{required:true,maxlength:200}),true),label(T('Этап','Stage'),select('status',Object.entries(statusLabels),'planned')),label(T('Срок','Due date'),input('due','',{type:'date'})),label(T('Описание (необязательно)','Description (optional)'),input('description','',{maxlength:1000}),true),submit(T('Добавить задачу','Add task'),{class:'button primary wide'})],fd=>{makeTask(p.id,fd.get('title'),fd.get('status'),fd.get('due'),fd.get('description'));commit(T('Задача добавлена','Task added'))});
 const box=panel(heading(T('Задачи проекта','Project tasks'),T('Подробности, сроки и этапы — в раскрывающейся карточке.','Details, due dates and stages are inside each expandable card.')),f);
 box.append(tasks.length?el('div',{class:'gap'},tasks.map(taskEditor)):empty(T('Задач пока нет.','No tasks yet.')));return box
}
function checklistPanel(p){
 const box=panel(heading(T('Чек-лист результата','Outcome checklist'),T('Что должно быть готово перед завершением проекта?','What needs to be true before the project is complete?')));
 const f=form([label(T('Пункт','Item'),input('title','',{required:true,maxlength:200}),false),submit(T('Добавить','Add'))],fd=>{requireLimit(p.checklist,100);p.checklist.push({id:id(),title:text(fd.get('title'),200),done:false});commit(T('Пункт добавлен','Checklist item added'))},'field-row');
 box.append(f);
 const ul=el('ul',{class:'checklist'});
 for(const c of p.checklist){
  const check=el('input',{type:'checkbox',checked:c.done,onchange:e=>{c.done=e.target.checked;commit(T('Чек-лист обновлён','Checklist updated'))}});
  const del=button('×','danger',()=>{if(confirmReset(T('Удалить пункт?','Remove item?'))){p.checklist=p.checklist.filter(x=>x.id!==c.id);commit(T('Пункт удалён','Item removed'))}},{'aria-label':T('Удалить пункт','Remove item')});
  ul.append(el('li',{class:'check-row'},el('label',null,check,el('span',{class:c.done?'checked':''},c.title)),del))
 }
 box.append(ul);return box
}
function notesPreview(value){
 const root=el('div',{class:'markdown-preview'});let list=null,code=null;
 if(!value){root.append(el('p',{class:'muted'},T('Заметка пуста.','Nothing written yet.')));return root}
 for(const line of value.split(/\r?\n/)){
  if(/^\s*```/.test(line)){if(code){code=null}else{code=el('pre',null);root.append(code)};list=null;continue}
  if(code){code.textContent+=(code.textContent?'\n':'')+line;continue}
  const h=line.match(/^#{1,6}\s+(.+)/),li=line.match(/^\s*[-*]\s+(.+)/);
  if(h){list=null;root.append(el('h3',null,h[1]))}
  else if(li){if(!list){list=el('ul',null);root.append(list)}list.append(el('li',null,li[1]))}
  else{list=null;if(line.trim())root.append(el('p',null,line))}
 }
 return root
}
function notesPanel(p){
 const box=panel(heading(T('Заметки / Markdown','Notes / Markdown'),T('Заголовки, списки и блоки кода. Сохранение происходит при вводе; HTML и скрипты не исполняются.','Headings, lists and code blocks. Auto-saves as you type; HTML and scripts never execute.')));
 const area=el('textarea',{id:'project-notes',name:'notes',rows:8,maxlength:18000,placeholder:'# '+T('Цель проекта','Project goal')},p.notes),preview=notesPreview(p.notes);preview.hidden=true;
 const b=button(T('Предпросмотр','Preview'),'secondary',()=>{preview.hidden=!preview.hidden;b.textContent=preview.hidden?T('Предпросмотр','Preview'):T('Скрыть предпросмотр','Hide preview');b.setAttribute('aria-expanded',String(!preview.hidden))},{'aria-expanded':'false'});
 area.addEventListener('input',()=>{p.notes=area.value;persist();const parsed=notesPreview(p.notes);preview.replaceChildren(...parsed.childNodes);message(T('Заметки сохранены локально','Notes saved locally'))});
 box.append(label(T('Markdown','Markdown'),area),actions(b),preview);return box
}
function materialsPanel(p){
 const box=panel(heading(T('Материалы и ссылки','Materials & links'),T('Только названия и ссылки; файлы и пароли не загружаются. URL необязателен.','Titles and links only; no file or password uploads. URL is optional.')));
 box.append(form([label(T('Название материала','Material title'),input('title','',{required:true,maxlength:140}),true),label(T('Ссылка https:// (необязательно)','https:// link (optional)'),input('url','',{type:'url',maxlength:1000}),true),submit(T('Добавить материал','Add material'),{class:'button primary wide'})],fd=>{requireLimit(p.materials,100);p.materials.push({id:id(),title:text(fd.get('title'),140),url:link(fd.get('url'))});commit(T('Материал добавлен','Material added'))}));
 const ul=el('ul',{class:'material-list'});for(const m of p.materials){ul.append(el('li',{class:'material-row'},el('div',null,el('p',null,m.title),m.url&&el('a',{href:m.url,target:'_blank',rel:'noopener noreferrer'},m.url)),button('×','danger',()=>{if(confirmReset(T('Удалить материал?','Remove material?'))){p.materials=p.materials.filter(x=>x.id!==m.id);commit(T('Материал удалён','Material removed'))}},{'aria-label':T('Удалить материал','Remove material')})))}
 box.append(ul);return box
}
function resourcePanel(){
 return panel(heading(T('Поддержка из Space','Support from Space'),T('Готовые ручные сценарии и методики. Studio не отправляет проект в ИИ и не обещает автоматической генерации.','Ready-to-use manual workflows and methods. Studio does not send your project to AI or promise automated generation.')),
  el('div',{class:'resource-links'},...[[T('Сценарии ИИ','AI workflows'),'/space/'+L+'/workflows/'],[T('Промпты','Prompts'),'/space/'+L+'/#prompts'],[T('Гайды и мини-курсы','Guides & mini-courses'),'/space/'+L+'/#knowledge'],[T('Конструктор Vault','Vault builder'),'/space/'+L+'/builder/']].map(([title,href])=>el('a',{href},title,' ↗'))))
}
function renderDetail(){
 const p=getSelected();if(!p){app.append(panel(heading(T('Карточка проекта','Project card'),T('Создай первый проект или выбери существующий.','Create your first project or choose an existing one.')),makeProjectForm()));return}
 state.selected=p.id;
 const picker=select('project',projectOptions(),p.id,{onchange:e=>openProject(e.target.value),'aria-label':T('Выбранный проект','Selected project')});
 app.append(el('div',{class:'detail-head'},el('div',null,el('p',{class:'kicker'},'PROJECT / CARD'),el('h2',null,p.title)),picker));
 const edit=panel(heading(T('Паспорт проекта','Project summary')),form([label(T('Название','Title'),input('title',p.title,{required:true,maxlength:110}),true),label(T('Статус','Status'),select('status',Object.entries(projectLabels),p.status)),label(T('Срок','Deadline'),input('deadline',p.deadline,{type:'date'})),submit(T('Сохранить проект','Save project')),button(T('Удалить проект','Delete project'),'danger',()=>deleteProject(p))],fd=>{p.title=text(fd.get('title'),110);p.status=enumValue(fd.get('status'),Object.keys(projectLabels));p.deadline=date(fd.get('deadline'));commit(T('Проект сохранён','Project saved'))}));
 const share=panel(heading(T('Поделиться результатом','Share the result'),T('Скачай отдельный проект, а не весь кабинет. Перед экспортом проверяй, что он не содержит чувствительных данных.','Download the selected project, not the whole workspace. Check that it contains no sensitive information before exporting.')),actions(button(T('Markdown ↓','Markdown ↓'),'secondary',()=>exportProject(p,'md')),button(T('Автономная HTML ↓','Standalone HTML ↓'),'dark',()=>exportProject(p,'html'))),el('p',{class:'muted'},'Made with GinToks'));
 app.append(el('div',{class:'detail-grid'},el('div',{class:'stack'},edit,projectTaskPanel(p),checklistPanel(p)),el('div',{class:'stack'},notesPanel(p),materialsPanel(p),resourcePanel(),share)))
}
function timerRemaining(t){return Math.max(0,Math.round(t.remaining-(t.running?Math.max(0,now()-t.startedAt):0)))}
function completeTimer(announce=true){
 const t=state.timer;if(!t)return;
 const elapsed=Math.max(0,t.duration*60000-timerRemaining(t));
 if(elapsed>0&&!state.sessions.some(s=>s.id===t.id)){
  if(state.sessions.length>=1000){state.timer=null;persist();render();message(T('Лимит истории. Сессия не добавлена; перед следующей работой скачай копию и освободи место.','Session history limit reached. This session was not added; back up and free space before the next timer.'),true);return}
  state.sessions.push({id:t.id,projectId:t.projectId,title:t.title,finishedAt:now(),elapsedMs:Math.round(elapsed)})
 }
 state.timer=null;persist();if(announce){render();message(T('Время таймера записано','Timer time logged'))}
}
function startTimer(fd){
 if(state.timer)return;
 requireLimit(state.sessions,1000);
 const duration=integer(Number(fd.get('duration')),1,120),pid=fd.get('project'),p=pid?findProject(pid):null;
 if(pid&&!p)throw Error(T('Проект не найден','Project not found'));
 state.timer={id:id(),duration,projectId:p?.id||null,title:p?.title||T('Без проекта','No project'),remaining:duration*60000,running:true,startedAt:now()};
 commit(T('Фокус-сессия началась','Focus session started'))
}
function pauseResume(){
 const t=state.timer;if(!t)return;
 if(t.running){t.remaining=timerRemaining(t);t.running=false;t.startedAt=0}else if(t.remaining>0){t.running=true;t.startedAt=now()}else{completeTimer();return}
 commit(t.running?T('Таймер продолжен','Timer resumed'):T('Таймер на паузе','Timer paused'))
}
function resetTimer(){
 if(!state.timer)return;if(!confirmReset(T('Сбросить текущий таймер без записи времени?','Reset the current timer without logging time?')))return;state.timer=null;commit(T('Таймер сброшен','Timer reset'))
}
function elapsedText(ms){const secs=Math.floor(ms/1000);return Math.floor(secs/60)+' '+T('мин','min')+' '+String(secs%60).padStart(2,'0')+' '+T('сек','sec')}
function timerPanel(){
 const box=panel(heading(T('Фокус-сессия','Focus session'),T('Один таймер. Уведомления не обещаются, когда браузер закрыт. В историю попадает учтённое время таймера, а не проверенные часы работы.','One timer. No promised notifications while the browser is closed. History records timer time, not verified work hours.')));
 if(state.timer){
  const t=state.timer,clock=el('span',{id:'timer-clock',class:'timer-clock',role:'timer','aria-label':T('Оставшееся время','Time remaining')},'00:00'),status=el('p',{id:'timer-status'},t.running?T('В работе','Running'):T('На паузе','Paused'));
  const box2=el('div',{class:'timer-box'},el('span',{class:'kicker'},'FOCUS / '+t.duration+' MIN'),clock,status,el('p',null,t.title),actions(button(t.running?T('Пауза','Pause'):T('Продолжить','Resume'),'primary',pauseResume,{id:'timer-toggle'}),button(T('Завершить и записать','Finish & log'),'secondary',()=>completeTimer(true),{id:'timer-finish'}),button(T('Сброс','Reset'),'danger',resetTimer,{id:'timer-reset'})));box.append(box2)
 }else{
  box.append(el('div',{class:'timer-box'},el('span',{class:'kicker'},'READY / 25 MIN'),el('span',{class:'timer-clock'},'25:00'),el('p',null,T('Выбери длительность или начни с 25 минут.','Choose a duration or begin with 25 minutes.'))),
   form([label(T('Минут','Minutes'),input('duration','25',{type:'number',min:1,max:120,required:true,step:1})),label(T('Проект','Project'),select('project',projectOptions(true),getSelected()?.id||'')),submit(T('Начать фокус','Start focus'),{class:'button primary wide',id:'timer-start'})],startTimer,'form-grid gap'))
 }
 const sessions=state.sessions.slice().sort((a,b)=>b.finishedAt-a.finishedAt),msToday=sessions.filter(x=>localDate(new Date(x.finishedAt))===today()).reduce((a,b)=>a+b.elapsedMs,0);
 box.append(el('div',{class:'gap'},el('h3',null,T('Сегодня по таймеру','Today on timer')),el('p',{class:'muted'},elapsedText(msToday)+' · '+sessions.filter(x=>localDate(new Date(x.finishedAt))===today()).length+' '+T('сессий','sessions'))));
 const log=el('div',{class:'log-list gap'});for(const s of sessions.slice(0,100)){
  log.append(el('div',{class:'log-row'},el('div',null,el('strong',null,s.title||T('Без проекта','No project')),el('p',{class:'mono'},new Date(s.finishedAt).toLocaleString(L)+' · '+elapsedText(s.elapsedMs))),button('×','danger',()=>{if(confirmReset(T('Удалить эту запись таймера?','Delete this timer entry?'))){state.sessions=state.sessions.filter(x=>x.id!==s.id);commit(T('Запись удалена','Entry deleted'))}},{'aria-label':T('Удалить запись таймера','Delete timer entry')})))
 }
 box.append(sessions.length?log:empty(T('Завершённых сессий пока нет.','No completed sessions yet.')));if(sessions.length>100)box.append(el('p',{class:'muted'},T('Показаны 100 последних записей. Все записи входят в резервную копию.','Showing the latest 100 entries. All entries are included in backup.')));return box
}
function weekPanel(){
 const b=panel(heading(T('Рабочая неделя','Work week'),T('Добавляй короткие действия на даты. Сроки задач отображаются автоматически.','Add short actions to dates. Task due dates appear automatically.')));
 const labelWeek=dayObject(week).toLocaleDateString(L,{month:'short',day:'numeric'})+' — '+dayObject(addDays(week,6)).toLocaleDateString(L,{month:'short',day:'numeric',year:'numeric'});
 b.append(el('div',{class:'week-nav'},button('←','secondary',()=>{week=addDays(week,-7);render()},{'aria-label':T('Предыдущая неделя','Previous week')}),el('strong',{id:'week-label'},labelWeek),button('→','secondary',()=>{week=addDays(week,7);render()},{'aria-label':T('Следующая неделя','Next week')}),button(T('Эта неделя','This week'),'secondary',()=>{week=weekMonday();render()})));
 const list=el('div',{class:'week-list'});
 for(let i=0;i<7;i++){
  const day=addDays(week,i),pday=el('section',{class:'day'+(day===today()?' today':''),'data-day':day},el('h3',null,dayObject(day).toLocaleDateString(L,{weekday:'short',month:'short',day:'numeric'}))),items=el('div',{class:'day-items'});
  for(const plan of state.plans.filter(p=>p.date===day)){
   const proj=findProject(plan.projectId),check=el('input',{type:'checkbox',checked:plan.done,'aria-label':plan.title,onchange:e=>{plan.done=e.target.checked;commit(T('План обновлён','Plan updated'))}});
   items.append(el('div',{class:'day-item','data-plan-id':plan.id},check,el('span',{class:plan.done?'checked':''},plan.title,proj?' · '+proj.title:''),button('×','danger',()=>{if(confirmReset(T('Удалить действие?','Delete action?'))){state.plans=state.plans.filter(x=>x.id!==plan.id);commit(T('Действие удалено','Action deleted'))}},{'aria-label':T('Удалить действие','Delete action')})))
  }
  for(const task of state.tasks.filter(x=>x.due===day&&x.status!=='done')){const p=findProject(task.projectId);items.append(el('div',{class:'day-task'},T('Срок: ','Due: '),el('strong',null,task.title),p?' · '+p.title:''))}
  if(!items.childNodes.length)items.append(el('p',{class:'muted'},'—'));pday.append(items);list.append(pday)
 }
 b.append(list);
 b.append(form([label(T('Действие','Action'),input('title','',{required:true,maxlength:200}),true),label(T('Дата','Date'),input('date',today()>=week&&today()<=addDays(week,6)?today():week,{type:'date',required:true})),label(T('Проект (необязательно)','Project (optional)'),select('project',projectOptions(true),getSelected()?.id||'')),submit(T('Добавить в неделю','Add to week'),{class:'button primary wide'})],fd=>{
  requireLimit(state.plans,500);const d=date(fd.get('date'));if(!d)throw Error(T('Укажи дату','Choose a date'));const p=fd.get('project')?findProject(fd.get('project')):null;state.plans.push({id:id(),projectId:p?.id||null,title:text(fd.get('title'),200),date:d,done:false});week=weekMonday(dayObject(d));commit(T('Действие добавлено','Action added'))
 }));return b
}
function renderFocus(){app.append(el('div',{class:'focus-grid'},timerPanel(),weekPanel()))}
function updateClock(){
 const t=state.timer;if(!t)return;
 const left=timerRemaining(t),seconds=Math.ceil(left/1000),clock=$('#timer-clock');
 if(clock){const value=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');if(clock.textContent!==value)clock.textContent=value}
 if(left===0&&t.running){t.remaining=0;t.running=false;completeTimer(true)}
}
function escapeHTML(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const escapeMD=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function markdownProject(p){
 const tasks=state.tasks.filter(x=>x.projectId===p.id),plans=state.plans.filter(x=>x.projectId===p.id),a=['# '+escapeMD(p.title),'',T('Статус','Status')+': '+projectLabels[p.status],T('Срок','Deadline')+': '+(p.deadline||'—'),'','## '+T('Заметки','Notes'),'',escapeMD(p.notes)||'—','','## '+T('Задачи','Tasks'),''];
 tasks.forEach(t=>{a.push('- ['+(t.status==='done'?'x':' ')+'] '+escapeMD(t.title)+' — '+statusLabels[t.status]+(t.due?' · '+t.due:'')+(t.description?'\n  '+escapeMD(t.description).replace(/\n/g,'\n  '):''))});
 a.push('','## '+T('Чек-лист','Checklist'),'');p.checklist.forEach(c=>a.push('- ['+(c.done?'x':' ')+'] '+escapeMD(c.title)));a.push('','## '+T('Материалы','Materials'),'');p.materials.forEach(m=>a.push('- '+escapeMD(m.title)+(m.url?' — '+escapeMD(m.url):'')));a.push('','## '+T('Действия недели','Week actions'),'');plans.forEach(pl=>a.push('- ['+(pl.done?'x':' ')+'] '+pl.date+' · '+escapeMD(pl.title)));a.push('','---','Made with GinToks Studio','');return a.join('\n')
}
function htmlProject(p){
 const e=escapeHTML,tasks=state.tasks.filter(x=>x.projectId===p.id),plans=state.plans.filter(x=>x.projectId===p.id);
 const list=(items,render)=>items.length?'<ul>'+items.map(x=>'<li>'+render(x)+'</li>').join('')+'</ul>':'<p class="muted">—</p>';
 // Standalone, no user-supplied markup, no scripts, no external assets, no tracking.
 const csp="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'";
 return '<!doctype html><html lang="'+L+'"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+e(csp)+'"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><title>'+e(p.title)+'</title><style>body{margin:0;background:#f4f0e7;color:#17191c;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}main{max-width:880px;margin:auto;padding:32px 20px}header{border-bottom:4px solid #ff4b24;background:#17191c;color:#f4f0e7;padding:24px}header h1{font-size:clamp(28px,6vw,48px);line-height:1.13;margin:6px 0}section{border:1px solid #bcb4a8;background:#faf7ef;padding:18px;margin:12px 0}h2{font-size:24px;margin:0 0 12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 ui-monospace,monospace}li{margin:8px 0}a{color:#8f3820}footer{font:12px ui-monospace,monospace;color:#6b6259;text-align:center;padding:15px}.muted{color:#6b6259}</style></head><body><main><header><small>GIN TOKS / STUDIO · PROJECT EXPORT</small><h1>'+e(p.title)+'</h1><p>'+e(projectLabels[p.status])+' · '+e(displayDate(p.deadline))+'</p></header><section><h2>'+e(T('Заметки','Notes'))+'</h2><pre>'+e(p.notes||'—')+'</pre></section><section><h2>'+e(T('Задачи','Tasks'))+'</h2>'+list(tasks,t=>'<strong>'+e(t.title)+'</strong> · '+e(statusLabels[t.status])+(t.due?' · '+e(t.due):'')+(t.description?'<p>'+e(t.description)+'</p>':''))+'</section><section><h2>'+e(T('Чек-лист','Checklist'))+'</h2>'+list(p.checklist,c=>e((c.done?'✓ ':'□ ')+c.title))+'</section><section><h2>'+e(T('Материалы','Materials'))+'</h2>'+list(p.materials,m=>e(m.title)+(m.url?' — <a href="'+e(m.url)+'" target="_blank" rel="noopener noreferrer">'+e(m.url)+'</a>':''))+'</section><section><h2>'+e(T('Действия недели','Week actions'))+'</h2>'+list(plans,x=>e((x.done?'✓ ':'□ ')+x.date+' · '+x.title))+'</section><footer>Made with GinToks Studio</footer></main></body></html>'
}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function exportProject(p,format){
 if(!confirmReset(T('Файл содержит название проекта, заметки, задачи, чек-лист, ссылки и действия недели. Получатель сможет прочитать эти данные. Убедись, что в них нет секретов. Экспортировать выбранный проект?','The file contains project title, notes, tasks, checklist, links and week actions. Anyone receiving it can read these data. Check for secrets. Export selected project?')))return;
 download('gintoks-project-'+p.id.slice(0,12)+'.'+format,format==='html'?htmlProject(p):markdownProject(p),format==='html'?'text/html;charset=utf-8':'text/markdown;charset=utf-8');message(T('Экспорт создан','Export created'))
}
let pendingImport=null,importMode='restore';
function restoreFile(file){
 if(!file)return;
 if(file.size>2_500_000){message(T('Слишком большой файл','File too large'),true);return}
 file.text().then(raw=>{
  let imported;try{imported=validate(raw)}catch{message(T('Файл не является корректной копией Studio (версия 1). Текущие данные не изменены.','Not a valid Studio backup (version 1). Current data has not changed.'),true);return}
  if(importMode==='project'){showProjectImport(imported);return}
  if(!confirmReset(T('Заменить все локальные данные Studio содержимым этой копии? Старые записи будут заменены.','Replace all local Studio data with this backup? Existing records will be replaced.')))return;
  state=imported;available=true;damaged=false;$('#storage-warning').hidden=true;persist();render();message(T('Резервная копия восстановлена','Backup restored'))
 }).catch(()=>message(T('Не удалось прочитать файл','Could not read the file'),true))
}
function showProjectImport(imported){
 if(!imported.projects.length){message(T('В копии нет проектов','No projects in backup'),true);return}
 pendingImport=imported;const box=$('#project-import-choice');box.hidden=false;box.replaceChildren();
 const choice=select('import-project',imported.projects.map(p=>[p.id,p.title]),imported.selected||imported.projects[0].id);
 box.append(el('p',{class:'muted'},T('Выбери один проект из проверенного файла. Будет создана новая копия с задачами и планами; существующие записи не заменяются.','Choose one project from the validated file. A new copy with tasks and plans will be created without replacing existing records.')),label(T('Проект для импорта','Project to import'),choice),actions(button(T('Добавить проект','Import project'),'primary',()=>{
  try{
   if(!pendingImport)return;const source=pendingImport.projects.find(p=>p.id===choice.value);if(!source)return;
   const tasks=pendingImport.tasks.filter(x=>x.projectId===source.id),plans=pendingImport.plans.filter(x=>x.projectId===source.id);
   if(state.projects.length>=100||state.tasks.length+tasks.length>500||state.plans.length+plans.length>500)throw Error(T('Недостаточно места для этого проекта','Not enough room for this project'));
   if(!confirmReset(T('Добавить новую локальную копию проекта «','Import a new local copy of project “')+source.title+T('»?','”?')))return;
   const newId=id(),copy={...source,id:newId,checklist:source.checklist.map(x=>({...x,id:id()})),materials:source.materials.map(x=>({...x,id:id()}))};
   state.projects.push(copy);state.tasks.push(...tasks.map(t=>({...t,id:id(),projectId:newId})));state.plans.push(...plans.map(p=>({...p,id:id(),projectId:newId})));pendingImport=null;box.hidden=true;box.replaceChildren();state.selected=newId;state.view='detail';commit(T('Проект импортирован без замены существующих данных','Project imported without replacing existing data'));app.scrollIntoView({block:'start',behavior:'instant'})
  }catch(err){message(err.message,true)}
 }),button(T('Отмена','Cancel'),'secondary',()=>{pendingImport=null;box.hidden=true;box.replaceChildren()})))
}
function render(){
 if(timerLoop!==null){clearInterval(timerLoop);timerLoop=null}
 if(state.timer&&state.timer.running&&timerRemaining(state.timer)<=0){
  // Handle expiration while the tab was closed, preserving exactly one timer ID in history.
  const t=state.timer;if(state.sessions.length<1000&&!state.sessions.some(x=>x.id===t.id)){state.sessions.push({id:t.id,projectId:t.projectId,title:t.title,finishedAt:Math.min(now(),t.startedAt+t.remaining),elapsedMs:t.duration*60000})}state.timer=null;persist()
 }
 app.replaceChildren();
 for(const b of $$('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===state.view));
 if(state.view==='projects')renderProjects();else if(state.view==='detail')renderDetail();else renderFocus();
 if(state.timer){updateClock();if(state.timer)timerLoop=window.setInterval(updateClock,250)}
}
load();
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('#backup-download').addEventListener('click',()=>{if(confirmReset(T('Копия содержит все проекты, заметки и историю. Храни её как личный файл. Скачать?','Backup contains all projects, notes and history. Treat it as a private file. Download?')))download('gintoks-studio-backup-v1.json',JSON.stringify(state),'application/json;charset=utf-8')});
const settings=$('#settings'),importButton=button(T('Импорт одного проекта','Import one project'),'secondary',()=>{importMode='project';$('#backup-input').click()},{id:'project-import'});
$('.actions',settings).append(importButton);
const choiceBox=el('div',{id:'project-import-choice',class:'panel gap',hidden:true});settings.append(choiceBox);
$('#backup-restore').addEventListener('click',()=>{importMode='restore';$('#backup-input').click()});
$('#backup-input').addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';restoreFile(f)});
window.addEventListener('storage',e=>{if(e.key!==KEY||!available)return;try{state=e.newValue?validate(e.newValue):fresh();render();message(T('Данные другой вкладки обновлены','Other tab updated data'))}catch{available=false;warn(T('Не удалось прочитать изменения другой вкладки. Работа продолжится без сохранения.','Could not read another tab. Work continues without saving.'))}});
window.addEventListener('pagehide',()=>{if(timerLoop!==null)clearInterval(timerLoop)});window.addEventListener('pageshow',e=>{if(e.persisted){if(available){try{const raw=localStorage.getItem(KEY);state=raw?validate(raw):fresh()}catch{available=false}}render()}});
render();
})();
