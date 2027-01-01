(()=>{
'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

const RU=document.documentElement.lang==='ru',L=RU?'ru':'en',T=(a,b)=>RU?a:b,KEY='gintoks-studio-workbench-v1';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s)),app=$('#app');if(!app)return;
const statusLabels={planned:T('Запланировано','Planned'),doing:T('В работе','In progress'),review:T('Проверка','Review'),done:T('Готово','Done')},projectLabels={active:T('Активный','Active'),paused:T('На паузе','Paused'),done:T('Готов','Completed')},presets={blank:T('Пустой проект','Blank project'),creator:'Creator',freelancer:'Freelancer',student:'Student'},views=['today','projects','detail','tasks','focus','more','inbox','calendar','review','one'];
const priorities={high:T('Высокий','High'),normal:T('Обычный','Normal'),low:T('Низкий','Low')};
const fresh=()=>({version:3,extras:{capacities:[],blocks:[],series:[],resumes:[]},view:'today',selected:null,projects:[],tasks:[],inbox:[],plans:[],sessions:[],timer:null,reviews:[],oneTaskId:null});
const now=()=>Date.now(),id=()=>globalThis.crypto?.randomUUID?.()||('local-'+now().toString(36)+'-'+Math.random().toString(36).slice(2,12));
const localDate=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>localDate(new Date());
const dayObject=s=>new Date(s+'T12:00:00'),weekMonday=(date=new Date())=>{const d=new Date(date);d.setDate(d.getDate()-(d.getDay()+6)%7);return localDate(d)},addDays=(s,n)=>{const d=dayObject(s);d.setDate(d.getDate()+n);return localDate(d)};
let expectedRaw=null;
let state=fresh(),available=true,damaged=false,week=weekMonday(),search='',boardFilter='all',timerLoop=null,taskView='list',priorityFilter='all',timeFilter='open',calendarDay=today(),calendarMonth=today().slice(0,7),reviewWeek=weekMonday();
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
function message(s,bad=false){const n=$('#live');n.textContent=s;n.dataset.error=String(bad);const box=$('#quick-dialog[open] #quick-content');if(box&&bad){let notice=$('.dialog-error',box);if(!notice){notice=el('p',{class:'notice warning dialog-error',role:'alert'});box.prepend(notice)}notice.textContent=s}}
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
 if(typeof raw!=='string'||raw.length>2_500_000)throw Error('size');const a=object(JSON.parse(raw));if(![1,2,3].includes(a.version))throw Error('version');
 const o=fresh();
 o.projects=array(a.projects,100,x=>({id:identifier(x.id),title:text(x.title,110),status:enumValue(x.status,Object.keys(projectLabels)),deadline:date(x.deadline),template:enumValue(x.template,Object.keys(presets)),notes:string(x.notes,18000),milestones:array(x.milestones===undefined?[]:x.milestones,100,m=>({id:identifier(m.id),title:text(m.title,140),due:requiredDate(m.due),done:bool(m.done),completedAt:optionalCompleted(m.completedAt,m.done)})),checklist:array(x.checklist,100,c=>({id:identifier(c.id),title:text(c.title,200),done:bool(c.done)})),materials:array(x.materials,100,m=>({id:identifier(m.id),title:text(m.title,140),url:link(m.url)}))}));
 const pids=new Set(o.projects.map(p=>p.id));
 const projectRef=(v,optional=false)=>{if(optional&&v===null)return null;if(!pids.has(identifier(v)))throw Error('project reference');return v};
 o.tasks=array(a.tasks,500,x=>({id:identifier(x.id),projectId:projectRef(x.projectId),title:text(x.title,200),status:enumValue(x.status,Object.keys(statusLabels)),due:date(x.due),description:string(x.description,1000),priority:enumValue(x.priority===undefined?'normal':x.priority,Object.keys(priorities)),dependsOn:dependencyIds(x.dependsOn),estimateMinutes:optionalEstimate(x.estimateMinutes),completedAt:optionalCompleted(x.completedAt,x.status==='done'),...(x.resolution===undefined?{}:{resolution:validateResolution(x.resolution)})}));
 if(o.tasks.some(t=>t.status==='done'&&isCancelled(t)))throw Error('cancelled completion');checkGraph(o.tasks);
 const byTask=new Map(o.tasks.map(t=>[t.id,t]));const taskRef=(v,pid)=>{if(v===undefined||v===null)return null;const t=byTask.get(identifier(v));if(!t||t.projectId!==pid)throw Error('task reference');return v};
 o.inbox=array(a.inbox,200,x=>({id:identifier(x.id),title:text(x.title,240)}));
 o.plans=array(a.plans,500,x=>({id:identifier(x.id),projectId:projectRef(x.projectId,true),title:text(x.title,200),date:date(x.date)||(()=>{throw Error('date')})(),done:bool(x.done)}));
 o.sessions=array(a.sessions,1000,x=>({id:identifier(x.id),projectId:projectRef(x.projectId,true),title:string(x.title,110),taskId:taskRef(x.taskId,x.projectId),taskTitle:x.taskTitle===undefined?'':string(x.taskTitle,200),source:enumValue(x.source===undefined?'timer':x.source,['timer','manual']),finishedAt:timestamp(x.finishedAt),elapsedMs:integer(x.elapsedMs,1,7_200_000)}));
 o.timer=a.timer===null?null:(()=>{
  const t=object(a.timer),duration=integer(t.duration,1,120),projectId=projectRef(t.projectId,true),timerTaskId=taskRef(t.taskId,projectId),timerTask=byTask.get(timerTaskId);if(timerTask&&(timerTask.status==='done'||isCancelled(timerTask)||timerTask.dependsOn.some(x=>byTask.get(x)?.status!=='done')))throw Error('invalid active timer task');
  return {id:identifier(t.id),duration,projectId,title:string(t.title,110),taskId:timerTaskId,taskTitle:t.taskTitle===undefined?'':string(t.taskTitle,200),remaining:integer(t.remaining,0,duration*60000),running:bool(t.running),startedAt:Math.min(now(),timestamp(t.startedAt))}
 })();
 o.selected=a.selected===null?null:projectRef(a.selected);
 o.reviews=array(a.reviews===undefined?[]:a.reviews,260,r=>({id:identifier(r.id),week:reviewDate(r.week),wins:string(r.wins,2000),friction:string(r.friction,2000),next:string(r.next,2000),updatedAt:timestamp(r.updatedAt)}));if(new Set(o.reviews.map(r=>r.week)).size!==o.reviews.length)throw Error('duplicate week');o.oneTaskId=a.oneTaskId===undefined||a.oneTaskId===null?null:identifier(a.oneTaskId);if(o.oneTaskId!==null&&!byTask.has(o.oneTaskId))throw Error('one task reference');o.view=enumValue(a.view,views);o.extras=validateExtras(a.extras,pids,o.tasks);return o
}
function load(){
 try{const raw=localStorage.getItem(KEY);expectedRaw=raw;if(raw)state=validate(raw)}
 catch{available=false;damaged=true;warn(T('Сохранённые данные повреждены или недоступны. Работай в этой вкладке или восстанови проверенную копию JSON. Старые данные не будут перезаписаны без явного восстановления.','Saved data is damaged or unavailable. Work in this tab or restore a valid JSON backup. Old data will not be overwritten without explicit restore.'))}
}
function persist(){
 if(!available)return;
 try{const raw=JSON.stringify(state);if(new TextEncoder().encode(raw).length>2_500_000)throw Error('size');const before=localStorage.getItem(KEY);if(before!==expectedRaw){available=false;warn(T('Другой экземпляр Studio изменил данные. Скачай резервную копию этой вкладки, прежде чем обновить её. Ничего не перезаписано.','Another Studio tab changed the data. Export this tab’s backup before reloading. Nothing was overwritten.'));return}rememberPrevious(before,state);localStorage.setItem(KEY,raw);expectedRaw=raw;v25Usage()}
 catch{available=false;warn(T('Браузер не смог сохранить изменения. Они доступны в этой вкладке; скачай резервную копию JSON.','The browser could not save changes. They remain in this tab; download a JSON backup.'))}
}
function commit(s){persist();render();if(s)message(available?s:T('Изменения только в этой вкладке. Скачай резервную копию.','Changes are in this tab only. Export a backup.'),!available)}
function findProject(pid){return state.projects.find(p=>p.id===pid)||null}
function findTask(tid){return state.tasks.find(x=>x.id===tid)||null}
function requireLimit(arr,max){if(arr.length>=max)throw Error(T('Достигнут лимит записей','Record limit reached'))}
const confirmReset=s=>window.confirm(s);
function makeTask(pid,title,status='planned',due='',description='',priority='normal',estimateMinutes=null){requireLimit(state.tasks,500);const task={id:id(),projectId:pid,title:text(title,200),status:enumValue(status,Object.keys(statusLabels)),due:date(due),description:string(description,1000),priority:enumValue(priority,Object.keys(priorities)),estimateMinutes:optionalEstimate(estimateMinutes),dependsOn:[],completedAt:status==='done'?now():null};state.tasks.push(task);return task}
const templateContent={
 creator:{tasks:[T('Собрать факты и примеры','Collect facts and examples'),T('Создать черновик','Create draft'),T('Проверить и доработать','Review and revise'),T('Подготовить публикацию','Prepare publication')],check:[T('Определить аудиторию и формат','Define audience and format'),T('Проверить источники','Verify sources'),T('Проверить финальный материал','Check final material')],notes:T('# Идея\n\n## Для кого\n\n## Формат и цель\n\n## Следующий шаг','# Idea\n\n## Audience\n\n## Format and goal\n\n## Next step')},
 freelancer:{tasks:[T('Уточнить требования','Clarify requirements'),T('Согласовать объём работ','Agree scope'),T('Подготовить первый результат','Prepare first result'),T('Передать материалы','Deliver materials')],check:[T('Ожидаемый результат определён','Expected outcome defined'),T('Срок согласован','Deadline agreed'),T('Результат проверен','Outcome checked')],notes:T('# Задача\n\n## Результат\n\n## Ограничения\n\n## Вопросы','# Brief\n\n## Outcome\n\n## Constraints\n\n## Questions')},
 student:{tasks:[T('Определить цель обучения','Define learning goal'),T('Собрать материалы','Gather materials'),T('Выполнить практику','Complete practice'),T('Повторить и проверить','Review and verify')],check:[T('Источники проверены','Sources checked'),T('Конспект готов','Notes ready'),T('Проверка знаний пройдена','Knowledge check complete')],notes:T('# Тема\n\n## Цель\n\n## Ключевые идеи\n\n## Что проверить','# Topic\n\n## Goal\n\n## Key ideas\n\n## What to verify')}
};
function createProject(title,template='blank',deadline=''){
 requireLimit(state.projects,100);let p={id:id(),title:text(title,110),status:'active',deadline:date(deadline),template:enumValue(template,Object.keys(presets)),notes:'',checklist:[],materials:[],milestones:[]};
 const t=templateContent[template];if(t){if(state.tasks.length+t.tasks.length>500)throw Error(T('Лимит задач','Task limit'));p.notes=t.notes;p.checklist=t.check.map(title=>({id:id(),title,done:false}));}
 state.projects.push(p);if(t)t.tasks.forEach(title=>makeTask(p.id,title));
 state.selected=p.id;state.view='detail';return p
}
function deleteProject(p){if(!confirmReset(T('Удалить проект, его задачи, материалы и планы? История завершённых фокус-сессий сохранится.','Delete this project, its tasks, materials and plans? Completed focus history remains.')))return;
 try{trashEntity('project',p)}catch(e){message(e.message,true);return}
 detachExtras(new Set(state.tasks.filter(t=>t.projectId===p.id).map(t=>t.id)),p.id);
 if(state.timer?.projectId===p.id){state.timer.projectId=null;state.timer.taskId=null}if(findTask(state.oneTaskId)?.projectId===p.id)state.oneTaskId=null;
 state.projects=state.projects.filter(x=>x.id!==p.id);state.tasks=state.tasks.filter(x=>x.projectId!==p.id);state.plans=state.plans.filter(x=>x.projectId!==p.id);state.sessions.forEach(x=>{if(x.projectId===p.id){x.projectId=null;x.taskId=null}});
 if(state.selected===p.id)state.selected=state.projects[0]?.id||null;state.view='projects';commit(T('Проект удалён','Project deleted'))
}
function setView(view){if(!views.includes(view))return;state.view=view;persist();render();message('');window.scrollTo(0,0)}
function openProject(pid){state.selected=pid;state.view='detail';persist();render();window.scrollTo(0,0)}
function projectOptions(optional=false){return [...(optional?[[ '',T('Без проекта','No project')]]:[]),...state.projects.map(p=>[p.id,p.title])]}
function getSelected(){return findProject(state.selected)||state.projects[0]||null}
function removeTask(t){const links=state.tasks.filter(x=>x.dependsOn.includes(t.id));if(!confirmReset(T('Удалить задачу? История времени сохранится.','Delete task? Time history is retained.')+(links.length?' '+T('Будут сняты зависимости: ','Dependencies removed: ')+links.length:'')))return;try{trashEntity('task',t)}catch(e){message(e.message,true);return}detachExtras(new Set([t.id]));state.tasks=state.tasks.filter(x=>x.id!==t.id);for(const x of links)x.dependsOn=x.dependsOn.filter(v=>v!==t.id);if(state.timer?.taskId===t.id)state.timer.taskId=null;for(const x of state.sessions)if(x.taskId===t.id)x.taskId=null;if(state.oneTaskId===t.id)state.oneTaskId=null;commit(T('Задача удалена','Task deleted'))}
function statusControl(t){return label(T('Статус','Status'),select('status',Object.entries(statusLabels),t.status,{disabled:isCancelled(t),onchange:e=>{try{changeTask(t,{status:e.target.value});commit(T('Статус обновлён','Status updated'))}catch(err){e.target.value=t.status;message(err.message,true)}}}))}

function makeProjectForm(onDone=null){return form([label(T('Название проекта','Project name'),input('title','',{required:true,maxlength:110,placeholder:T('Например: серия материалов','e.g. Content series')}),true),label(T('Стартовый шаблон','Starter template'),select('template',Object.entries(presets),'blank')),label(T('Срок','Deadline'),input('deadline','',{type:'date'})),submit(T('Создать проект','Create project'),{class:'button primary wide'})],fd=>{createProject(fd.get('title'),fd.get('template'),fd.get('deadline'));commit(T('Проект создан','Project created'));onDone?.();window.scrollTo(0,0)})}
function projectCard(p){const tasks=state.tasks.filter(x=>x.projectId===p.id&&!isCancelled(x)),done=tasks.filter(x=>x.status==='done').length;
 return el('article',{class:'project-card'+(state.selected===p.id?' selected':''),'data-project-search':norm([p.title,p.notes,projectLabels[p.status],...tasks.map(x=>x.title)].join(' '))},el('div',{class:'badges'},badge(projectLabels[p.status],p.status==='done'?'done':''),badge(p.template==='blank'?T('Без шаблона','Blank'):presets[p.template])),el('h3',null,p.title),el('p',{class:'mono'+(p.status!=='done'&&p.deadline&&p.deadline<today()?' due-late':'')},(p.deadline&&p.status!=='done'&&p.deadline<today()?T('Просрочен · ','Overdue · '):'')+displayDate(p.deadline)),el('p',{class:'muted'},T('Выполнено задач: ','Tasks complete: ')+done+' / '+tasks.length+' · '+Math.round(tasks.length?done/tasks.length*100:0)+'%'),el('progress',{value:done,max:Math.max(1,tasks.length),'aria-label':T('Прогресс проекта','Project progress')}),button(T('Открыть проект ↗','Open project ↗'),'dark',()=>openProject(p.id),{'data-project-open':p.id}))
}
const norm=s=>String(s||'').toLocaleLowerCase().replace(/ё/g,'е').normalize('NFKC').trim();
function searchNow(){const q=norm(search);for(const n of $$('[data-project-search],[data-task-search],[data-inbox-search]')){const value=n.dataset.projectSearch??n.dataset.taskSearch??n.dataset.inboxSearch;n.hidden=!!q&&!value.includes(q)}for(const lane of $$('.lane')){const cards=$$('.task-card',lane).filter(n=>!n.hidden);$('.lane-count',lane).textContent=String(cards.length);const emptyN=$('.lane-empty',lane);emptyN.hidden=cards.length>0}}
/* v26: framework-agnostic dnd-kit, lazy loaded only by the board. The status select is always available. */
let v26DragManager=null,v26DragGhost=null,v26DragLoad=null;
function v26ClearDrag(grid){
 grid?.querySelectorAll('.drop-ready,.drag-source').forEach(n=>n.classList.remove('drop-ready','drag-source'));
 v26DragGhost?.remove();v26DragGhost=null;
}
function v26DisposeDrag(){
 v26ClearDrag($('.kanban'));v26DragManager?.destroy();v26DragManager=null;
}
function v26MoveTask(cardId,stage,previous,grid){
 if(!grid.isConnected)return false;const t=findTask(cardId);
 if(!t||t.status!==previous||isCancelled(t)||!Object.hasOwn(statusLabels,stage)||stage===previous)return false;
 try{changeTask(t,{status:stage});commit(T('Задача перенесена: ','Task moved: ')+statusLabels[stage]);
  const card=$$('.task-card').find(c=>c.dataset.taskId===cardId);card?.querySelector('select')?.focus({preventScroll:true});
  return true;
 }catch(err){message(err.message,true);return false}
}
async function v26SetupDrag(grid){
 try{
  const {DragDropManager,Draggable,Droppable,PointerSensor,KeyboardSensor,AutoScroller,Rectangle}=await (v26DragLoad??=import('/studio/assets/dnd-kit-dom-0.5.4-956829fe4a1c.js'));
  if(!grid.isConnected)return;
  const manager=new DragDropManager({plugins:[AutoScroller],sensors:[PointerSensor,KeyboardSensor]});v26DragManager=manager;
  const lanes=$$('.lane',grid),cards=$$('.task-card',grid);
  for(const lane of lanes)new Droppable({id:'lane-'+lane.dataset.lane,element:lane,data:{stage:lane.dataset.lane}},manager);
  for(const card of cards){const handle=$('[data-drag-handle]',card);handle.hidden=false;new Draggable({id:'task-'+card.dataset.taskId,element:card,handle,data:{taskId:card.dataset.taskId,stage:card.closest('.lane').dataset.lane}},manager)}
  let origin=null;
  manager.monitor.addEventListener('dragstart',({operation})=>{
   const card=operation.source?.element;if(!card)return;
   card.classList.add('drag-source');const r=card.getBoundingClientRect();origin={x:r.left+Math.min(r.width*.25,56),y:r.top+10,left:r.left,top:r.top,width:r.width,height:r.height,startX:operation.position.current.x,startY:operation.position.current.y};manager.dragOperation.shape=new Rectangle(r.left,r.top,r.width,r.height);
   v26DragGhost=el('div',{class:'v26-drag-ghost',role:'status','aria-live':'polite'},'↔  '+card.querySelector('h3').textContent);document.body.append(v26DragGhost);
   v26DragGhost.style.left=origin.x+'px';v26DragGhost.style.top=origin.y+'px';
  });
  manager.monitor.addEventListener('dragmove',({operation})=>{if(v26DragGhost&&origin){const x=operation.position.current.x-origin.startX,y=operation.position.current.y-origin.startY;manager.dragOperation.shape=new Rectangle(origin.left+x,origin.top+y,origin.width,origin.height);v26DragGhost.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`}});
  manager.monitor.addEventListener('dragover',({operation})=>{lanes.forEach(lane=>lane.classList.toggle('drop-ready',lane===operation.target?.element));});
  manager.monitor.addEventListener('dragend',({operation,canceled,nativeEvent})=>{
   const src=operation.source?.data,stage=operation.target?.data?.stage,lane=operation.target?.element;
   const r=lane?.getBoundingClientRect();const pointer=Number.isFinite(nativeEvent?.clientX)&&Number.isFinite(nativeEvent?.clientY)&&nativeEvent?.type?.startsWith('pointer');
   const outside=pointer&&r&&(nativeEvent.clientX<r.left||nativeEvent.clientX>r.right||nativeEvent.clientY<r.top||nativeEvent.clientY>r.bottom);
   v26ClearDrag(grid);origin=null;
   if(!canceled&&!outside&&src&&stage&&stage!==src.stage){setTimeout(()=>v26MoveTask(src.taskId,stage,src.stage,grid),0)}
  });
 }catch{v26DragLoad=null;v26DisposeDrag();}
}
function projectBoard(){
 const wrapper=panel();wrapper.classList.add('gap');
 const projectFilter=select('boardFilter',[[ 'all',T('Все проекты','All projects')],...projectOptions()],boardFilter,{onchange:e=>{boardFilter=e.target.value;render()}});
 wrapper.append(el('div',{class:'kanban-head'},el('div',null,el('span',{class:'kicker'},'CONTENT / PIPELINE'),el('h2',null,T('Задачи по этапам','Task pipeline')),el('p',{class:'muted'},T('Перетащи задачу за ручку в новый этап или выбери статус из списка.','Drag a task by its handle into a different stage, or choose its status from the list.'))),label(T('Проект','Project'),projectFilter)));
 const grid=el('div',{class:'kanban'});
 for(const key of Object.keys(statusLabels)){
  const lane=el('section',{class:'lane','data-lane':key},el('div',{class:'lane-head'},statusLabels[key],el('span',{class:'lane-count'},'0')));
  for(const task of state.tasks.filter(x=>!isCancelled(x)&&x.status===key&&(boardFilter==='all'||x.projectId===boardFilter))){
   const p=findProject(task.projectId);if(!p)continue;
   lane.append(el('article',{class:'task-card','data-task-search':norm(task.title+' '+task.description+' '+p.title),'data-task-id':task.id},el('div',{class:'v26-task-top'},el('span',{class:'mono'},p.title),el('button',{class:'v26-drag-handle',type:'button','data-drag-handle':'1',hidden:true,'aria-label':T('Переместить задачу: ','Move task: ')+task.title,title:T('Перетащи; клавиатура: пробел, стрелки, Esc','Drag; keyboard: Space, arrows, Esc')},'⠿')),el('h3',null,task.title),el('div',{class:'badges'},badge(displayDate(task.due),task.due&&task.due<today()&&task.status!=='done'?'late':''),blockedBadge(task),priorityBadge(task)),statusControl(task),button(T('Карточка проекта ↗','Project card ↗'),'secondary',()=>openProject(p.id))))
  }
  lane.append(el('p',{class:'lane-empty'},T('Нет задач','No tasks')));grid.append(lane)
 }
 wrapper.append(grid);queueMicrotask(()=>v26SetupDrag(grid));return wrapper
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
 const metrics=el('div',{class:'metrics'},...[[state.projects.length,T(gtPluralRU(state.projects.length,"Проект","Проекта","Проектов"),'Projects')],[state.tasks.filter(isOpen).length,T(gtPluralRU(state.tasks.filter(isOpen).length,"Открытая задача","Открытые задачи","Открытых задач"),'Open tasks')],[state.inbox.length,T(gtPluralRU(state.inbox.length,"Идея во входящих","Идеи во входящих","Идей во входящих"),'Inbox ideas')]].map(([n,label])=>el('div',{class:'metric'},el('strong',null,n),el('span',null,label))));
 const searchCtl=input('search',search,{type:'search',placeholder:T('Проекты, задачи, идеи…','Projects, tasks, ideas…'),maxlength:100,oninput:e=>{search=e.target.value;searchNow()}});
 const left=panel(heading(T('Мои проекты','My projects'),'',state.projects.length?button(T('＋ Проект','＋ Project'),'primary',()=>openQuick('project')):null),label(T('Поиск по рабочей среде','Search workspace'),searchCtl));
 const list=el('div',{class:'project-list'},state.projects.map(projectCard));left.append(state.projects.length?list:empty(T('Пока нет проектов. Создай первый из формы справа или перенеси идею из входящих.','No projects yet. Create one using the form or turn an inbox idea into a project.')));
 const create=panel(heading(T('Новый проект','New project'),T('Creator, Freelancer и Student добавляют только стартовые задачи и чек-лист.','Creator, Freelancer and Student add only starter tasks and a checklist.')),makeProjectForm());
 let layout=el('div',{class:'project-top'+(state.projects.length?' has-projects':'')},left);if(state.projects.length){layout.append(el('details',{class:'create-project-disclosure panel'},el('summary',null,el('span',null,T('Создать проект из шаблона','Create from a template')),el('b',null,'+')),el('p',{class:'muted'},T('Или начни пустой проект.','Or start with a blank project.')),makeProjectForm()))}else layout.append(create);app.append(metrics,layout);searchNow()
}
function inboxPanel(){
 const inbox=panel(heading(T('Быстрый захват','Quick capture'),T('Входящие — место для мысли до решения, что с ней делать.','Inbox is a place for a thought before deciding what to do.')),form([label(T('Идея или задача','Idea or task'),input('title','',{required:true,maxlength:240,placeholder:T('Что пришло в голову?','What just came to mind?')}),true),submit(T('Добавить во входящие','Capture idea'),{class:'button primary wide'})],fd=>{requireLimit(state.inbox,200);state.inbox.push({id:id(),title:text(fd.get('title'),240)});commit(T('Идея сохранена','Idea captured'))}));
 inbox.append(state.inbox.length?el('ul',{class:'entry-list'},state.inbox.map(inboxCard)):empty(T('Входящие пусты.','Inbox is empty.')));
 return inbox
}
function journeysPanel(){return el('aside',{class:'journeys-preview'},el('div',null,el('span',{class:'kicker'},'STUDIO / JOURNEYS'),el('h3',null,'Journeys · '+T('скоро','coming soon')),el('p',null,T('Готовые путешествия от идеи до результата, связывающие инструменты экосистемы.','Guided journeys from idea to result, connecting ecosystem tools.'))),el('div',null,badge(T('Платная функция · сервер ещё не подключён','Paid feature · server not connected')),el('p',null,T('Одна дата или бюджет → предварительный просмотр изменений связанных проектов → подтверждение. Платный доступ проверяется сервером.','One date or budget → preview updates to linked projects → confirm. Paid access is server-verified.')),el('a',{href:'/id/'+L+'/'},T('Управление доступом в GinToks ID ↗','Access management in GinToks ID ↗'))))}
function taskEditor(t){
 const candidates=state.tasks.filter(x=>x.projectId===t.projectId&&x.id!==t.id);
 const dependencies=el('fieldset',{class:'dependency-field wide'},el('legend',null,T('Зависит от задач','Depends on tasks')),candidates.length?el('div',{class:'dependency-options'},candidates.map(x=>el('label',{class:'dependency-choice'},el('input',{type:'checkbox',name:'dependsOn',value:x.id,checked:t.dependsOn.includes(x.id)}),el('span',null,x.title),badge(statusLabels[x.status],x.status==='done'?'done':'')))):el('p',{class:'muted'},T('Добавь другие задачи проекта, чтобы настроить зависимость.','Add other project tasks to set a dependency.')));
 const save=form([label(T('Название','Title'),input('title',t.title,{required:true,maxlength:200}),true),label(T('Этап','Stage'),select('status',Object.entries(statusLabels),t.status)),label(T('Срок','Due date'),input('due',t.due,{type:'date'})),label(T('Приоритет','Priority'),select('priority',Object.entries(priorities),t.priority||'normal')),label(T('План, минут','Estimate, minutes'),input('estimate',t.estimateMinutes??'',{type:'number',min:1,max:10080,step:1,placeholder:'—'})),dependencies,label(T('Описание','Description'),el('textarea',{name:'description',maxlength:1000,rows:2},t.description),true),submit(T('Сохранить задачу','Save task')),button(T('Удалить','Delete'),'danger',()=>removeTask(t))],fd=>{changeTask(t,{title:text(fd.get('title'),200),status:enumValue(fd.get('status'),Object.keys(statusLabels)),due:date(fd.get('due')),description:string(fd.get('description'),1000),priority:enumValue(fd.get('priority'),Object.keys(priorities)),estimateMinutes:readEstimate(fd.get('estimate')),dependsOn:dependencyIds(fd.getAll('dependsOn'))});commit(T('Задача сохранена','Task saved'))});
 const delay=el('div',{class:'v22-delay-preview wide',role:'status'});save.append(delay);const dueField=$('[name=due]',save);dueField.addEventListener('input',()=>{delay.replaceChildren();let v=dueField.value;if(v===t.due)return;const impacted=impactFor(t);delay.append(el('p',null,T('Предпросмотр срока: ','Deadline preview: ')+displayDate(t.due)+' → '+displayDate(v)),el('p',null,impacted.length+' '+T(gtPluralRU(impacted.length,"зависимая открытая задача. Её срок не меняется.","зависимые открытые задачи. Их сроки не меняются.","зависимых открытых задач. Их сроки не меняются."),'open dependent tasks. Their deadlines stay unchanged.')));if(v)for(const x of impacted.filter(x=>x.due&&x.due<v))delay.append(el('div',{class:'notice warning'},T('Срок зависимой задачи раньше нового: ','Dependent task due before proposed deadline: ')+x.title))});
 return el('details',{class:'task-edit','data-task-editor':t.id},el('summary',null,el('span',null,t.title),el('div',{class:'badges'},blockedBadge(t),priorityBadge(t),badge(statusLabels[t.status],t.status==='done'?'done':t.status==='doing'?'progress':t.status))),resolutionSummary(t),isOpen(t)&&t.due&&t.due<today()?button(T('Разобрать просрочку','Resolve overdue'),'secondary',()=>triageEditor(t)):null,dependencyInfo(t),dependencyImpact(t),taskTime(t),actions(button(T('Одна задача','One task'),'secondary',()=>openOne(t),{disabled:!canWork(t)}),button(T('Записать время','Log time'),'secondary',()=>manualTime(t))),save)
}
function projectTaskPanel(p){
 const tasks=state.tasks.filter(x=>x.projectId===p.id);
 const f=form([label(T('Задача','Task'),input('title','',{required:true,maxlength:200}),true),label(T('Этап','Stage'),select('status',Object.entries(statusLabels),'planned')),label(T('Срок','Due date'),input('due','',{type:'date'})),label(T('Приоритет','Priority'),select('priority',Object.entries(priorities),'normal')),label(T('План, минут','Estimate, minutes'),input('estimate','',{type:'number',min:1,max:10080,step:1})),label(T('Описание (необязательно)','Description (optional)'),input('description','',{maxlength:1000}),true),submit(T('Добавить задачу','Add task'),{class:'button primary wide'})],fd=>{makeTask(p.id,fd.get('title'),fd.get('status'),fd.get('due'),fd.get('description'),fd.get('priority'),readEstimate(fd.get('estimate')));commit(T('Задача добавлена','Task added'))});
 const box=panel(heading(T('Задачи проекта','Project tasks'),T('Подробности, сроки и этапы — в раскрывающейся карточке.','Details, due dates and stages are inside each expandable card.')),el('details',{class:'task-create-disclosure',open:!tasks.length},el('summary',null,el('span',null,T('Добавить задачу','Add task')),el('b',null,'+')),f));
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
 area.addEventListener('input',()=>{p.notes=area.value;persist();const parsed=notesPreview(p.notes);preview.replaceChildren(...parsed.childNodes);message(available?T('Заметки сохранены локально','Notes saved locally'):T('Заметки только в этой вкладке','Notes remain in this tab only'),!available)});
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
 const all=state.tasks.filter(t=>t.projectId===p.id&&!isCancelled(t)),done=all.filter(t=>t.status==='done').length,checked=p.checklist.filter(c=>c.done).length;
 app.append(el('div',{class:'detail-head'},el('div',null,button(T('← Все проекты','← All projects'),'quiet',()=>setView('projects')),el('p',{class:'kicker'},'PROJECT / CARD'),el('h2',null,p.title)),picker),
 el('div',{class:'summary-grid'},el('article',{class:'summary-item'},el('span',{class:'muted'},T('Задачи','Tasks')),el('strong',null,done+' / '+all.length),el('progress',{value:done,max:Math.max(1,all.length),'aria-label':T('Задачи','Tasks')})),el('article',{class:'summary-item'},el('span',{class:'muted'},T('Чек-лист результата','Outcome checklist')),el('strong',null,checked+' / '+p.checklist.length),el('progress',{value:checked,max:Math.max(1,p.checklist.length),'aria-label':T('Чек-лист','Checklist')})),el('article',{class:'summary-item'},el('span',{class:'muted'},T('Срок проекта','Project deadline')),el('strong',{class:p.deadline&&p.deadline<today()&&p.status!=='done'?'due-late':''},displayDate(p.deadline)),button(T('Фокус по проекту ↗','Focus on project ↗'),'quiet',()=>setView('focus')))));
 const edit=panel(heading(T('Паспорт проекта','Project summary')),form([label(T('Название','Title'),input('title',p.title,{required:true,maxlength:110}),true),label(T('Статус','Status'),select('status',Object.entries(projectLabels),p.status)),label(T('Срок','Deadline'),input('deadline',p.deadline,{type:'date'})),submit(T('Сохранить проект','Save project')),button(T('Удалить проект','Delete project'),'danger',()=>deleteProject(p))],fd=>{p.title=text(fd.get('title'),110);p.status=enumValue(fd.get('status'),Object.keys(projectLabels));p.deadline=date(fd.get('deadline'));commit(T('Проект сохранён','Project saved'))}));
 const share=panel(heading(T('Поделиться результатом','Share the result'),T('Скачай отдельный проект, а не весь кабинет. Перед экспортом проверяй, что он не содержит чувствительных данных.','Download the selected project, not the whole workspace. Check that it contains no sensitive information before exporting.')),actions(button(T('Markdown ↓','Markdown ↓'),'secondary',()=>exportProject(p,'md')),button(T('Автономная HTML ↓','Standalone HTML ↓'),'dark',()=>exportProject(p,'html'))),el('p',{class:'muted'},'Made with GinToks'));
 const report=v25Report(p),mindMap=v25MindMap(p),taskPanel=projectTaskPanel(p),milestones=milestonePanel(p),checkPanel=checklistPanel(p),timePanel=projectTimePanel(p),notes=notesPanel(p),material=materialsPanel(p);
 for(const [section,key]of [[report,'report'],[mindMap,'map'],[taskPanel,'tasks'],[milestones,'milestones'],[checkPanel,'checklist'],[timePanel,'time'],[notes,'notes'],[material,'materials'],[edit,'settings'],[share,'share']]){section.id='project-section-'+key;section.classList.add('project-section');section.tabIndex=-1}
 const jumps=el('nav',{class:'project-jumps','aria-label':T('Разделы проекта','Project sections')},...[[ 'tasks',T('Задачи','Tasks')],['milestones',T('Вехи','Milestones')],['checklist',T('Чек-лист','Checklist')],['time',T('Время','Time')],['report',T('Отчёт','Report')],['map',T('Карта','Map')],['notes',T('Заметки','Notes')],['materials',T('Материалы','Materials')],['settings',T('Паспорт','Summary')],['share',T('Экспорт','Export')]].map(([key,title])=>button(title,'secondary',()=>{const target=$('#project-section-'+key);target?.focus({preventScroll:true});target?.scrollIntoView({block:'start',behavior:'instant'})},{'data-project-jump':key})));
 app.append(resumePanel(p),jumps,el('div',{class:'detail-grid'},el('div',{class:'stack'},taskPanel,milestones,checkPanel),el('div',{class:'stack'},timePanel,report,mindMap,notes,material,edit,share,resourcePanel())))
}
function timerRemaining(t){return Math.max(0,Math.round(t.remaining-(t.running?Math.max(0,now()-t.startedAt):0)))}
function completeTimer(announce=true){
 const t=state.timer;if(!t)return;
 const elapsed=Math.max(0,t.duration*60000-timerRemaining(t));
 if(elapsed>0&&!state.sessions.some(s=>s.id===t.id)){
  if(state.sessions.length>=1000){state.timer=null;persist();render();message(T('Лимит истории. Сессия не добавлена; перед следующей работой скачай копию и освободи место.','Session history limit reached. This session was not added; back up and free space before the next timer.'),true);return}
  state.sessions.push({id:t.id,projectId:t.projectId,title:t.title,taskId:t.taskId,taskTitle:t.taskTitle,source:'timer',finishedAt:now(),elapsedMs:Math.round(elapsed)})
 }
 state.timer=null;persist();if(announce){render();message(T('Время таймера записано','Timer time logged'))}
}
function startTimer(fd){
 if(state.timer)return;
 requireLimit(state.sessions,1000);
 const duration=integer(Number(fd.get('duration')),1,120),pid=fd.get('project'),p=pid?findProject(pid):null;
 if(pid&&!p)throw Error(T('Проект не найден','Project not found'));
 const taskId=fd.get('task')||null,t=taskId?findTask(taskId):null;if(taskId&&(!t||t.projectId!==p?.id||!canWork(t)))throw Error(T('Задача недоступна для фокуса','Task unavailable for focus'));state.timer={id:id(),duration,projectId:p?.id||null,title:p?.title||T('Без проекта','No project'),taskId:t?.id||null,taskTitle:t?.title||'',remaining:duration*60000,running:true,startedAt:now()};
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
function timerPanel(compact=false){
 const box=panel(heading(T('Фокус-сессия','Focus session'),T('Один таймер. Уведомления не обещаются, когда браузер закрыт. В историю попадает учтённое время таймера, а не проверенные часы работы.','One timer. No promised notifications while the browser is closed. History records timer time, not verified work hours.')));
 if(state.timer){
  const t=state.timer,clock=el('span',{id:'timer-clock',class:'timer-clock',role:'timer','aria-label':T('Оставшееся время','Time remaining')},'00:00'),status=el('p',{id:'timer-status'},t.running?T('В работе','Running'):T('На паузе','Paused'));
  const box2=el('div',{class:'timer-box'},el('span',{class:'kicker'},'FOCUS / '+t.duration+' MIN'),clock,status,el('p',null,t.title+(t.taskTitle?' · '+t.taskTitle:'')),actions(button(t.running?T('Пауза','Pause'):T('Продолжить','Resume'),'primary',pauseResume,{id:'timer-toggle'}),button(T('Завершить и записать','Finish & log'),'secondary',()=>completeTimer(true),{id:'timer-finish'}),button(T('Сброс','Reset'),'danger',resetTimer,{id:'timer-reset'})));box.append(box2)
 }else{
  box.append(el('div',{class:'timer-box'},el('span',{class:'kicker'},'READY / 25 MIN'),el('span',{class:'timer-clock'},'25:00'),el('p',null,T('Выбери длительность или начни с 25 минут.','Choose a duration or begin with 25 minutes.'))),
   timerStartForm())
 }
 if(compact)return box;
 const sessions=state.sessions.slice().sort((a,b)=>b.finishedAt-a.finishedAt),msToday=sessions.filter(x=>localDate(new Date(x.finishedAt))===today()).reduce((a,b)=>a+b.elapsedMs,0);
 box.append(el('div',{class:'gap'},el('h3',null,T('Сегодня учтено','Today logged')),el('p',{class:'muted'},elapsedText(msToday)+' · '+sessions.filter(x=>localDate(new Date(x.finishedAt))===today()).length+' '+T(gtPluralRU(sessions.filter(x=>localDate(new Date(x.finishedAt))===today()).length,"сессия","сессии","сессий"),'sessions'))));
 const log=el('div',{class:'log-list gap'});for(const s of sessions.slice(0,100)){
  log.append(el('div',{class:'log-row'},el('div',null,el('strong',null,(s.title||T('Без проекта','No project'))+(s.taskTitle?' · '+s.taskTitle:'')),el('p',{class:'mono'},new Date(s.finishedAt).toLocaleString(L)+' · '+elapsedText(s.elapsedMs)+' · '+(s.source==='manual'?T('Вручную','Manual'):T('Таймер','Timer')))),button('×','danger',()=>{if(confirmReset(T('Удалить эту запись таймера?','Delete this timer entry?'))){state.sessions=state.sessions.filter(x=>x.id!==s.id);commit(T('Запись удалена','Entry deleted'))}},{'aria-label':T('Удалить запись таймера','Delete timer entry')})))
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
   items.append(el('div',{class:'day-item','data-plan-id':plan.id},check,el('span',{class:plan.done?'checked':''},plan.title,proj?' · '+proj.title:''),button('↗','secondary',()=>editPlan(plan),{'aria-label':T('Изменить действие','Edit action')}),button('×','danger',()=>{if(confirmReset(T('Удалить действие?','Delete action?'))){state.plans=state.plans.filter(x=>x.id!==plan.id);commit(T('Действие удалено','Action deleted'))}},{'aria-label':T('Удалить действие','Delete action')})))
  }
  for(const project of state.projects.filter(p=>p.deadline===day&&p.status!=='done'))items.append(el('div',{class:'day-task project-due'},T('Проект: ','Project: '),button(project.title,'quiet',()=>openProject(project.id))));
  for(const project of state.projects.filter(p=>p.status!=='done'))for(const m of project.milestones.filter(m=>m.due===day&&!m.done))items.append(el('div',{class:'day-task'},T('Этап: ','Milestone: '),button(m.title,'quiet',()=>openProject(project.id))));
  for(const task of state.tasks.filter(x=>x.due===day&&isOpen(x))){const p=findProject(task.projectId);items.append(el('div',{class:'day-task'},T('Срок: ','Due: '),el('strong',null,task.title),p?' · '+p.title:''))}
  if(!items.childNodes.length)items.append(el('p',{class:'muted'},'—'));pday.append(items);list.append(pday)
 }
 b.append(list);
 b.append(form([label(T('Действие','Action'),input('title','',{required:true,maxlength:200}),true),label(T('Дата','Date'),input('date',today()>=week&&today()<=addDays(week,6)?today():week,{type:'date',required:true})),label(T('Проект (необязательно)','Project (optional)'),select('project',projectOptions(true),getSelected()?.id||'')),submit(T('Добавить в неделю','Add to week'),{class:'button primary wide'})],fd=>{
  requireLimit(state.plans,500);const d=date(fd.get('date'));if(!d)throw Error(T('Укажи дату','Choose a date'));const p=fd.get('project')?findProject(fd.get('project')):null;state.plans.push({id:id(),projectId:p?.id||null,title:text(fd.get('title'),200),date:d,done:false});week=weekMonday(dayObject(d));commit(T('Действие добавлено','Action added'))
 }));return b
}
function renderFocus(){app.append(planTabs(),panel(button(T('Умный перенос','Smart carryover'),'primary',()=>v25CarryDialog(realDay),{'data-v25-carry':'1'})),realDayPanel(),el('div',{class:'focus-grid'},timerPanel(),weekPanel()))}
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
 tasks.forEach(t=>{a.push('- ['+(t.status==='done'?'x':' ')+'] '+escapeMD(t.title)+' — '+(isCancelled(t)?T('Отменено','Cancelled'):statusLabels[t.status])+' · '+T('Приоритет: ','Priority: ')+priorities[t.priority||'normal']+(t.due?' · '+t.due:'')+(t.description?'\n  '+escapeMD(t.description).replace(/\n/g,'\n  '):'')+'\n  '+escapeMD(taskExportMeta(t)))});
 a.push('','## '+T('Вехи проекта','Milestones'),'');p.milestones.forEach(m=>a.push('- ['+(m.done?'x':' ')+'] '+m.due+' · '+escapeMD(m.title)));a.push('','## '+T('Чек-лист','Checklist'),'');p.checklist.forEach(c=>a.push('- ['+(c.done?'x':' ')+'] '+escapeMD(c.title)));a.push('','## '+T('Материалы','Materials'),'');p.materials.forEach(m=>a.push('- '+escapeMD(m.title)+(m.url?' — '+escapeMD(m.url):'')));a.push('','## '+T('Действия недели','Week actions'),'');plans.forEach(pl=>a.push('- ['+(pl.done?'x':' ')+'] '+pl.date+' · '+escapeMD(pl.title)));a.push('','---','Made with GinToks Studio','');return a.join('\n')
}
function htmlProject(p){
 const e=escapeHTML,tasks=state.tasks.filter(x=>x.projectId===p.id),plans=state.plans.filter(x=>x.projectId===p.id);
 const list=(items,render)=>items.length?'<ul>'+items.map(x=>'<li>'+render(x)+'</li>').join('')+'</ul>':'<p class="muted">—</p>';
 // Standalone, no user-supplied markup, no scripts, no external assets, no tracking.
 const csp="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'";
 return '<!doctype html><html lang="'+L+'"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+e(csp)+'"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><title>'+e(p.title)+'</title><style>body{margin:0;background:#f4f0e7;color:#17191c;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}main{max-width:880px;margin:auto;padding:32px 20px}header{border-bottom:4px solid #ff4b24;background:#17191c;color:#f4f0e7;padding:24px}header h1{font-size:clamp(28px,6vw,48px);line-height:1.13;margin:6px 0}section{border:1px solid #bcb4a8;background:#faf7ef;padding:18px;margin:12px 0}h2{font-size:24px;margin:0 0 12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 ui-monospace,monospace}li{margin:8px 0}a{color:#8f3820}footer{font:12px ui-monospace,monospace;color:#6b6259;text-align:center;padding:15px}.muted{color:#6b6259}</style></head><body><main><header><small>GIN TOKS / STUDIO · PROJECT EXPORT</small><h1>'+e(p.title)+'</h1><p>'+e(projectLabels[p.status])+' · '+e(displayDate(p.deadline))+'</p></header><section><h2>'+e(T('Заметки','Notes'))+'</h2><pre>'+e(p.notes||'—')+'</pre></section><section><h2>'+e(T('Задачи','Tasks'))+'</h2>'+list(tasks,t=>'<strong>'+e(t.title)+'</strong> · '+e(isCancelled(t)?T('Отменено','Cancelled'):statusLabels[t.status])+' · '+e(T('Приоритет: ','Priority: ')+priorities[t.priority||'normal'])+(t.due?' · '+e(t.due):'')+(t.description?'<p>'+e(t.description)+'</p>':'')+'<p>'+e(taskExportMeta(t))+'</p>')+'</section><section><h2>'+e(T('Вехи проекта','Milestones'))+'</h2>'+list(p.milestones,m=>e((m.done?'✓ ':'□ ')+m.due+' · '+m.title))+'</section><section><h2>'+e(T('Чек-лист','Checklist'))+'</h2>'+list(p.checklist,c=>e((c.done?'✓ ':'□ ')+c.title))+'</section><section><h2>'+e(T('Материалы','Materials'))+'</h2>'+list(p.materials,m=>e(m.title)+(m.url?' — <a href="'+e(m.url)+'" target="_blank" rel="noopener noreferrer">'+e(m.url)+'</a>':''))+'</section><section><h2>'+e(T('Действия недели','Week actions'))+'</h2>'+list(plans,x=>e((x.done?'✓ ':'□ ')+x.date+' · '+x.title))+'</section><footer>Made with GinToks Studio</footer></main></body></html>'
}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function exportProject(p,format){
 if(!confirmReset(T('Файл содержит название проекта, заметки, задачи, оценку/учёт времени, зависимости, вехи, чек-лист, ссылки и действия недели. Получатель сможет прочитать эти данные. Убедись, что в них нет секретов. Экспортировать выбранный проект?','The file contains project title, notes, tasks, planned/logged time, dependencies, milestones, checklist, links and week actions. Anyone receiving it can read these data. Check for secrets. Export selected project?')))return;
 download('gintoks-project-'+p.id.slice(0,12)+'.'+format,format==='html'?htmlProject(p):markdownProject(p),format==='html'?'text/html;charset=utf-8':'text/markdown;charset=utf-8');message(T('Экспорт создан','Export created'))
}
let pendingImport=null,importMode='restore';
function restoreFile(file){
 if(!file)return;
 if(file.size>2_500_000){message(T('Слишком большой файл','File too large'),true);return}
 file.text().then(raw=>{
  let imported;try{imported=validate(raw)}catch{message(T('Файл не является корректной копией Studio (версия 1, 2 или 3). Текущие данные не изменены.','Not a valid Studio backup (version 1, 2 or 3). Current data has not changed.'),true);return}
  if(importMode==='project'){showProjectImport(imported);return}
  const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Предпросмотр резервной копии','Backup restore preview')),el('p',null,T('Проекты: ','Projects: ')+state.projects.length+' → '+imported.projects.length+' · '+T('Задачи: ','Tasks: ')+state.tasks.length+' → '+imported.tasks.length),el('p',null,T('Восстановится весь кабинет, включая заметки, планы, блоки, связи и историю времени. Активный фокус будет остановлен.','Restores the entire workspace, including notes, plans, work blocks, links and time history. Active focus will be stopped.')),el('ul',{class:'v22-import-list'},imported.projects.map(p=>el('li',null,p.title))),actions(button(T('Восстановить копию','Restore backup'),'primary',()=>{if(!confirmReset(T('Заменить текущее пространство содержимым файла?','Replace the current workspace with this file?')))return;if(available&&!damaged&&!writeSide(HISTORY,[{id:id(),at:now(),raw:JSON.stringify(state)},...readSide(HISTORY)].slice(0,5),700000)){message(T('Нет места для снимка текущего состояния. Скачай резервную копию.','No room for current-state checkpoint. Export a backup.'),true);return}state=imported;state.timer=null;available=true;damaged=false;$('#storage-warning').hidden=true;d.close();restoring=true;try{commit(T('Резервная копия восстановлена','Backup restored'))}finally{restoring=false}}),button(T('Отмена','Cancel'),'secondary',()=>d.close())));if(!d.open)d.showModal()
 }).catch(()=>message(T('Не удалось прочитать файл','Could not read the file'),true))
}
function showProjectImport(imported){
 if(!imported.projects.length){message(T('В копии нет проектов','No projects in backup'),true);return}
 pendingImport=imported;const box=$('#project-import-choice');box.hidden=false;box.replaceChildren();
 const choice=select('import-project',imported.projects.map(p=>[p.id,p.title]),imported.selected||imported.projects[0].id);
 box.append(el('p',{class:'muted'},T('Выбери один проект из проверенного файла. Будет создана новая копия с задачами, вехами и планами; история времени и даты завершения не дублируются. Существующие записи не заменяются.','Choose one project from the validated file. A new copy with tasks, milestones and plans will be created. Time history and completion dates are not duplicated; existing records are not replaced.')),label(T('Проект для импорта','Project to import'),choice),actions(button(T('Добавить проект','Import project'),'primary',()=>{
  try{
   if(!pendingImport)return;const source=pendingImport.projects.find(p=>p.id===choice.value);if(!source)return;
   const tasks=pendingImport.tasks.filter(x=>x.projectId===source.id),plans=pendingImport.plans.filter(x=>x.projectId===source.id);
   if(state.projects.length>=100||state.tasks.length+tasks.length>500||state.plans.length+plans.length>500)throw Error(T('Недостаточно места для этого проекта','Not enough room for this project'));
   if(!confirmReset(T('Добавить новую локальную копию проекта «','Import a new local copy of project “')+source.title+T('»?','”?')))return;
   const newId=id(),map=new Map(tasks.map(t=>[t.id,id()])),copy={...source,id:newId,checklist:source.checklist.map(x=>({...x,id:id()})),materials:source.materials.map(x=>({...x,id:id()})),milestones:source.milestones.map(m=>({...m,id:id(),completedAt:null}))};
   state.projects.push(copy);state.tasks.push(...tasks.map(t=>({...t,id:map.get(t.id),projectId:newId,dependsOn:t.dependsOn.map(x=>map.get(x)),completedAt:null})));state.plans.push(...plans.map(p=>({...p,id:id(),projectId:newId})));pendingImport=null;box.hidden=true;box.replaceChildren();state.selected=newId;state.view='detail';commit(T('Проект импортирован без замены существующих данных','Project imported without replacing existing data'));app.scrollIntoView({block:'start',behavior:'instant'})
  }catch(err){message(err.message,true)}
 }),button(T('Отмена','Cancel'),'secondary',()=>{pendingImport=null;box.hidden=true;box.replaceChildren()})))
}
const priorityBadge=t=>badge(priorities[t.priority||'normal'],t.priority==='high'?'late':t.priority==='low'?'subtle':'');
const activeTask=t=>isOpen(t)&&findProject(t.projectId)?.status==='active';
const sortedTasks=tasks=>tasks.slice().sort((a,b)=>(a.due||'9999-12-31').localeCompare(b.due||'9999-12-31')||['high','normal','low'].indexOf(a.priority||'normal')-['high','normal','low'].indexOf(b.priority||'normal')||a.title.localeCompare(b.title,L));
function quickTask(t){const p=findProject(t.projectId);return el('article',{class:'today-task','data-task-id':t.id,'data-task-search':norm(t.title+' '+t.description+' '+p.title)},el('button',{class:'check-control',type:'button','aria-label':T('Завершить: ','Complete: ')+t.title,disabled:blocked(t),onclick:()=>{try{changeTask(t,{status:'done'});commit(T('Задача завершена','Task completed'))}catch(err){message(err.message,true)}}},'✓'),el('div',{class:'task-summary'},el('strong',null,t.title),el('small',null,p.title,' · ',displayDate(t.due)),t.description&&el('small',{class:'task-description'},t.description)),el('div',{class:'today-task-side'},blockedBadge(t),priorityBadge(t),button(T('Открыть','Open'),'quiet',()=>{openProject(p.id);const node=$('[data-task-editor="'+t.id+'"]');if(node){node.open=true;node.scrollIntoView({block:'center',behavior:'instant'});node.querySelector('summary')?.focus({preventScroll:true})}})))}
function metric(n,name,sub=''){return el('article',{class:'dash-metric'},el('span',null,name),el('strong',null,n),sub&&el('small',null,sub))}
function statLine(name,number){return el('div',{class:'stat-line'},el('span',null,name),el('strong',null,number))}
function renderToday(){
 const day=today(),next7=addDays(day,6),active=state.tasks.filter(activeTask),late=sortedTasks(active.filter(t=>t.due&&t.due<day)),due=sortedTasks(active.filter(t=>t.due===day)),upcoming=sortedTasks(active.filter(t=>t.due>day&&t.due<=next7)),prioritiesNow=sortedTasks(active.filter(t=>t.priority==='high'&&(!t.due||t.due>next7))),projects=state.projects.filter(p=>p.status==='active'),plans=state.plans.filter(p=>p.date===day&&!p.done),recent=state.sessions.filter(s=>localDate(new Date(s.finishedAt))===day),todayMinutes=Math.floor(recent.reduce((n,x)=>n+x.elapsedMs,0)/60000);
 const dateLabel=dayObject(day).toLocaleDateString(L,{weekday:'long',day:'numeric',month:'long'});
 const total=state.tasks.filter(t=>!isCancelled(t)&&projects.some(p=>p.id===t.projectId)).length,completed=state.tasks.filter(t=>t.status==='done'&&projects.some(p=>p.id===t.projectId)).length;
 const hero=el('section',{class:'dashboard-hero'},el('div',{class:'hero-meta'},dateLabel,el('span',{class:'hero-state'},T('Личное пространство','Personal workspace'))),el('h2',null,T('Прогресс активных проектов','Active project progress')),el('div',{class:'hero-progress'},el('div',null,el('strong',null,total?Math.round(completed/total*100)+'%':'—'),el('small',null,T('Выполнено задач: ','Tasks completed: ')+completed+' / '+total)),el('div',{class:'hero-track'},el('span',null,total?T('К результату','Towards completion'):T('Начни с проекта','Start with a project')),el('progress',{value:completed,max:Math.max(1,total),'aria-label':T('Общий прогресс','Overall progress')}))),actions(button(state.projects.length?T('＋ Быстро добавить','＋ Quick add'):T('＋ Создать проект','＋ Create project'),'primary',()=>openQuick()),button(T('Одна строка','One line'),'hero-button',()=>quickCapture()),button(T('Одна задача','One task'),'hero-button',()=>openOne()),button(state.timer?T('К таймеру','Open timer'):T('Начать фокус','Start focus'),'hero-button hero-focus',()=>setView('focus'))));
 app.append(hero,resumePanel(),realDayPanel(),el('div',{class:'dash-metrics'},metric(projects.length,T('Активные проекты','Active projects')),metric(active.length,T('Открытые задачи','Open tasks')),metric(late.length,T('Просрочено','Overdue'),late.length?T('Нужны решения','Needs attention'):T('Нет просрочек','Nothing overdue')),metric(todayMinutes,T('Минут учтено','Minutes logged'))));
 const queue=panel(heading(T('Сегодня в работе','Today in progress'),'',button(T('Все задачи','All tasks'),'quiet',()=>setView('tasks'))));queue.classList.add('overview-queue');
 const section=(title,rows)=>{if(!rows.length)return;queue.append(el('div',{class:'queue-title'},el('h3',null,title),badge(String(rows.length))),el('div',{class:'today-list'},rows.slice(0,8).map(quickTask)));if(rows.length>8)queue.append(button(T('Все задачи ↗','All tasks ↗'),'quiet',()=>setView('tasks')))};
 section(T('Просрочено','Overdue'),late);section(T('Срок сегодня','Due today'),due);section(T('Высокий приоритет','High priority'),prioritiesNow);
 if(!late.length&&!due.length&&!prioritiesNow.length)queue.append(empty(T('Нет срочных задач. Выбери следующую задачу проекта или запланируй работу.','No urgent tasks. Choose a project task or plan your work.')));
 const deadlinePanel=panel(heading(T('Ближайшие 7 дней','Next 7 days'),'',button(T('Календарь','Calendar'),'quiet',()=>setView('calendar'))));deadlinePanel.classList.add('overview-deadlines');
 const dueProjects=projects.filter(p=>p.deadline&&p.deadline<=next7).sort((a,b)=>a.deadline.localeCompare(b.deadline));
 for(const p of dueProjects.slice(0,5))deadlinePanel.append(el('div',{class:'due-project'},el('div',null,el('strong',null,p.title),el('small',{class:p.deadline<day?'due-late':''},displayDate(p.deadline))),button(T('Открыть','Open'),'quiet',()=>openProject(p.id))));
 const upcomingMilestones=projects.flatMap(p=>p.milestones.filter(m=>!m.done&&m.due<=next7).map(m=>({project:p,milestone:m}))).sort((a,b)=>a.milestone.due.localeCompare(b.milestone.due));
 for(const row of upcomingMilestones.slice(0,5))deadlinePanel.append(el('div',{class:'due-project'},el('div',null,badge(T('Веха','Milestone')),el('strong',null,row.milestone.title),el('small',{class:row.milestone.due<day?'due-late':''},row.project.title+' · '+displayDate(row.milestone.due))),button(T('Открыть','Open'),'quiet',()=>openProject(row.project.id))));
 for(const t of upcoming.slice(0,5))deadlinePanel.append(quickTask(t));
 if(!upcoming.length&&!dueProjects.length&&!upcomingMilestones.length)deadlinePanel.append(empty(T('Ближайших сроков нет.','No upcoming deadlines.')));
 const plan=panel(heading(T('Действия на сегодня','Today’s actions')));
 for(const p of plans.slice(0,8))plan.append(el('label',{class:'today-plan'},el('input',{type:'checkbox',checked:false,onchange:()=>{p.done=true;commit(T('Действие выполнено','Action complete'))}}),el('span',null,p.title),el('small',null,findProject(p.projectId)?.title||'')));
 if(!plans.length)plan.append(empty(T('Добавь действие в план недели.','Add an action to your work week.')));
 plan.append(button(T('План недели ↗','Work week ↗'),'secondary',()=>setView('focus')));
 const focus=panel(heading(T('Ритм недели','Weekly rhythm'),T('Последние 7 дней · учтённое время','Last 7 days · logged time')));
 const days=Array.from({length:7},(_,i)=>addDays(day,i-6)),mins=days.map(d=>Math.floor(state.sessions.filter(s=>localDate(new Date(s.finishedAt))===d).reduce((n,s)=>n+s.elapsedMs,0)/60000)),max=Math.max(1,...mins);
 focus.append(el('div',{class:'focus-bars'},days.map((d,i)=>el('div',{class:'focus-day'},el('span',null,dayObject(d).toLocaleDateString(L,{weekday:'short'})),el('meter',{min:0,max,value:mins[i],'aria-label':displayDate(d)+' · '+mins[i]+' '+T('мин','min')}),el('small',null,mins[i]+' '+T('м','m'))))),button(T('Фокус и история ↗','Focus & history ↗'),'quiet',()=>setView('focus')));
 if(late.length)app.append(overduePanel(late));app.append(el('div',{class:'dashboard-grid'},el('div',{class:'stack'},queue,plan),el('div',{class:'stack'},deadlinePanel,focus)));
 const inbox=panel(el('div',{class:'inbox-compact'},el('div',{class:'inbox-mark','aria-hidden':'true'},'↳'),el('div',{class:'inbox-title'},el('h3',null,T('Входящие','Inbox')),el('p',{class:'muted'},state.inbox.length+' '+T(gtPluralRU(state.inbox.length,"идея ждёт решения","идеи ждут решения","идей ждут решения"),'ideas waiting for a decision'))),button(T('Открыть','Open'),'secondary',()=>setView('inbox')),button(T('＋ Идея','＋ Idea'),'quiet',()=>openQuick('idea'))));
 app.append(inbox)
}
function renderTasks(){
 if(boardFilter!=='all'&&!findProject(boardFilter))boardFilter='all';
 const top=panel(heading(T('Все задачи','All tasks'),T('Этапы, приоритеты, сроки и поиск в одном месте.','Stages, priorities, deadlines and search in one place.')),el('div',{class:'task-toolbar'},button(T('＋ Задача','＋ Task'),'primary',()=>openQuick('task')),button(T('Одна задача','One task'),'secondary',()=>openOne()),button(T('Список','List'),'secondary',()=>{taskView='list';render()},{'aria-pressed':String(taskView==='list')}),button(T('Доска','Board'),'secondary',()=>{taskView='board';render()},{'aria-pressed':String(taskView==='board')})));
 if(taskView==='board'){top.append(label(T('Поиск задач','Search tasks'),input('search',search,{type:'search',placeholder:T('Поиск задач…','Search tasks…'),maxlength:100,oninput:e=>{search=e.target.value;searchNow()}})));app.append(top,projectBoard());searchNow();return}
 const searchCtl=input('search',search,{type:'search',placeholder:T('Поиск задач…','Search tasks…'),maxlength:100,oninput:e=>{search=e.target.value;searchNow()}});
 top.append(el('div',{class:'filter-grid'},label(T('Поиск','Search'),searchCtl),label(T('Проект','Project'),select('project-filter',[['all',T('Все','All')],...projectOptions()],boardFilter,{onchange:e=>{boardFilter=e.target.value;render()}})),label(T('Показывать','Show'),select('task-filter',[['open',T('Открытые','Open')],['late',T('Просроченные','Overdue')],['today',T('Сегодня','Today')],['blocked',T('Заблокировано','Blocked')],['done',T('Завершённые','Completed')],['cancelled',T('Отменённые','Cancelled')],['all',T('Все этапы','All stages')]],timeFilter,{onchange:e=>{timeFilter=e.target.value;render()}})),label(T('Приоритет','Priority'),select('priority-filter',[['all',T('Все','All')],...Object.entries(priorities)],priorityFilter,{onchange:e=>{priorityFilter=e.target.value;render()}}))));
 const match=t=>(boardFilter==='all'||t.projectId===boardFilter)&&(priorityFilter==='all'||(t.priority||'normal')===priorityFilter)&&(timeFilter==='all'||(timeFilter==='cancelled'?isCancelled(t):timeFilter==='done'?t.status==='done':isOpen(t)&&(timeFilter==='open'||(timeFilter==='blocked'?blocked(t):timeFilter==='late'?t.due&&t.due<today():t.due===today()))));
 const tasks=sortedTasks(state.tasks.filter(match)),list=el('div',{class:'all-task-list'});
 for(const t of tasks){const p=findProject(t.projectId);if(!p)continue;
 list.append(el('article',{class:'all-task','data-task-search':norm(t.title+' '+t.description+' '+p.title),'data-task-id':t.id},el('div',{class:'task-main'},el('strong',null,t.title),el('small',null,p.title+' · '+displayDate(t.due)),el('div',{class:'badges'},blockedBadge(t),priorityBadge(t),badge(statusLabels[t.status],t.status==='done'?'done':''),isCancelled(t)?badge(T('Отменено','Cancelled'),'subtle'):null)),statusControl(t),t.resolution?resolutionSummary(t,false):null,isOpen(t)&&t.due&&t.due<today()?button(T('Разобрать','Decide'),'secondary',()=>triageEditor(t)):null,button(T('Изменить','Edit'),'quiet',()=>{openProject(p.id);const node=$('[data-task-editor="'+t.id+'"]');if(node){node.open=true;node.scrollIntoView({block:'center',behavior:'instant'});node.querySelector('summary')?.focus({preventScroll:true})}})))}
 top.append(tasks.length?list:empty(T('Нет задач по выбранным фильтрам.','No tasks match your filters.')));app.append(top);searchNow()
}
function renderMore(){
 const quick=panel(heading(T('Рабочая среда','Workspace')),el('div',{class:'more-links'},button(T('Входящие · ','Inbox · ')+state.inbox.length,'secondary',()=>setView('inbox')),button(T('Одна задача','One task'),'secondary',()=>openOne()),button(T('Фокус и неделя','Focus & week'),'secondary',()=>setView('focus')),button(T('Установка / офлайн','Install / offline'),'secondary',()=>$('#app-offline-settings').scrollIntoView({behavior:'instant',block:'center'})),button(T('Тема и данные','Theme & data'),'secondary',()=>$('#settings').scrollIntoView({behavior:'instant',block:'start'}))));
 const extra=el('details',{class:'panel more-extras'},el('summary',null,el('div',null,el('strong',null,T('Методики и Journeys','Methods & Journeys')),el('small',null,T('Дополнительные инструменты Space','Extra Space tools'))),el('b',null,'+')),journeysPanel(),resourcePanel());app.append(quick,historyPanel(),foreignImportPanel(),extra)
}
function quickForm(kind='task'){
 if(kind==='line'){quickCapture();return}
 const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren();
 const tabs=el('div',{class:'quick-tabs'},...[[ 'task',T('Задача','Task')],['project',T('Проект','Project')],['idea',T('Идея','Idea')],['line',T('Одна строка','One line')]].map(([k,v])=>button(v,'secondary',()=>quickForm(k),{'aria-pressed':String(k===kind)})));box.append(tabs);
 if(kind==='project'){box.append(makeProjectForm(()=>d.close()));return}
 if(kind==='idea'){box.append(form([label(T('Идея','Idea'),input('title','',{required:true,maxlength:240}),true),submit(T('Сохранить идею','Capture idea'),{class:'button primary wide'})],fd=>{requireLimit(state.inbox,200);state.inbox.push({id:id(),title:text(fd.get('title'),240)});d.close();commit(T('Идея сохранена','Idea captured'))}));return}
 if(!state.projects.length){box.append(empty(T('Сначала создай проект, в который добавишь задачу.','Create a project first, then add a task.')),button(T('Создать проект','Create project'),'primary',()=>quickForm('project')));return}
 box.append(form([label(T('Название задачи','Task title'),input('title','',{required:true,maxlength:200}),true),label(T('Проект','Project'),select('project',projectOptions(),getSelected()?.id||''),true),label(T('Срок','Due'),input('due','',{type:'date'})),label(T('Приоритет','Priority'),select('priority',Object.entries(priorities),'normal')),label(T('План, минут','Estimate, minutes'),input('estimate','',{type:'number',min:1,max:10080,step:1})),label(T('Описание','Description'),el('textarea',{name:'description',rows:2,maxlength:1000}),true),submit(T('Добавить задачу','Add task'),{class:'button primary wide'})],fd=>{const p=findProject(fd.get('project'));if(!p)throw Error(T('Выбери проект','Choose a project'));makeTask(p.id,fd.get('title'),'planned',fd.get('due'),fd.get('description'),fd.get('priority'),readEstimate(fd.get('estimate')));d.close();commit(T('Задача добавлена','Task added'))}))
}
function openQuick(kind='task'){const d=$('#quick-dialog');quickForm(kind==='task'&&!state.projects.length?'project':kind);if(!d.open)d.showModal()}
function editPlan(plan){const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Изменить действие','Edit planned action')),form([label(T('Действие','Action'),input('title',plan.title,{required:true,maxlength:200}),true),label(T('Дата','Date'),input('date',plan.date,{required:true,type:'date'})),label(T('Проект','Project'),select('project',projectOptions(true),plan.projectId||'')),submit(T('Сохранить','Save'),{class:'button primary wide'})],fd=>{const proposed={title:text(fd.get('title'),200),date:date(fd.get('date')),projectId:findProject(fd.get('project'))?.id||null};if(!proposed.date)throw Error(T('Укажи дату','Choose a date'));Object.assign(plan,proposed);week=weekMonday(dayObject(plan.date));d.close();commit(T('Действие изменено','Action updated'))}));if(!d.open)d.showModal()}

// Studio v14 domain: all mutations run through validated task graph; data remains local.
function requiredDate(v){const d=date(v);if(!d)throw Error(T('Укажи дату','Choose a date'));return d}
function optionalCompleted(v,done){if(v===undefined||v===null)return null;if(!done)throw Error('completion');return timestamp(v)}
function optionalEstimate(v){return v===undefined||v===null?null:integer(v,1,10080)}
function readEstimate(v){return v===null||v===''?null:optionalEstimate(Number(v))}
function dependencyIds(v){if(v===undefined)return [];if(!Array.isArray(v)||v.length>20)throw Error(T('До 20 зависимостей на задачу','Up to 20 dependencies per task'));const a=v.map(identifier);if(new Set(a).size!==a.length)throw Error('duplicate dependency');return a}
function reviewDate(v){const d=requiredDate(v);if(weekMonday(dayObject(d))!==d)throw Error('week Monday');return d}
function checkGraph(tasks){
 const map=new Map(tasks.map(t=>[t.id,t])),marks=new Map();
 for(const t of tasks){for(const dep of t.dependsOn){const p=map.get(dep);if(!p||dep===t.id||p.projectId!==t.projectId)throw Error(T('Зависимость должна быть другой задачей этого проекта','Dependency must be another task in this project'))}}
 const visit=t=>{if(marks.get(t.id)===1)throw Error(T('Циклическая зависимость: задача не может ждать саму себя','Cyclic dependency: a task cannot wait for itself'));if(marks.get(t.id)===2)return;marks.set(t.id,1);for(const d of t.dependsOn)visit(map.get(d));marks.set(t.id,2)};
 for(const t of tasks)visit(t);
 for(const t of tasks)if(t.status!=='planned'&&t.dependsOn.some(x=>map.get(x).status!=='done'))throw Error(T('Сначала заверши зависимости или верни заблокированную задачу в план.','Finish prerequisites first or move the blocked task back to Planned.'));
}
function unfinishedDeps(t){return t.dependsOn.map(findTask).filter(x=>!x||x.status!=='done')}
function blocked(t){return unfinishedDeps(t).length>0}
function canWork(t){return isOpen(t)&&!blocked(t)&&findProject(t.projectId)?.status==='active'}
function blockedBadge(t){return blocked(t)?badge(T('Ожидает','Blocked'),'late'):null}
function changeTask(t,changes){
 if(isCancelled(t)&&changes.status&&changes.status!==t.status)throw Error(T('Сначала верни отменённую задачу','Reopen the cancelled task first'));
 const next={...t,...changes};
 if(next.status==='done'&&t.status!=='done'){if(state.timer?.taskId===t.id)throw Error(T('Сначала заверши или сбрось таймер задачи.','Finish or reset this task’s timer first.'));next.completedAt=now()}
 if(next.status!=='done')next.completedAt=null;
 checkGraph(state.tasks.map(x=>x.id===t.id?next:x));
 // Moving prerequisites while a timer is active must not strand the active session.
 const timerTask=state.timer?.taskId;if(timerTask){const current=timerTask===next.id?next:findTask(timerTask);const deps=current?.dependsOn||[];if(deps.some(d=>(d===next.id?next:findTask(d))?.status!=='done'))throw Error(T('Сначала заверши активный таймер.','Finish the active timer first.'))}
 Object.assign(t,next)
}
function dependencyInfo(t){const deps=t.dependsOn.map(findTask).filter(Boolean);if(!deps.length)return el('p',{class:'muted dependency-text'},T('Нет зависимостей','No dependencies'));return el('div',{class:'dependency-text'},el('strong',null,blocked(t)?T('Блокируют работу:','Waiting for:'):T('Зависимости завершены','Prerequisites completed')),el('ul',null,deps.map(d=>el('li',null,(d.status==='done'?'✓ ':'○ ')+d.title))))}
const actualMs=(taskId)=>state.sessions.reduce((n,x)=>n+(x.taskId===taskId?x.elapsedMs:0),0);
const formatMinutes=ms=>{const secs=Math.floor(ms/1000);return Math.floor(secs/3600)+' '+T('ч','h')+' '+Math.floor((secs%3600)/60)+' '+T('мин','min')+(secs%60?' '+secs%60+' '+T('сек','sec'):'')};
function taskTime(t){const ms=actualMs(t.id),est=t.estimateMinutes;return el('div',{class:'task-time'},el('div',null,el('small',null,T('План','Planned')),el('strong',null,est===null?'—':formatMinutes(est*60000))),el('div',null,el('small',null,T('Факт','Logged')),el('strong',null,formatMinutes(ms))),el('div',null,el('small',null,T('Отклонение','Variance')),el('strong',{class:est!==null&&ms>est*60000?'due-late':''},est===null?'—':(ms-est*60000>=0?'+':'−')+formatMinutes(Math.abs(ms-est*60000)))))}
function taskExportMeta(t){return T('План: ','Estimate: ')+(t.estimateMinutes===null?'—':formatMinutes(t.estimateMinutes*60000))+' · '+T('Учтено: ','Logged: ')+formatMinutes(actualMs(t.id))+(t.dependsOn.length?' · '+T('Зависит от: ','Depends on: ')+t.dependsOn.map(x=>findTask(x)?.title||'').join(', '):'')}
function manualTime(t){
 const dialog=$('#quick-dialog'),box=$('#quick-content'),p=findProject(t.projectId);if(!p)return;
 box.replaceChildren(heading(T('Учёт времени','Log time'),t.title),form([label(T('Фактические минуты','Actual minutes'),input('minutes','25',{required:true,type:'number',min:1,max:120,step:1})),label(T('Дата работы','Work date'),input('work-date',today(),{required:true,type:'date',max:today()})),el('p',{class:'muted wide'},T('Ручная запись, не измерение таймером. До 120 минут за запись.','Manual entry, not timer-measured. Up to 120 minutes per entry.')),submit(T('Записать время','Log time'),{class:'button primary wide'})],fd=>{
  requireLimit(state.sessions,1000);const minutes=integer(Number(fd.get('minutes')),1,120),d=requiredDate(fd.get('work-date'));if(d>today())throw Error(T('Нельзя записать фактическое время в будущем','Cannot log actual time in the future'));const current=findTask(t.id);if(!current)throw Error(T('Задача удалена','Task deleted'));
  state.sessions.push({id:id(),projectId:current.projectId,taskId:current.id,taskTitle:current.title,title:findProject(current.projectId).title,source:'manual',finishedAt:d===today()?now():dayObject(d).getTime(),elapsedMs:minutes*60000});dialog.close();commit(T('Время записано вручную','Time recorded manually'))
 }));if(!dialog.open)dialog.showModal()
}
function projectTimePanel(p){
 const tasks=state.tasks.filter(t=>t.projectId===p.id),estimated=tasks.filter(t=>t.estimateMinutes!==null),estimatedMs=estimated.reduce((a,t)=>a+t.estimateMinutes*60000,0),loggedEstimated=estimated.reduce((a,t)=>a+actualMs(t.id),0),unestimatedMs=tasks.filter(t=>t.estimateMinutes===null).reduce((a,t)=>a+actualMs(t.id),0),unlinked=state.sessions.filter(s=>s.projectId===p.id&&!s.taskId).reduce((a,s)=>a+s.elapsedMs,0);
 const box=panel(heading(T('План / факт времени','Planned / logged time'),T('Сравнение только задач с оценкой. Старые или неприкреплённые записи показаны отдельно.','Only estimated tasks are compared. Legacy or unlinked records are shown separately.')),el('div',{class:'summary-grid time-summary'},metric(estimated.length+'/'+tasks.length,T('С оценкой','Estimated')),metric(formatMinutes(estimatedMs),T('План','Planned')),metric(formatMinutes(loggedEstimated),T('Факт','Logged'))),el('p',{class:'muted'},T('Без оценки: ','Unestimated: ')+formatMinutes(unestimatedMs)+' · '+T('Без задачи: ','Unlinked: ')+formatMinutes(unlinked)));
 if(estimated.length)box.append(el('div',{class:'time-comparison'},estimated.map(t=>el('div',{class:'time-row'},el('strong',null,t.title),taskTime(t)))));return box
}
function timerStartForm(fixed=null){
 const project=select('project',projectOptions(true),fixed?.projectId||getSelected()?.id||''),task=select('task',[['',T('Без задачи','No task')]],''),update=()=>{task.replaceChildren(option('',T('Без задачи','No task')),...state.tasks.filter(t=>t.projectId===project.value&&canWork(t)).map(t=>option(t.id,t.title,fixed?.id===t.id)));if(fixed)task.value=fixed.id};
 update();project.addEventListener('change',update);
 const suggested=fixed?.estimateMinutes?Math.max(1,Math.min(120,Math.ceil(fixed.estimateMinutes-actualMs(fixed.id)/60000))):25;
 return form([label(T('Минут','Minutes'),input('duration',String(suggested),{type:'number',min:1,max:120,required:true,step:1})),fixed?input('project',fixed.projectId,{type:'hidden'}):label(T('Проект','Project'),project),fixed?input('task',fixed.id,{type:'hidden'}):label(T('Задача (необязательно)','Task (optional)'),task,true),submit(T('Начать фокус','Start focus'),{class:'button primary wide',id:'timer-start'})],startTimer,'form-grid gap')
}
// Milestones and project timeline
function milestoneEditor(p,m=null){
 const dialog=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(m?T('Изменить веху','Edit milestone'):T('Новая веха','New milestone'),p.title),form([label(T('Название','Title'),input('title',m?.title||'',{required:true,maxlength:140}),true),label(T('Дата','Date'),input('due',m?.due||p.deadline||today(),{required:true,type:'date'}),true),submit(T('Сохранить веху','Save milestone'),{class:'button primary wide'})],fd=>{const next={title:text(fd.get('title'),140),due:requiredDate(fd.get('due'))};if(m)Object.assign(m,next);else{requireLimit(p.milestones,100);p.milestones.push({id:id(),...next,done:false,completedAt:null})}dialog.close();commit(T('Веха сохранена','Milestone saved'))}));if(!dialog.open)dialog.showModal()
}
function removeMilestone(p,m){if(!confirmReset(T('Удалить веху?','Delete milestone?')))return;p.milestones=p.milestones.filter(x=>x.id!==m.id);commit(T('Веха удалена','Milestone deleted'))}
function milestonePanel(p){
 const done=p.milestones.filter(m=>m.done).length,box=panel(heading(T('Вехи и шкала проекта','Milestones & timeline'),T('Сроки и ключевые результаты. Отмечай вехи независимо от задач.','Deadlines and key outcomes. Complete milestones independently of tasks.')),el('div',{class:'timeline-progress'},el('strong',null,done+' / '+p.milestones.length),el('progress',{value:done,max:Math.max(1,p.milestones.length),'aria-label':T('Вехи','Milestones')})),button(T('＋ Веха','＋ Milestone'),'primary',()=>milestoneEditor(p),{'data-add-milestone':'true'}));
 let entries=[...p.milestones.map(m=>({type:'milestone',due:m.due,item:m})),...state.tasks.filter(t=>t.projectId===p.id&&t.due).map(t=>({type:'task',due:t.due,item:t})),...(p.deadline?[{type:'project',due:p.deadline,item:p}]:[])];entries.sort((a,b)=>a.due.localeCompare(b.due)||a.type.localeCompare(b.type));
 if(!entries.length){box.append(empty(T('Добавь первую веху или срок задачи.','Add the first milestone or task deadline.')));return box}
 const graphic=graphicTimeline(p,entries);if(graphic)box.append(graphic);const timeline=el('ol',{class:'project-timeline'});
 for(const item of entries){
  const m=item.item,isM=item.type==='milestone',done=isM?m.done:item.type==='task'?m.status==='done':p.status==='done';
  const content=el('div',{class:'timeline-body'},el('div',{class:'badges'},badge(item.type==='milestone'?T('Веха','Milestone'):item.type==='task'?T('Задача','Task'):T('Дедлайн проекта','Project deadline')),item.type==='task'&&isCancelled(m)?badge(T('Отменено','Cancelled'),'subtle'):done?badge(T('Готово','Done'),'done'):item.due<today()?badge(T('Просрочено','Overdue'),'late'):null),el('strong',null,m.title),el('small',null,displayDate(item.due)));
  const controls=isM?el('div',{class:'timeline-buttons'},el('label',{class:'timeline-done'},el('input',{type:'checkbox',checked:m.done,onchange:e=>{m.done=e.target.checked;m.completedAt=m.done?now():null;commit(T('Веха обновлена','Milestone updated'))},'aria-label':T('Выполнена: ','Completed: ')+m.title}),el('span',null,'✓')),button(T('Изменить','Edit'),'quiet',()=>milestoneEditor(p,m)),button('×','danger',()=>removeMilestone(p,m),{'aria-label':T('Удалить веху','Delete milestone')})):item.type==='task'?button(T('Открыть','Open'),'quiet',()=>openTaskEditor(m)):null;
  timeline.append(el('li',{class:'timeline-entry'+(done?' timeline-complete':''),'data-timeline-kind':item.type,'data-milestone-id':isM?m.id:null},content,controls))
 }
 box.append(timeline);return box
}
function openTaskEditor(t){openProject(t.projectId);const node=$('[data-task-editor="'+t.id+'"]');if(node){node.open=true;node.scrollIntoView({block:'center',behavior:'instant'});node.querySelector('summary')?.focus({preventScroll:true})}}
function planTabs(){return el('nav',{class:'plan-tabs','aria-label':T('Планирование','Planning')},...[['focus',T('Неделя и фокус','Week & focus')],['calendar',T('Календарь','Calendar')],['review',T('Итоги недели','Week review')]].map(([v,name])=>button(name,'secondary',()=>setView(v),{'aria-pressed':String(state.view===v),'data-plan-view':v})))}
const monthLabel=s=>dayObject(s+'-01').toLocaleDateString(L,{month:'long',year:'numeric'});
function shiftMonth(n){const [y,m]=calendarMonth.split('-').map(Number),d=new Date(y,m-1+n,1,12);const month=localDate(d).slice(0,7);if(month<'1900-01'||month>'2100-12')return;calendarMonth=month;calendarDay=calendarMonth+'-01';render();$('[data-calendar-day="'+calendarDay+'"]')?.focus({preventScroll:true})}
function calendarEntries(){
 const rows=[];
 for(const p of state.projects){
  if(p.deadline)rows.push({kind:'project',title:p.title,date:p.deadline,done:p.status==='done',project:p});
  for(const m of p.milestones)rows.push({kind:'milestone',title:m.title,date:m.due,done:m.done,project:p,item:m})
 }
 for(const t of state.tasks.filter(x=>x.due&&!isCancelled(x)))rows.push({kind:'task',title:t.title,date:t.due,done:t.status==='done',project:findProject(t.projectId),item:t});
 for(const pl of state.plans)rows.push({kind:'action',title:pl.title,date:pl.date,done:pl.done,project:findProject(pl.projectId),item:pl});
 return rows.sort((a,b)=>a.date.localeCompare(b.date)||a.kind.localeCompare(b.kind)||a.title.localeCompare(b.title,L))
}
const kindLabel=k=>({project:T('Проект','Project'),milestone:T('Веха','Milestone'),task:T('Задача','Task'),action:T('Действие','Action')})[k];
function selectCalendar(d){if(d<'1900-01-01'||d>'2100-12-31')return;calendarMonth=d.slice(0,7);calendarDay=d;render();$('[data-calendar-day="'+d+'"]')?.focus({preventScroll:true})}
function renderCalendar(){
 app.append(planTabs());
 const rows=calendarEntries(),first=weekMonday(dayObject(calendarMonth+'-01')),days=Array.from({length:42},(_,i)=>addDays(first,i)),byDate=new Map();for(const e of rows){let a=byDate.get(e.date);if(!a){a=[];byDate.set(e.date,a)}a.push(e)}
 const top=panel(heading(T('Календарь сроков','Deadline calendar'),T('Проекты, вехи, задачи и действия в одном месяце. Выбери дату для списка.','Projects, milestones, tasks and actions in one month. Select any day for details.')),el('div',{class:'week-nav'},button('←','secondary',()=>shiftMonth(-1),{'aria-label':T('Предыдущий месяц','Previous month')}),el('strong',{id:'calendar-month'},monthLabel(calendarMonth)),button('→','secondary',()=>shiftMonth(1),{'aria-label':T('Следующий месяц','Next month')}),button(T('Сегодня','Today'),'secondary',()=>selectCalendar(today()))));
 top.append(el('div',{class:'calendar-legend'},...['project','milestone','task','action'].map(k=>el('span',null,el('i',{class:'calendar-dot '+k}),kindLabel(k)))));
 const grid=el('div',{class:'calendar-grid','aria-label':monthLabel(calendarMonth)});
 for(let i=0;i<7;i++)grid.append(el('span',{class:'calendar-weekday'},dayObject(addDays(first,i)).toLocaleDateString(L,{weekday:'short'})));
 for(const d of days){const entries=byDate.get(d)||[],open=entries.filter(x=>!x.done),kinds=[...new Set(open.map(e=>e.kind))];const keydown=e=>{const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(delta){e.preventDefault();selectCalendar(addDays(d,delta))}else if(e.key==='Home'){e.preventDefault();selectCalendar(weekMonday(dayObject(d)))}else if(e.key==='End'){e.preventDefault();selectCalendar(addDays(weekMonday(dayObject(d)),6))}};
  grid.append(el('button',{type:'button',class:'calendar-cell'+(d.slice(0,7)!==calendarMonth?' outside':'')+(d===today()?' current':'')+(d===calendarDay?' selected':''),'data-calendar-day':d,'aria-pressed':String(d===calendarDay),'aria-label':displayDate(d)+' · '+entries.length+' '+T(gtPluralRU(entries.length,"запись","записи","записей"),'entries'),tabindex:d===calendarDay?'0':'-1',onclick:()=>selectCalendar(d),onkeydown:keydown},el('strong',null,Number(d.slice(-2))),entries.length?el('small',null,entries.length):null,el('span',{class:'calendar-dots','aria-hidden':'true'},kinds.map(k=>el('i',{class:'calendar-dot '+k})))))
 }
 top.append(grid);const detail=panel(heading(displayDate(calendarDay),(byDate.get(calendarDay)||[]).length+' '+T(gtPluralRU((byDate.get(calendarDay)||[]).length,"запись","записи","записей"),'entries')));
 for(const row of byDate.get(calendarDay)||[]){
  const launch=()=>row.kind==='task'?openTaskEditor(row.item):row.kind==='action'?editPlan(row.item):row.kind==='milestone'?milestoneEditor(row.project,row.item):openProject(row.project.id);
  detail.append(el('article',{class:'calendar-row','data-calendar-kind':row.kind},el('div',null,el('div',{class:'badges'},badge(kindLabel(row.kind)),row.done?badge(T('Готово','Done'),'done'):null),el('strong',null,row.title),row.project&&row.kind!=='project'?el('small',null,row.project.title):null),button(row.kind==='action'||row.kind==='milestone'?T('Изменить','Edit'):T('Открыть','Open'),'quiet',launch)))
 }
 if(!(byDate.get(calendarDay)||[]).length)detail.append(empty(T('На этот день ничего не запланировано.','Nothing scheduled for this day.')));
 detail.append(button(T('＋ Действие на эту дату','＋ Action for this day'),'primary',()=>addCalendarPlan(calendarDay)));
 app.append(workWeekPanel(calendarDay),el('div',{class:'calendar-layout'},top,detail),realDayPanel(calendarDay))
}
function addCalendarPlan(day){
 const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Добавить действие','Add planned action'),displayDate(day)),form([label(T('Действие','Action'),input('title','',{required:true,maxlength:200}),true),label(T('Дата','Date'),input('date',day,{required:true,type:'date'})),label(T('Проект','Project'),select('project',projectOptions(true),getSelected()?.id||'')),submit(T('Добавить действие','Add action'),{class:'button primary wide'})],fd=>{requireLimit(state.plans,500);const target=requiredDate(fd.get('date'));state.plans.push({id:id(),title:text(fd.get('title'),200),date:target,projectId:findProject(fd.get('project'))?.id||null,done:false});calendarDay=target;calendarMonth=target.slice(0,7);d.close();commit(T('Действие добавлено','Action added'))}));if(!d.open)d.showModal()
}
// Weekly retrospective is current record-derived, not retroactively invented history.
function renderReview(){
 app.append(planTabs());
 const end=addDays(reviewWeek,6),next=addDays(reviewWeek,7),nextEnd=addDays(reviewWeek,13),inWeek=d=>d>=reviewWeek&&d<=end,complete=state.tasks.filter(t=>t.status==='done'&&t.completedAt!==null&&inWeek(localDate(new Date(t.completedAt)))),due=state.tasks.filter(t=>t.due&&!isCancelled(t)&&inWeek(t.due)),unfinished=sortedTasks(state.tasks.filter(t=>activeTask(t)&&t.due&&t.due<=end)),time=state.sessions.filter(s=>inWeek(localDate(new Date(s.finishedAt)))).reduce((n,s)=>n+s.elapsedMs,0),actionsDue=state.plans.filter(p=>inWeek(p.date)),saved=state.reviews.find(r=>r.week===reviewWeek);
 const top=panel(heading(T('Ретроспектива недели','Weekly retrospective'),T('Итоги по текущим записям. Старые завершённые задачи без даты не считаются.','Current-record summary. Legacy completed tasks without a date are not counted.')),el('div',{class:'week-nav'},button('←','secondary',()=>{reviewWeek=addDays(reviewWeek,-7);render()},{'aria-label':T('Предыдущая неделя','Previous week')}),el('strong',{id:'review-week'},displayDate(reviewWeek)+' — '+displayDate(end)),button('→','secondary',()=>{reviewWeek=addDays(reviewWeek,7);render()},{'aria-label':T('Следующая неделя','Next week')}),button(T('Эта неделя','This week'),'secondary',()=>{reviewWeek=weekMonday();render()})),el('div',{class:'dash-metrics review-metrics'},metric(complete.length,T('Завершено за неделю','Completed this week')),metric(due.filter(t=>t.status==='done').length+'/'+due.length,T('Задачи со сроком','Tasks due')),metric(actionsDue.filter(a=>a.done).length+'/'+actionsDue.length,T('Действия готовы','Actions marked done')),metric(formatMinutes(time),T('Учтённое время','Logged time'))));
 const notes=panel(heading(T('Что сработало?','What worked?')),form([label(T('Победы','Wins'),el('textarea',{name:'wins',rows:3,maxlength:2000},saved?.wins||''),true),label(T('Что мешало','Friction'),el('textarea',{name:'friction',rows:3,maxlength:2000},saved?.friction||''),true),label(T('Один следующий шаг','One next step'),el('textarea',{name:'next',rows:3,maxlength:2000},saved?.next||''),true),submit(T('Сохранить итоги','Save review'),{class:'button primary wide'})],fd=>{const values={wins:string(fd.get('wins'),2000),friction:string(fd.get('friction'),2000),next:string(fd.get('next'),2000),updatedAt:now()};if(saved)Object.assign(saved,values);else{requireLimit(state.reviews,260);state.reviews.push({id:id(),week:reviewWeek,...values})}commit(T('Итоги сохранены','Review saved'))}));
 const carry=panel(heading(T('Перенести незавершённое','Carry unfinished tasks'),T('Выбери незавершённые задачи активных проектов. Изменится только срок выбранных записей, без создания дубликатов.','Choose unfinished tasks from active projects. Only selected due dates change, no duplicates.')));
 if(unfinished.length)carry.append(form([el('div',{class:'carry-list wide'},unfinished.map(t=>el('label',{class:'dependency-choice'},el('input',{name:'carry',value:t.id,type:'checkbox'}),el('span',null,t.title,el('small',null,' · '+displayDate(t.due))),blockedBadge(t)))),label(T('Новый срок','New due date'),input('carry-date',next,{type:'date',required:true,min:next,max:nextEnd}),true),submit(T('Перенести выбранное','Carry selected'),{class:'button primary wide'})],fd=>{const dateValue=requiredDate(fd.get('carry-date')),ids=fd.getAll('carry');if(dateValue<next||dateValue>nextEnd)throw Error(T('Выбери дату следующей недели','Choose a date in the following week'));const allowed=new Set(unfinished.map(t=>t.id)),targets=ids.map(findTask);if(!ids.length||new Set(ids).size!==ids.length||targets.some(t=>!t||!allowed.has(t.id)||!activeTask(t)||!t.due||t.due>end))throw Error(T('Выбери актуальные задачи','Choose current unfinished tasks'));if(!confirmReset(T('Перенести выбранные задачи: ','Carry selected tasks: ')+ids.length+' → '+displayDate(dateValue)+'?'))return;for(const t of targets)t.due=dateValue;commit(T('Сроки перенесены','Due dates carried'))}));else carry.append(empty(T('Нет незавершённых задач с прошедшими сроками.','No unfinished tasks with due dates through this week.')));
 app.append(top,weekEvidencePanel(reviewWeek,end),el('div',{class:'dashboard-grid'},notes,carry))
}
function openOne(t=null){if(t&&!canWork(t)){message(T('Эта задача пока недоступна','This task is unavailable'),true);return}state.oneTaskId=t?.id||(canWork(findTask(state.oneTaskId))?state.oneTaskId:sortedTasks(state.tasks.filter(canWork))[0]?.id||null);setView('one')}
function renderOne(){
 const available=sortedTasks(state.tasks.filter(canWork)),picked=available.find(t=>t.id===state.oneTaskId)||available[0];
 app.append(el('div',{class:'one-top'},button(T('← Сегодня','← Today'),'quiet',()=>setView('today')),badge('ONE TASK')));
 if(!picked){app.append(panel(heading(T('Одна задача','One task'),T('Все доступные задачи завершены или заблокированы.','All available tasks are complete or blocked.')),button(T('К задачам','Go to tasks'),'primary',()=>setView('tasks'))));if(state.timer)app.append(timerPanel(true));return}
 const p=findProject(picked.projectId),choice=select('one-task',available.map(t=>[t.id,t.title]),picked.id,{onchange:e=>{state.oneTaskId=e.target.value;commit(T('Задача выбрана','Task selected'))}});
 const box=panel(heading(T('Сосредоточься на одной задаче','Focus on one task')),label(T('Текущая задача','Current task'),choice,true),el('div',{class:'one-task-card'},el('span',{class:'kicker'},p.title),el('h2',null,picked.title),el('div',{class:'badges'},priorityBadge(picked),badge(displayDate(picked.due))),picked.description&&el('p',null,picked.description),dependencyInfo(picked),taskTime(picked),actions(button(T('Завершить задачу','Complete task'),'primary',()=>{try{changeTask(picked,{status:'done'});state.oneTaskId=null;commit(T('Задача завершена','Task completed'))}catch(err){message(err.message,true)}},{id:'one-complete'}),button(T('Открыть карточку','Open task card'),'secondary',()=>openTaskEditor(picked)))));
 const timer=state.timer?timerPanel(true):panel(heading(T('Фокус по задаче','Task focus'),T('Сессия автоматически привяжется к этой задаче.','The session will be linked to this task.')),timerStartForm(picked),button(T('Записать время вручную','Log time manually'),'secondary',()=>manualTime(picked)));
 if(state.timer&&state.timer.taskId!==picked.id)timer.prepend(el('p',{class:'notice'},T('Уже есть активная сессия. Заверши её перед началом новой.','A session is already running. Finish it before starting another.')));
 app.append(el('div',{class:'one-layout'},box,timer))
}

function render(){
 v26DisposeDrag();
 v25MapObserver?.disconnect();v25Usage();
 if(timerLoop!==null){clearInterval(timerLoop);timerLoop=null}
 if(state.timer&&state.timer.running&&timerRemaining(state.timer)<=0){
  // Handle expiration while the tab was closed, preserving exactly one timer ID in history.
  const t=state.timer;if(state.sessions.length<1000&&!state.sessions.some(x=>x.id===t.id)){state.sessions.push({id:t.id,projectId:t.projectId,title:t.title,taskId:t.taskId,taskTitle:t.taskTitle,source:'timer',finishedAt:Math.min(now(),t.startedAt+t.remaining),elapsedMs:t.duration*60000})}state.timer=null;persist()
 }
 app.replaceChildren();
 const section=state.view==='detail'?'projects':state.view==='inbox'?'more':['calendar','review'].includes(state.view)?'focus':state.view==='one'?'today':state.view;
 for(const b of $$('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===section));
 const titles={today:T('Сегодня','Today'),projects:T('Проекты','Projects'),detail:T('Проект','Project'),tasks:T('Задачи','Tasks'),focus:T('План и фокус','Plan & focus'),more:T('Ещё','More'),inbox:T('Входящие','Inbox'),calendar:T('Календарь','Calendar'),review:T('Итоги недели','Week review'),one:T('Одна задача','One task')};
 $('#view-title').textContent=titles[state.view];$('#settings').hidden=state.view!=='more';$('#settings').open=state.view==='more';
 if(state.view==='projects')renderProjects();else if(state.view==='detail')renderDetail();else if(state.view==='today')renderToday();else if(state.view==='tasks')renderTasks();else if(state.view==='more')renderMore();else if(state.view==='inbox')app.append(inboxPanel());else if(state.view==='calendar')renderCalendar();else if(state.view==='review')renderReview();else if(state.view==='one')renderOne();else renderFocus();
 if(state.timer){updateClock();if(state.timer)timerLoop=window.setInterval(updateClock,250)}
}
// v22 local-only functionality. Deadlines are never rescheduled by work-block changes.
const newExtras=()=>({capacities:[],blocks:[],series:[],resumes:[]});
function validateExtras(raw,pids,tasks){
 if(raw===undefined)return newExtras();const e=object(raw),tid=new Set(tasks.map(x=>x.id));
 const taskRef=v=>{if(v===null)return null;if(!tid.has(identifier(v)))throw Error('task ref');return v};
 const projectRef=v=>{if(v===null)return null;if(!pids.has(identifier(v)))throw Error('project ref');return v};
 const capacities=array(e.capacities,366,x=>({id:requiredDate(x.id),minutes:integer(x.minutes,0,1440),buffer:integer(x.buffer,0,x.minutes)}));
 const blocks=array(e.blocks,1000,x=>({id:identifier(x.id),date:requiredDate(x.date),kind:enumValue(x.kind,['appointment','work']),title:text(x.title,200),minutes:integer(x.minutes,1,1440),taskId:x.kind==='appointment'?null:taskRef(x.taskId),done:bool(x.done)}));
 const series=array(e.series,100,x=>{
  const start=requiredDate(x.start),end=requiredDate(x.end),freq=enumValue(x.freq,['daily','weekly']);
  if(end<start||end>addDays(start,366))throw Error('series range');
  const validOriginal=d=>d>=start&&d<=end&&(freq==='daily'||Math.round((Date.parse(d+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000)%7===0);
  const exceptions=array(x.exceptions,367,v=>{const original=requiredDate(v.id),when=v.date===null?null:requiredDate(v.date);if(!validOriginal(original))throw Error('exception range');return{id:original,date:when,done:bool(v.done)}});
  return{id:identifier(x.id),title:text(x.title,200),start,end,freq,minutes:integer(x.minutes,1,1440),taskId:taskRef(x.taskId),exceptions}
 });
 const resumes=array(e.resumes,100,x=>({id:projectRef(x.id),last:string(x.last,500),next:string(x.next,500),taskId:taskRef(x.taskId),updatedAt:timestamp(x.updatedAt)}));
 for(const r of resumes)if(r.id===null||r.taskId&&tasks.find(t=>t.id===r.taskId)?.projectId!==r.id)throw Error('resume ref');
 return{capacities,blocks,series,resumes}
}
const HISTORY='gintoks-studio-history-v1',TRASH='gintoks-studio-trash-v1';
const clone=x=>JSON.parse(JSON.stringify(x));
function readSide(key){try{let v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v.slice(0,12):[]}catch{return[]}}
function writeSide(key,rows,cap=600000){
 try{if(localStorage.getItem(KEY)!==expectedRaw)return false}catch{return false}
 const list=rows.slice(0,12);while(list.length>1&&JSON.stringify(list).length>cap)list.pop();
 const raw=JSON.stringify(list);if(raw.length>cap)return false;try{localStorage.setItem(key,raw);return true}catch{return false}
}
function domain(s){const {view,selected,oneTaskId,timer,...rest}=s;return JSON.stringify(rest)}
let restoring=false;
function rememberPrevious(raw,next){
 if(restoring||!raw)return;try{
  const old=validate(raw);
  if(domain(old)===domain(next))return;
  const rows=readSide(HISTORY);const entry={id:id(),at:now(),raw:JSON.stringify(old)};
  if(rows[0]?.raw===entry.raw)return;
  writeSide(HISTORY,[entry,...rows].slice(0,5),700000);
 }catch{}
}
function trashEntity(kind,entity){
 const prev=clone(state),ids=new Set(kind==='project'?prev.tasks.filter(t=>t.projectId===entity.id).map(t=>t.id):[entity.id]);
 const data=kind==='project'?{project:entity,tasks:prev.tasks.filter(t=>ids.has(t.id)),plans:prev.plans.filter(p=>p.projectId===entity.id),sessionRefs:prev.sessions.filter(s=>s.projectId===entity.id).map(s=>({id:s.id,taskId:s.taskId})),resume:prev.extras.resumes.find(r=>r.id===entity.id)||null}:{task:entity,dependentIds:prev.tasks.filter(t=>t.dependsOn.includes(entity.id)).map(t=>t.id),sessionRefs:prev.sessions.filter(s=>s.taskId===entity.id).map(s=>({id:s.id,taskId:s.taskId}))};
 data.blockRefs=prev.extras.blocks.filter(b=>ids.has(b.taskId)).map(b=>({id:b.id,taskId:b.taskId}));data.seriesRefs=prev.extras.series.filter(b=>ids.has(b.taskId)).map(b=>({id:b.id,taskId:b.taskId}));data.resumeRefs=prev.extras.resumes.filter(r=>ids.has(r.taskId)).map(r=>({id:r.id,taskId:r.taskId}));const rec={id:id(),at:now(),kind,title:entity.title,data:clone(data)};
 if(!writeSide(TRASH,[rec,...readSide(TRASH)],900000))throw Error(T('Нет места для корзины. Скачай резервную копию и освободи место перед удалением.','Not enough room for trash. Export a backup and free space before deleting.'));
}
function detachExtras(ids,projectId=null){
 for(const b of state.extras.blocks)if(ids.has(b.taskId))b.taskId=null;
 for(const s of state.extras.series)if(ids.has(s.taskId))s.taskId=null;
 state.extras.resumes=state.extras.resumes.filter(r=>r.id!==projectId);
 for(const r of state.extras.resumes)if(ids.has(r.taskId))r.taskId=null
}
function restoreTrash(rec){
 const candidate=clone(state),d=object(rec.data);
 if(rec.kind==='project'){
  if(candidate.projects.some(p=>p.id===d.project.id))throw Error(T('Проект с этим ID уже существует','Project ID already exists'));
  candidate.projects.push(d.project);candidate.tasks.push(...d.tasks);candidate.plans.push(...d.plans);
  if(d.resume)candidate.extras.resumes.push(d.resume);
  const map=new Map(d.sessionRefs.map(x=>[x.id,x]));
  for(const s of candidate.sessions)if(!s.projectId&&map.has(s.id)){s.projectId=d.project.id;s.taskId=map.get(s.id).taskId}
 }else if(rec.kind==='task'){
  if(candidate.tasks.some(t=>t.id===d.task.id))throw Error(T('Задача с этим ID уже существует','Task ID already exists'));
  candidate.tasks.push(d.task);
  // Restore links only when the present graph remains valid; never silently change task statuses.
  for(const t of candidate.tasks)if(d.dependentIds.includes(t.id)&&!t.dependsOn.includes(d.task.id))t.dependsOn.push(d.task.id);
  for(const s of candidate.sessions)if(!s.taskId&&s.projectId===d.task.projectId&&d.sessionRefs.some(x=>x.id===s.id))s.taskId=d.task.id;
 }else throw Error('trash kind');
 for(const b of candidate.extras.blocks)if(!b.taskId){const ref=d.blockRefs?.find(v=>v.id===b.id);if(ref)b.taskId=ref.taskId}
 for(const b of candidate.extras.series)if(!b.taskId){const ref=d.seriesRefs?.find(v=>v.id===b.id);if(ref)b.taskId=ref.taskId}
 for(const b of candidate.extras.resumes)if(!b.taskId){const ref=d.resumeRefs?.find(v=>v.id===b.id);if(ref)b.taskId=ref.taskId}
 const checked=validate(JSON.stringify(candidate));if(!available)throw Error(T('Сохранение недоступно','Storage unavailable'));
 if(!confirmReset(T('Восстановить эту запись, сохранив текущие проекты и задачи?','Restore this record, preserving current projects and tasks?')))return;
 state=checked;commit(T('Запись восстановлена','Record restored'));
 if(available){writeSide(TRASH,readSide(TRASH).filter(x=>x.id!==rec.id),900000);render()}
}
function historyPanel(){
 const box=panel(heading(T('История изменений и корзина','History & trash'),T('До пяти локальных снимков перед изменениями. Снимки ограничены местом в браузере; экспорт JSON надёжнее.','Up to five local snapshots before edits, bounded by browser storage. A JSON export is more durable.')));
 const histories=readSide(HISTORY).filter(x=>typeof x.raw==='string');if(histories.length)box.append(button(T('Отменить последнее изменение','Undo last edit'),'primary',()=>snapshotPreview(histories[0])));
 for(const h of histories){let prev;try{prev=validate(h.raw)}catch{continue}
  box.append(el('div',{class:'v22-row','data-history':h.id},el('div',null,el('strong',null,new Date(h.at).toLocaleString(L)),el('small',null,prev.projects.length+' '+T(gtPluralRU(prev.projects.length,"проект","проекта","проектов"),'projects')+' · '+prev.tasks.length+' '+T(gtPluralRU(prev.tasks.length,"задача","задачи","задач"),'tasks'))),button(T('Предпросмотр','Preview'),'secondary',()=>snapshotPreview(h))))
 }
 if(!histories.length)box.append(empty(T('Снимков пока нет.','No snapshots yet.')));
 box.append(el('h3',null,T('Корзина','Trash')));
 for(const r of readSide(TRASH))if(r&&typeof r.title==='string'&&typeof r.id==='string')box.append(el('div',{class:'v22-row','data-trash':r.id},el('div',null,el('strong',null,r.title),el('small',null,T('Восстановление исходного ID. При конфликте изменения не применяются.','Restore the original ID. Conflicts prevent changes.'))),actions(button(T('Восстановить','Restore'),'secondary',()=>{try{restoreTrash(r)}catch(e){message(e.message||T('Конфликт данных','Data conflict'),true)}}),button(T('Очистить запись','Permanently remove'),'danger',()=>{if(confirmReset(T('Удалить эту запись из корзины без восстановления?','Permanently remove this trash item?'))){writeSide(TRASH,readSide(TRASH).filter(x=>x.id!==r.id),900000);render()}}))));
 return box
}
function snapshotPreview(h){
 try{const p=validate(h.raw),d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Предпросмотр восстановления','Restore preview')),el('p',null,new Date(h.at).toLocaleString(L)),el('p',null,T('Проекты: ','Projects: ')+state.projects.length+' → '+p.projects.length+' · '+T('Задачи: ','Tasks: ')+state.tasks.length+' → '+p.tasks.length+' · '+T('Заметки, планы и история времени будут восстановлены вместе.','Notes, plans and time history will be restored together.')),el('ul',null,p.projects.slice(0,20).map(x=>el('li',null,x.title))),el('p',{class:'muted'},T('Это откат всего рабочего пространства, а не только показанных проектов. Активный фокус не запускается автоматически.','This rolls back the full workspace, not just displayed projects. Focus is not restarted automatically.')),actions(button(T('Восстановить снимок','Restore snapshot'),'primary',()=>{
  try{if(!available)throw Error(T('Сохранение недоступно','Storage unavailable'));if(!confirmReset(T('Текущая версия будет сохранена как снимок, если хватит места. Применить откат?','Current state will be kept as a snapshot if space permits. Roll back?')))return;
   if(!writeSide(HISTORY,[{id:id(),at:now(),raw:JSON.stringify(state)},...readSide(HISTORY)].slice(0,5),700000))throw Error(T('Нет места для снимка текущего состояния. Скачай копию.','No room for current-state checkpoint. Export a backup.'));
   p.timer=null;state=p;state.view='more';restoring=true;try{commit(T('Снимок восстановлен','Snapshot restored'))}finally{restoring=false}d.close();
  }catch(e){message(e.message,true)}
 }),button(T('Отмена','Cancel'),'secondary',()=>d.close())));if(!d.open)d.showModal()
 }catch(e){message(e.message,true)}
}
// Schedule work separately from deadlines. A series exception is keyed by original occurrence.
const dayDiff=(a,b)=>Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/86400000);
function seriesOriginal(s,d){return d>=s.start&&d<=s.end&&(s.freq==='daily'||dayDiff(d,s.start)%7===0)}
function seriesOn(day){
 const result=[];for(const s of state.extras.series){
  const ex=s.exceptions.find(e=>e.id===day);
  if(seriesOriginal(s,day)&&(!ex||ex.date===day))result.push({series:s,original:day,date:day,done:!!ex?.done});
  for(const e of s.exceptions)if(e.id!==day&&e.date===day)result.push({series:s,original:e.id,date:day,done:e.done})
 }return result
}
function dayRows(day){return [...state.extras.blocks.filter(b=>b.date===day).map(b=>({...b,block:b})),...seriesOn(day).map(x=>({kind:'work',title:x.series.title,minutes:x.series.minutes,taskId:x.series.taskId,done:x.done,series:x.series,original:x.original,date:day}))]}
function capacityFor(day){return state.extras.capacities.find(x=>x.id===day)||{id:day,minutes:240,buffer:30}}
let realDay=today();
function applyOccurrence(s,original,newDate,done=false){
 if(!seriesOriginal(s,original))throw Error('invalid occurrence');
 if(newDate!==null)requiredDate(newDate);
 let e=s.exceptions.find(x=>x.id===original);if(e){e.date=newDate;e.done=done}else{s.exceptions.push({id:original,date:newDate,done})}
}
function blockEditor(day,block=null,suggested=null){
 const d=$('#quick-dialog'),box=$('#quick-content'),tasks=state.tasks.filter(activeTask),kind=select('kind',[['work',T('Рабочий блок','Work block')],['appointment',T('Встреча / фиксированное дело','Appointment / fixed commitment')]],block?.kind||'work'),task=select('task',[['',T('Без привязки','No linked task')],...tasks.map(t=>[t.id,findProject(t.projectId).title+' · '+t.title])],block?.taskId||suggested?.id||''),title=input('title',block?.title||suggested?.title||'',{maxlength:200}),mins=input('minutes',String(block?.minutes||Math.min(1440,suggested?.estimateMinutes||30)),{required:true,type:'number',min:1,max:1440,step:1});
 if(block?.taskId&&!tasks.some(t=>t.id===block.taskId)){const t=findTask(block.taskId);if(t){task.append(option(t.id,t.title,true));task.value=t.id}}
 kind.addEventListener('change',()=>{task.disabled=kind.value==='appointment';if(task.disabled)task.value=''});task.disabled=kind.value==='appointment';
 task.addEventListener('change',()=>{const t=findTask(task.value);if(t){title.value=t.title;if(t.estimateMinutes)mins.value=String(Math.min(1440,t.estimateMinutes))}});
 box.replaceChildren(heading(block?T('Изменить блок','Edit block'):T('Новый блок','New block')),form([label(T('Тип','Type'),kind,true),label(T('Задача','Task'),task,true),label(T('Название','Title'),title,true),label(T('Дата работы, не дедлайн','Work date, not deadline'),input('date',block?.date||day,{type:'date',required:true})),label(T('Минут','Minutes'),mins),submit(T('Сохранить блок','Save block'),{class:'button primary wide'})],fd=>{
  const t=fd.get('kind')==='work'?findTask(fd.get('task')):null,v={id:block?.id||id(),date:requiredDate(fd.get('date')),kind:enumValue(fd.get('kind'),['work','appointment']),title:text(fd.get('title')||t?.title||'',200),minutes:integer(Number(fd.get('minutes')),1,1440),taskId:t?.id||null,done:block?.done||false};
  if(t?.due&&v.date>t.due&&!(block&&block.date===v.date)&&!confirmReset(T('Работа запланирована позже срока задачи. Дедлайн не изменится. Продолжить?','Work is scheduled after the task deadline. The deadline stays unchanged. Continue?')))return;
  if(block)Object.assign(block,v);else{requireLimit(state.extras.blocks,1000);state.extras.blocks.push(v)}realDay=v.date;d.close();commit(T('Блок сохранён, сроки задач не изменены','Block saved; task deadlines unchanged'))
 }));if(!d.open)d.showModal()
}
function seriesEditor(day){
 const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Новая серия','New recurrence')),form([label(T('Название','Title'),input('title','',{required:true,maxlength:200}),true),label(T('Задача (необязательно)','Linked task (optional)'),select('task',[['',T('Без задачи','No task')],...state.tasks.filter(activeTask).map(t=>[t.id,t.title])],''),true),label(T('Начало','Start'),input('start',day,{required:true,type:'date'})),label(T('До включительно','End inclusive'),input('end',addDays(day,28),{required:true,type:'date'})),label(T('Повтор','Repeat'),select('freq',[['daily',T('Каждый день','Daily')],['weekly',T('Каждую неделю','Weekly')]],'weekly')),label(T('Минут','Minutes'),input('minutes','30',{required:true,type:'number',min:1,max:1440})),submit(T('Создать серию','Create recurrence'),{class:'button primary wide'})],fd=>{
  requireLimit(state.extras.series,100);const start=requiredDate(fd.get('start')),end=requiredDate(fd.get('end'));if(end<start||end>addDays(start,366))throw Error(T('Период до 366 дней','Use a range of up to 366 days'));state.extras.series.push({id:id(),title:text(fd.get('title'),200),start,end,freq:enumValue(fd.get('freq'),['daily','weekly']),minutes:integer(Number(fd.get('minutes')),1,1440),taskId:findTask(fd.get('task'))?.id||null,exceptions:[]});realDay=start;d.close();commit(T('Серия создана','Recurrence created'))}));if(!d.open)d.showModal()
}
function moveOccurrence(row){
 const d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Перенести только этот повтор','Move this occurrence only'),row.title),form([label(T('Новая дата','New date'),input('date',addDays(row.date,1),{required:true,type:'date'}),true),el('p',{class:'muted wide'},T('Другие повторы и срок задачи останутся прежними.','Other occurrences and task deadlines stay unchanged.')),submit(T('Перенести','Move'),{class:'button primary wide'})],fd=>{const newDate=requiredDate(fd.get('date')),t=findTask(row.taskId);if(t?.due&&newDate>t.due&&!confirmReset(T('Новая дата позже срока задачи. Перенести только работу?','New work date is after the task deadline. Move only work?')))return;applyOccurrence(row.series,row.original,newDate,row.done);realDay=newDate;d.close();commit(T('Только этот повтор перенесён','Only this occurrence moved'))}));if(!d.open)d.showModal()
}
function realDayPanel(day=realDay){
 const c=capacityFor(day),rows=dayRows(day),appointments=rows.filter(x=>x.kind==='appointment').reduce((n,x)=>n+x.minutes,0),work=rows.filter(x=>x.kind==='work').reduce((n,x)=>n+x.minutes,0),availableWork=Math.max(0,c.minutes-c.buffer-appointments),overflow=Math.max(0,work+c.buffer+appointments-c.minutes),free=Math.max(0,c.minutes-c.buffer-appointments-work);
 const box=panel(heading(T('Реальный день','Realistic day'),T('Рабочий бюджет времени, встречи и буфер. Сроки и рабочие блоки независимы.','Time capacity, fixed commitments and buffer. Deadlines and work blocks are independent.')));box.classList.add('v22-real-day');box.dataset.date=day;
 box.append(label(T('День','Day'),input('real-day',day,{type:'date',required:true,onchange:e=>{try{realDay=requiredDate(e.target.value);if(state.view==='calendar'){calendarDay=realDay;calendarMonth=realDay.slice(0,7)}render()}catch(x){message(x.message,true)}}})),
 el('div',{class:'v22-capacity'},metric(c.minutes,T('Доступно, мин','Available min')),metric(appointments,T('Встречи','Appointments')),metric(work,T('Работа','Work')),metric(c.buffer,T('Буфер','Buffer')),metric(overflow?'-'+overflow:free,overflow?T('Перегруз','Overbooked'):T('Свободно','Free'))),
 el('meter',{min:0,max:Math.max(1,c.minutes,appointments+work+c.buffer),value:appointments+work+c.buffer,'aria-label':T('Занятые минуты','Allocated minutes')}),
 form([label(T('Бюджет дня, мин','Day capacity, min'),input('capacity',String(c.minutes),{type:'number',required:true,min:0,max:1440})),label(T('Буфер, мин','Buffer, min'),input('buffer',String(c.buffer),{type:'number',required:true,min:0,max:1440})),submit(T('Сохранить бюджет','Save capacity'),{class:'button primary wide'})],fd=>{const minutes=integer(Number(fd.get('capacity')),0,1440),buffer=integer(Number(fd.get('buffer')),0,minutes),old=state.extras.capacities.find(x=>x.id===day);if(old)Object.assign(old,{minutes,buffer});else{requireLimit(state.extras.capacities,366);state.extras.capacities.push({id:day,minutes,buffer})}commit(T('Бюджет сохранён','Capacity saved'))}));
 const list=el('div',{class:'v22-block-list'});for(const r of rows){
  const t=findTask(r.taskId),bad=t&&blocked(t),late=t?.due&&day>t.due;
  const toggle=el('input',{type:'checkbox',checked:r.done,'aria-label':T('Выполнено: ','Done: ')+r.title,onchange:e=>{if(r.block)r.block.done=e.target.checked;else applyOccurrence(r.series,r.original,day,e.target.checked);commit(T('Отмечен рабочий блок, не сама задача','Work block marked; task itself unchanged'))}});
  list.append(el('article',{class:'v22-row','data-block':r.block?.id||r.series.id+'-'+r.original},el('div',null,el('strong',null,r.title),el('small',null,r.minutes+' '+T('мин','min')+' · '+(r.kind==='appointment'?T('Встреча','Appointment'):r.series?T('Повтор','Recurring work'):T('Работа','Work'))),bad&&badge(T('Задача заблокирована','Task blocked'),'late'),late&&badge(T('После дедлайна','After deadline'),'late')),actions(toggle,button(r.block?T('Изменить','Edit'):T('Перенести повтор','Move occurrence'),'secondary',()=>r.block?blockEditor(day,r.block):moveOccurrence(r)),button(r.block?T('Удалить','Delete'):T('Пропустить','Skip'),'danger',()=>{if(!confirmReset(T('Удалить/пропустить только этот блок? Дедлайн не меняется.','Remove/skip this block only? Deadline remains unchanged.')))return;if(r.block)state.extras.blocks=state.extras.blocks.filter(b=>b.id!==r.block.id);else applyOccurrence(r.series,r.original,null,false);commit(T('План дня обновлён','Day plan updated'))}))))
 }
 box.append(rows.length?list:empty(T('Нет запланированных блоков.','No scheduled work blocks.')),actions(button(T('＋ Блок','＋ Block'),'primary',()=>blockEditor(day)),button(T('＋ Повтор','＋ Recurrence'),'secondary',()=>seriesEditor(day))));
 if(overflow){const choices=rows.filter(r=>r.kind==='work'&&!r.done).sort((a,b)=>['low','normal','high'].indexOf(findTask(a.taskId)?.priority||'normal')-['low','normal','high'].indexOf(findTask(b.taskId)?.priority||'normal')||b.minutes-a.minutes);box.append(el('div',{class:'v22-overload notice warning'},el('strong',null,T('Не помещается: ','Overbooked: ')+overflow+' '+T('мин','min')),el('p',null,T('Сначала рассмотри перенос низкоприоритетной работы. Встречи, буфер и сроки не меняются автоматически.','Consider moving lower-priority work first. Appointments, buffer and deadlines never move automatically.')),choices.slice(0,3).map(r=>button(T('Перенести: ','Move: ')+r.title,'secondary',()=>r.block?blockEditor(day,r.block):moveOccurrence(r)))))}
 const scheduled=new Set(rows.map(r=>r.taskId).filter(Boolean)),candidates=sortedTasks(state.tasks.filter(t=>activeTask(t)&&t.due&&t.due<=day&&!scheduled.has(t.id))).slice(0,6);if(candidates.length)box.append(el('details',{class:'v22-detail'},el('summary',null,T('Задачи без рабочего блока','Tasks without work blocks')+' · '+candidates.length),el('p',{class:'muted'},T('Срок не означает выделенное время. Выбери задачу для планирования.','A deadline is not allocated work time. Choose a task to plan.')),candidates.map(t=>el('div',{class:'v22-row'},el('div',null,el('strong',null,t.title),el('small',null,displayDate(t.due)+' · '+(t.estimateMinutes??'—')+' '+T('мин','min')),blocked(t)?badge(T('Ожидает зависимость','Waiting for prerequisite'),'late'):null),button(T('Запланировать','Schedule'),'secondary',()=>blockEditor(day,null,t))))));
 if(state.extras.series.length)box.append(el('details',{class:'v22-detail'},el('summary',null,T('Все серии','All recurrences')),state.extras.series.map(s=>el('div',{class:'v22-row'},el('div',null,el('strong',null,s.title),el('small',null,s.start+' → '+s.end+' · '+s.freq+' · '+s.exceptions.length+' '+T(gtPluralRU(s.exceptions.length,"исключение","исключения","исключений"),'exceptions'))),button(T('Удалить серию','Delete series'),'danger',()=>{if(confirmReset(T('Удалить серию и её исключения? Сроки задач не затрагиваются.','Delete this series and its exceptions? Task deadlines unaffected.'))){state.extras.series=state.extras.series.filter(v=>v.id!==s.id);commit(T('Серия удалена','Recurrence deleted'))}})))));
 box.append(el('p',{class:'muted'},T('Доступное рабочее время после встреч и буфера: ','Work capacity after appointments and buffer: ')+availableWork+' '+T('мин. Завершённые блоки остаются частью бюджета дня.','min. Completed blocks remain part of the day’s capacity.')));
 return box
}
// Resume context per project, retained on reload; explicitly start 15-min focus.
function resumeEditor(p){
 const cur=state.extras.resumes.find(r=>r.id===p.id),d=$('#quick-dialog'),box=$('#quick-content');
 box.replaceChildren(heading(T('Сохранить точку остановки','Save your stopping point'),p.title),form([label(T('Где остановился','Where I stopped'),el('textarea',{name:'last',maxlength:500,rows:2},cur?.last||''),true),label(T('Следующее действие','Next action'),el('textarea',{name:'next',maxlength:500,rows:2},cur?.next||''),true),label(T('Связанная задача','Linked task'),select('task',[['',T('Без задачи','No task')],...state.tasks.filter(t=>t.projectId===p.id).map(t=>[t.id,t.title])],cur?.taskId||''),true),submit(T('Сохранить контекст','Save context'),{class:'button primary wide'})],fd=>{const next={id:p.id,last:string(fd.get('last'),500),next:string(fd.get('next'),500),taskId:findTask(fd.get('task'))?.id||null,updatedAt:now()};if(cur)Object.assign(cur,next);else state.extras.resumes.push(next);d.close();commit(T('Контекст сохранён','Context saved'))}));if(!d.open)d.showModal()
}
function resumePanel(p=null){
 const r=p?state.extras.resumes.find(v=>v.id===p.id):state.extras.resumes.filter(v=>findProject(v.id)?.status==='active').sort((a,b)=>b.updatedAt-a.updatedAt)[0];const proj=p||findProject(r?.id),t=findTask(r?.taskId);
 const box=panel(heading(T('Продолжить работу','Pick up where you left off'),proj?.title||T('Короткая заметка в конце дня','A quick note at the end of your day')));
 if(r){box.append(el('p',{class:'v22-context'},el('strong',null,T('Остановился: ','Stopped at: ')),r.last||'—'),el('p',{class:'v22-context'},el('strong',null,T('Дальше: ','Next: ')),r.next||'—'),el('small',null,new Date(r.updatedAt).toLocaleString(L)),actions(button(T('Проект','Project'),'secondary',()=>openProject(proj.id)),t?button(T('Задача','Task'),'secondary',()=>openTaskEditor(t)):null,button(T('Фокус 15 минут','Focus 15 min'),'primary',()=>{try{if(state.timer){setView('focus');return}if(proj.status!=='active'||t&&!canWork(t))throw Error(T('Связанная задача пока не доступна для работы','Linked task is not ready'));state.selected=proj.id;state.view='focus';const fd=new FormData();fd.set('project',proj.id);fd.set('task',t?.id||'');fd.set('duration','15');startTimer(fd)}catch(e){message(e.message,true)}},{disabled:proj.status!=='active'||!!(t&&!canWork(t))})));
 }else box.append(empty(T('Запиши, где остановился и что сделать следующим шагом.','Write where you stopped and what to do next.')));
 if(proj)box.append(button(T('Сохранить / изменить контекст','Save / edit context'),'secondary',()=>resumeEditor(proj)));else if(state.projects.length)box.append(button(T('Выбрать проект','Choose project'),'secondary',()=>setView('projects')));
 return box
}
// Deterministic RU/EN quick capture. All interpreted fields editable before save.
function parseNatural(raw){
 let title=text(raw,240),due='',minutes=null;
 const duration=title.match(/(?:[,;]\s*|\s+)(\d{1,4})\s*(мин(?:ут[ыа]?)?|min(?:ute)?s?|ч(?:ас(?:а|ов)?)?|h(?:r(?:s)?|ours?)?)\.?\s*$/iu);
 if(duration){minutes=Number(duration[1])*(/^(ч|h)/i.test(duration[2])?60:1);if(minutes<1||minutes>10080)throw Error(T('Длительность от 1 до 10080 минут','Duration 1–10080 minutes'));title=title.slice(0,duration.index).trim()}
 const token=title.match(/(?:[,;]\s*|\s+)(\d{4}-\d{2}-\d{2}|послезавтра|завтра|сегодня|day after tomorrow|tomorrow|today)\s*$/iu);
 if(token){const v=token[1].toLowerCase();due=/^\d/.test(v)?requiredDate(v):addDays(today(),['послезавтра','day after tomorrow'].includes(v)?2:['завтра','tomorrow'].includes(v)?1:0);title=title.slice(0,token.index).trim()}
 title=title.replace(/[,;]\s*$/,'').trim();return{title:text(title,200),due,minutes}
}
function quickCapture(seed=null){
 const d=$('#quick-dialog'),box=$('#quick-content');const title=input('line',seed?.title||'',{required:true,maxlength:240,placeholder:T('Отправить макет завтра, 30 мин','Send draft tomorrow, 30 min')});const output=el('div',{class:'v22-capture-preview'});
 const parse=()=>{try{const p=parseNatural(title.value);show(p)}catch(e){message(e.message,true)}};
 function show(p){
  output.replaceChildren(form([label(T('Название','Title'),input('title',p.title,{required:true,maxlength:200}),true),label(T('Проект','Project'),select('project',[['',T('Входящие (без проекта)','Inbox (no project)')],...projectOptions()],getSelected()?.id||''),true),label(T('Срок','Due'),input('due',p.due,{type:'date'})),label(T('Минут','Minutes'),input('estimate',p.minutes??'',{type:'number',min:1,max:10080,step:1})),el('p',{class:'muted wide'},T('Проверь распознанные поля. Сохранение только после подтверждения.','Check parsed fields. Nothing is saved until confirmation.')),submit(T('Создать','Create'),{class:'button primary wide'})],fd=>{const title=text(fd.get('title'),200),p=findProject(fd.get('project')),due=date(fd.get('due')),estimate=readEstimate(fd.get('estimate'));if(p){makeTask(p.id,title,'planned',due,'','normal',estimate);state.selected=p.id}else{if(due||estimate)throw Error(T('Чтобы сохранить дату и время, выбери проект или очисти поля.','Choose a project to retain date and duration, or clear those fields.'));requireLimit(state.inbox,200);state.inbox.push({id:id(),title})}d.close();commit(T('Запись создана','Capture created'))}))
 }
 box.replaceChildren(heading(T('Одна строка','One-line capture'),seed?.source==='worlds'?T('Из Worlds: предложение, ещё ничего не сохранено.','From Worlds: proposed capture, nothing saved yet.'):T('RU/EN: сегодня, завтра, послезавтра, ISO-дата, минуты или часы.','RU/EN: today, tomorrow, day after tomorrow, ISO date, minutes or hours.')),form([label(T('Быстрый ввод','Quick input'),title,true),submit(T('Предпросмотр','Preview'),{class:'button primary wide'})],parse),output,button(T('Отмена','Cancel'),'secondary',()=>d.close()));if(seed)show({title:seed.title,due:'',minutes:null});if(!d.open)d.showModal()
}
function captureFromHash(){
 const h=location.hash;if(!h.startsWith('#capture='))return false;
 // Remove untrusted payload from address even on failure. No automatic write.
 history.replaceState(null,'',location.pathname+location.search);
 try{const encoded=h.slice(9);if(!/^[A-Za-z0-9_-]{1,2048}$/.test(encoded))throw Error('invalid');const bytes=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(encoded.length/4)*4,'=')),c=>c.charCodeAt(0)),v=object(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));if(v.v!==1||v.source!=='worlds')throw Error('invalid');quickCapture({source:'worlds',title:text(v.title,200)});return true}catch{message(T('Предложение не распознано. Данные не изменены.','Capture proposal not recognized. No data changed.'),true);return false}
}
// Import Trello JSON and CSV as independent projects.
function csvRecords(raw){
 const rows=[];let row=[],field='',q=false,afterQuote=false;
 const finish=()=>{row.push(field);field='';afterQuote=false;if(row.length>30)throw Error('CSV columns')};
 for(let i=0;i<raw.length;i++){const c=raw[i];if(q){if(c==='"'&&raw[i+1]==='"'){field+='"';i++}else if(c==='"'){q=false;afterQuote=true}else field+=c;continue}
 if(c==='"'&&!field&&!afterQuote){q=true;continue}if(c===','||c==='\n'||c==='\r'){finish();if(c!==','){if(c==='\r'&&raw[i+1]==='\n')i++;if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>501)throw Error('CSV rows')}continue}
 if(c==='"'||afterQuote)throw Error('CSV quote');field+=c;if(field.length>20000)throw Error('CSV field')}
 if(q)throw Error('CSV quote');if(row.length||field||afterQuote){finish();if(row.some(v=>v.trim()))rows.push(row)}if(rows.length>501)throw Error('CSV rows');return rows
}
function importStatus(v,done=false){if(done===true||/^(done|complete|completed|готово|завершено|выполнено)$/i.test(String(v||'').trim()))return'done';if(/^(doing|in progress|в работе)$/i.test(String(v||'').trim()))return'doing';if(/^(review|проверка)$/i.test(String(v||'').trim()))return'review';return'planned'}
function parseForeign(raw,type){
 if(raw.length>1000000)throw Error('size');let name='',rows=[],skipped=0,invalidDates=0,shortened=0,extras='';
 const trim=(v,max)=>{v=String(v??'').trim();if(v.length>max){shortened++;v=v.slice(0,max)}return v};
 const due=v=>{if(!v)return'';try{return date(String(v).slice(0,10))}catch{invalidDates++;return''}};
 if(type==='json'){
 const source=object(JSON.parse(raw));if(!Array.isArray(source.cards)||source.cards.length>1000)throw Error('Trello cards');name=trim(source.name||'Trello',110);const lists=new Map((Array.isArray(source.lists)?source.lists:[]).slice(0,1000).map(x=>[x.id,String(x.name||'')]));
 for(const c of source.cards){if(!c||typeof c!=='object'||c.closed===true){skipped++;continue}const title=trim(c.name,200);if(!title){skipped++;continue}
 rows.push({title,description:trim(c.desc||'',1000),due:due(c.due),status:importStatus(lists.get(c.idList),c.dueComplete===true),estimateMinutes:null})}
 extras=T('Участники, вложения, комментарии, метки, чек-листы и списки не переносятся. Архивные карточки пропущены. Неизвестные этапы станут запланированными; даты фактического завершения не переносятся.','Members, attachments, comments, labels, checklists and original lists are not imported. Archived cards skipped. Unknown stages become Planned; completion timestamps are not imported.')
 }else{
 const data=csvRecords(raw.replace(/^\uFEFF/,''));if(!data.length)throw Error('CSV empty');const header=data.shift().map(x=>norm(x));const find=(...names)=>header.findIndex(x=>names.includes(x)),ti=find('title','name','card name','task','название','задача'),di=find('description','desc','описание'),du=find('due','due date','date','срок','дата'),st=find('status','list','этап','статус'),mi=find('estimate','minutes','минут','оценка');if(ti<0)throw Error('CSV title');name=T('Импорт CSV','CSV import');
 for(const row of data){if(row.length!==header.length){skipped++;continue}const title=trim(row[ti],200);if(!title){skipped++;continue}const min=Number(row[mi]||0);rows.push({title,description:trim(row[di]||'',1000),due:due(row[du]),status:importStatus(row[st]),estimateMinutes:Number.isSafeInteger(min)&&min>=1&&min<=10080?min:null})}
 extras=T('Неизвестные колонки не переносятся. Поддерживаются title/name/task, description, due, status, minutes. Неизвестные этапы станут запланированными.','Unknown columns are not imported. Supported: title/name/task, description, due, status, minutes. Unknown stages become Planned.')
 }if(!rows.length||rows.length>500)throw Error('row limits');return{name,rows,skipped,invalidDates,shortened,extras}
}
function importForeign(file){
 if(!file||file.size>1000000){message(T('Файл должен быть до 1 МБ','File must be under 1 MB'),true);return}
 file.text().then(raw=>{try{
 const type=file.name.toLowerCase().endsWith('.json')?'json':file.name.toLowerCase().endsWith('.csv')?'csv':null;if(!type)throw Error('format');
 const data=parseForeign(raw,type),d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Предпросмотр импорта','Import preview'),data.rows.length+' '+T(gtPluralRU(data.rows.length,"задача","задачи","задач"),'tasks')+' · '+data.skipped+' '+T('пропущено','skipped')+' · '+data.invalidDates+' '+T(gtPluralRU(data.invalidDates,"неверная дата","неверные даты","неверных дат"),'invalid dates')+' · '+data.shortened+' '+T('полей сокращено','fields shortened')),el('p',null,data.extras),el('p',{class:'muted'},T('Будет создан новый проект. Повторный импорт создаёт отдельную копию. Текущие записи не заменяются.','Creates a new project. Re-import creates another copy. Current records remain unchanged.')),el('ul',{class:'v22-import-list'},data.rows.map(r=>el('li',null,r.title+' · '+statusLabels[r.status]+' · '+displayDate(r.due)))),form([label(T('Имя нового проекта','New project name'),input('name',data.name,{required:true,maxlength:110}),true),submit(T('Импортировать новый проект','Import new project'),{class:'button primary wide'})],fd=>{
  if(state.projects.length>=100||state.tasks.length+data.rows.length>500)throw Error(T('Недостаточно места','Not enough room'));
  const name=text(fd.get('name'),110),before=clone(state);
  try{const p=createProject(name);for(const row of data.rows){const t=makeTask(p.id,row.title,row.status,row.due,row.description,'normal',row.estimateMinutes);t.completedAt=null}validate(JSON.stringify(state))}catch(e){state=before;throw e}
  d.close();commit(T('Новый проект импортирован','New project imported'))
 }),button(T('Отмена','Cancel'),'secondary',()=>d.close()));if(!d.open)d.showModal()
 }catch(e){message(T('Файл CSV/Trello JSON не прошёл проверку. Данные не изменены.','CSV/Trello JSON validation failed. No data changed.')+' ('+e.message+')',true)}}).catch(()=>message(T('Не удалось прочитать файл','Could not read file'),true))
}
function foreignImportPanel(){const ctl=input('foreign-file','',{type:'file',accept:'.csv,.json',onchange:e=>{const f=e.target.files?.[0];e.target.value='';importForeign(f)}});return panel(heading(T('Импорт Trello / CSV','Trello / CSV import'),T('Локально; ничего не отправляется. Сначала список задач и потерь, потом независимый проект.','Local only, nothing uploaded. Review tasks and omissions before creating a separate project.')),label(T('Файл до 1 МБ','File up to 1 MB'),ctl,true))}
// Explain downstream deadline conflicts and critical impact without changing dates.
function impactFor(t){
 const found=new Set(),pending=[t.id];while(pending.length){const target=pending.pop();for(const x of state.tasks)if(x.id!==t.id&&!found.has(x.id)&&x.status!=='done'&&x.dependsOn.includes(target)){found.add(x.id);pending.push(x.id)}}
 const downstream=state.tasks.filter(x=>found.has(x.id));return downstream.sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'))
}
function dependencyImpact(t){
 const downstream=impactFor(t),conflicts=t.dependsOn.map(findTask).filter(x=>x&&x.status!=='done'&&x.due&&t.due&&x.due>t.due);
 if(!downstream.length&&!conflicts.length)return null;
 return el('details',{class:'v22-detail'},el('summary',null,T('Последствия задержки','Delay impact')+' · '+downstream.length),el('p',{class:'muted'},T('Эти задачи зависят прямо или косвенно. Сроки не меняются автоматически.','These tasks depend directly or indirectly. Deadlines never change automatically.')),downstream.map(x=>el('div',{class:'v22-row'},el('div',null,el('strong',null,x.title),el('small',null,displayDate(x.due))),x.due&&t.due&&x.due<t.due?badge(T('Срок раньше зависимости','Deadline before prerequisite'),'late'):null,button(T('Открыть','Open'),'quiet',()=>openTaskEditor(x)))),conflicts.map(x=>el('p',{class:'notice warning'},T('Срок зависимости позже этой задачи: ','Prerequisite deadline is later than this task: ')+x.title)))
}

// Studio v23: visual work-week, explicit overdue decisions, week review, proportional timeline.
// Local version 3 is backward-readable; triage is optional task metadata. A cancelled task remains a task,
// never silently becomes a completion. No one is contacted by a local handoff.
function validateResolution(r){
 if(r===null)return null;r=object(r);const kind=enumValue(r.kind,['rescheduled','delegated','cancelled']);
 const who=string(r.who,120),reason=string(r.reason,500),previousDue=date(r.previousDue),at=timestamp(r.at);
 if(kind==='delegated'&&!who.trim())throw Error('delegate');return{kind,who,reason,previousDue,at}
}
function isCancelled(t){return !!t&&t.resolution?.kind==='cancelled'}
function isOpen(t){return !!t&&t.status!=='done'&&!isCancelled(t)}
function resolutionName(r){return r.kind==='cancelled'?T('Отменено','Cancelled'):r.kind==='delegated'?T('Передать / ожидать','Handoff / waiting'):T('Срок перенесён','Rescheduled')}
function resolutionSummary(t,controls=true){
 const r=t.resolution;if(!r)return null;
 const box=el('div',{class:'v23-resolution','data-resolution':r.kind},badge(resolutionName(r),r.kind==='cancelled'?'subtle':''),r.who&&el('strong',null,r.who),r.reason&&el('p',null,r.reason),el('small',null,T('Предыдущий срок: ','Previous due: ')+displayDate(r.previousDue)+' · '+new Date(r.at).toLocaleDateString(L)));
 if(controls)box.append(button(r.kind==='cancelled'?T('Вернуть задачу','Reopen task'):T('Снять отметку','Clear decision'),'secondary',()=>{if(!confirmReset(T('Снять решение? Текущий срок и история времени не меняются.','Clear this decision? Current due date and time history remain.')))return;delete t.resolution;commit(T('Решение снято','Decision cleared'))}));return box
}
function triageEditor(t){
 if(!isOpen(t)||!t.due||t.due>=today())return;
 const d=$('#quick-dialog'),box=$('#quick-content'),choose=select('triage-kind',[['rescheduled',T('Перенести','Reschedule')],['delegated',T('Передать / ждать другого','Handoff / wait for someone')],['cancelled',T('Отменить работу','Cancel work')]],'rescheduled'),newDue=input('triage-due',today(),{type:'date',required:true,min:today()}),who=input('triage-who','',{maxlength:120}),reason=el('textarea',{name:'triage-reason',rows:3,maxlength:500}),dueLabel=label(T('Новый срок','New due date'),newDue,true),whoLabel=label(T('Кому планируешь передать','Intended recipient'),who,true),preview=el('p',{class:'notice wide','data-triage-preview':'true'}),refresh=()=>{const v=choose.value;dueLabel.hidden=v!=='rescheduled';newDue.disabled=v!=='rescheduled';whoLabel.hidden=v!=='delegated';who.disabled=v!=='delegated';who.required=v==='delegated';preview.textContent=v==='rescheduled'?T('Изменится только срок этой задачи. Связанные сроки и рабочие блоки не меняются.','Only this task’s due date changes. Related deadlines and work blocks remain unchanged.'):v==='delegated'?T('Это личная отметка: человек не получит приглашение или задачу автоматически.','This is a private reminder: no invitation or task is sent automatically.'):T('Задача останется в истории, не будет считаться завершённой, её зависимости останутся незакрытыми. Рабочие блоки нужно пересмотреть вручную.','The task remains in history, is not counted as completed, and does not satisfy dependencies. Review its work blocks manually.')};choose.addEventListener('change',refresh);refresh();
 box.replaceChildren(heading(T('Разобрать просрочку','Resolve overdue task'),t.title+' · '+displayDate(t.due)),form([label(T('Решение','Decision'),choose,true),dueLabel,whoLabel,label(T('Почему / следующий шаг','Reason / next step'),reason,true),preview,el('p',{class:'muted wide'},T('Зависит других задач: ','Dependent open tasks: ')+impactFor(t).filter(isOpen).length),submit(T('Применить решение','Apply decision'),{class:'button primary wide'})],fd=>{
  const current=findTask(t.id);if(!current||!isOpen(current)||!current.due||current.due>=today())throw Error(T('Задача изменилась. Открой её снова.','Task changed. Reopen it.'));
  const kind=enumValue(fd.get('triage-kind'),['rescheduled','delegated','cancelled']),previousDue=current.due,who=kind==='delegated'?text(fd.get('triage-who'),120):'',reason=string(fd.get('triage-reason'),500);let nextDue=previousDue;
  if(kind==='rescheduled'){nextDue=requiredDate(fd.get('triage-due'));if(nextDue<today())throw Error(T('Выбери сегодня или будущий день','Choose today or a future day'));}
  if(kind==='cancelled'&&state.timer?.taskId===current.id)throw Error(T('Сначала заверши активный таймер задачи','Finish the active task timer first'));
  if(!confirmReset(T('Применить только к этой задаче?','Apply to this task only?')))return;
  if(kind==='rescheduled')changeTask(current,{due:nextDue});current.resolution={kind,who,reason,previousDue,at:now()};if(kind==='cancelled'&&state.oneTaskId===current.id)state.oneTaskId=null;
  d.close();commit(T('Решение сохранено локально','Decision saved locally'))
 }));if(!d.open)d.showModal()
}
function overduePanel(late){
 if(!late.length)return null;const unresolved=late.filter(t=>t.resolution?.kind!=='delegated');
 const box=panel(heading(T('Разбор просроченного','Overdue triage'),T('Решение по каждому сроку — без ложных завершений.','Make a decision about every overdue task without false completions.')),el('p',{class:'muted'},unresolved.length+' '+T(gtPluralRU(unresolved.length,"требует решения · ","требуют решения · ","требуют решения · "),'need attention · ')+(late.length-unresolved.length)+' '+T('передано / ожидание','handed off / waiting')));box.classList.add('v23-triage');
 for(const t of late.slice(0,20))box.append(el('div',{class:'v22-row','data-triage-task':t.id},el('div',null,el('strong',null,t.title),el('small',null,findProject(t.projectId)?.title+' · '+displayDate(t.due)),resolutionSummary(t,false)),button(T('Разобрать','Decide'),'secondary',()=>triageEditor(t))));if(late.length>20)box.append(button(T('Все задачи','All tasks'),'quiet',()=>{timeFilter='late';setView('tasks')}));return box
}
let draggedWork=null;
function currentWork(ref){
 if(!ref||!['block','series'].includes(ref.kind))return null;
 if(ref.kind==='block'){let b=state.extras.blocks.find(b=>b.id===ref.id&&b.date===ref.date);return b&&!b.done?{...b,block:b}:null}
 let r=dayRows(ref.date).find(x=>x.series?.id===ref.id&&x.original===ref.original&&!x.done);return r||null
}
function workRef(r){return r.block?{kind:'block',id:r.block.id,date:r.date}:{kind:'series',id:r.series.id,original:r.original,date:r.date}}
function moveWork(ref,target){
 const r=currentWork(ref);if(!r)throw Error(T('Блок изменился или завершён','Work block changed or completed'));target=requiredDate(target);if(target===r.date)return false;
 const t=findTask(r.taskId);if(t?.due&&target>t.due&&!confirmReset(T('Новая дата работы позже дедлайна. Сам срок не изменится. Перенести?','New work date is after the deadline. The actual deadline stays unchanged. Move?')))return false;
 if(r.block)r.block.date=target;else applyOccurrence(r.series,r.original,target,r.done);
 realDay=target;calendarDay=target;calendarMonth=target.slice(0,7);commit(T('Блок перенесён, сроки не изменены','Block moved; deadlines unchanged'));return true
}
function workMoveDialog(row){const ref=workRef(row),d=$('#quick-dialog'),box=$('#quick-content');box.replaceChildren(heading(T('Перенести рабочий блок','Move work block'),row.title),form([label(T('Новая дата','New date'),input('move-work-date',addDays(row.date,1),{type:'date',required:true}),true),el('p',{class:'muted wide'},T('Меняется только выбранный блок / повтор, не дедлайн задачи.','Only the selected block / occurrence moves, not its task deadline.')),submit(T('Перенести','Move'),{class:'button primary wide'})],fd=>{if(moveWork(ref,requiredDate(fd.get('move-work-date'))))d.close()}));if(!d.open)d.showModal()}
function workWeekPanel(day=calendarDay){
 const start=weekMonday(dayObject(day)),end=addDays(start,6);
 const box=panel(heading(T('Занятость недели','Work week capacity'),T('Перетащи карточку на другой день или нажми «Перенести». Срок задачи не меняется.','Drag a card to another day or choose Move. Task deadlines stay unchanged.')),
 el('div',{class:'week-nav'},button('←','secondary',()=>selectCalendar(addDays(start,-7)),{'aria-label':T('Предыдущая рабочая неделя','Previous work week')}),el('strong',null,displayDate(start)+' — '+displayDate(end)),button('→','secondary',()=>selectCalendar(addDays(start,7)),{'aria-label':T('Следующая рабочая неделя','Next work week')}),button(T('Текущая неделя','Current week'),'secondary',()=>selectCalendar(today()))));box.classList.add('v23-work-week');box.append(button(T('Умный перенос','Smart carryover'),'primary',()=>v25CarryDialog(day),{'data-v25-carry':'1'}));
 const grid=el('div',{class:'v23-week-grid'});for(let i=0;i<7;i++){
  const dt=addDays(start,i),rows=dayRows(dt),c=capacityFor(dt),used=c.buffer+rows.reduce((n,r)=>n+r.minutes,0),over=used>c.minutes,valid=dt>='1900-01-01'&&dt<='2100-12-31';
  const col=el('section',{class:'v23-week-day'+(dt===day?' v23-selected':'')+(over?' v23-overbooked':''),'data-work-day':dt,ondragover:e=>{if(valid&&draggedWork){e.preventDefault();e.dataTransfer.dropEffect='move'}},ondrop:e=>{if(!valid||!draggedWork)return;e.preventDefault();const token=draggedWork;draggedWork=null;if(e.dataTransfer.getData('text/plain')!==token.token)return;try{moveWork(token.ref,dt)}catch(err){message(err.message,true)}}},el('div',{class:'v23-week-top'},el('span',null,dayObject(dt).toLocaleDateString(L,{weekday:'short'})),el('strong',null,dt.slice(8)),button(T('День','Day'),'quiet',()=>selectCalendar(dt),{disabled:!valid})),el('meter',{min:0,max:Math.max(c.minutes,used,1),value:used,'aria-label':T('Занято минут','Allocated minutes')}),el('small',{class:over?'due-late':'muted'},used+'/'+c.minutes+' '+T('мин','min')+' · '+(over?T('перегруз','overbooked'):T('включая буфер','incl. buffer'))));
  for(const r of rows){const ref=workRef(r),card=el('article',{class:'v23-work-card'+(r.done?' v23-work-done':''),'data-work-ref':ref.kind+':'+ref.id+(ref.original?':'+ref.original:''),draggable:r.done?'false':'true',ondragstart:e=>{if(r.done){e.preventDefault();return}draggedWork={ref,token:id()};e.dataTransfer.setData('text/plain',draggedWork.token);e.dataTransfer.effectAllowed='move'},ondragend:()=>{draggedWork=null}},el('strong',null,r.title),el('small',null,r.minutes+' '+T('мин','min')+' · '+(r.done?T('готово','done'):r.kind==='appointment'?T('встреча','appointment'):r.series?T('повтор','recurrence'):T('работа','work'))));if(!r.done)card.append(button(T('Перенести','Move'),'secondary',()=>workMoveDialog(r),{'aria-label':T('Перенести: ','Move: ')+r.title}));col.append(card)}
  if(!rows.length)col.append(el('small',{class:'muted'},T('Свободно от блоков','No work blocks')));if(valid)col.append(button(T('＋ Блок','＋ Block'),'quiet',()=>blockEditor(dt)));grid.append(col)
 }box.append(grid);return box
}
function weekEvidencePanel(start,end){
 const inWeek=d=>d>=start&&d<=end,sessions=state.sessions.filter(s=>inWeek(localDate(new Date(s.finishedAt)))),days=Array.from({length:7},(_,i)=>addDays(start,i)),rows=days.map(day=>({day,plan:dayRows(day).filter(r=>r.kind==='work').reduce((n,r)=>n+r.minutes,0),logged:sessions.filter(s=>localDate(new Date(s.finishedAt))===day).reduce((n,s)=>n+s.elapsedMs,0)})),total=sessions.reduce((n,s)=>n+s.elapsedMs,0),planned=rows.reduce((n,r)=>n+r.plan,0),max=Math.max(1,...rows.flatMap(r=>[r.plan,Math.floor(r.logged/60000)]));
 const grouped=new Map();for(const s of sessions){const key=s.projectId||'(none)',r=grouped.get(key)||{label:findProject(s.projectId)?.title||T('Без текущего проекта','No current project'),ms:0};r.ms+=s.elapsedMs;grouped.set(key,r)}
 const completed=state.projects.flatMap(p=>p.milestones.filter(m=>m.done&&m.completedAt!==null&&inWeek(localDate(new Date(m.completedAt))))),cancelled=state.tasks.filter(t=>isCancelled(t)&&inWeek(localDate(new Date(t.resolution.at)))),unknown=state.tasks.filter(t=>t.status==='done'&&t.completedAt===null).length;
 const box=panel(heading(T('Фокус недели · план и факт','Weekly focus · plan vs logged'),T('Текущий план блоков и реально записанные сессии. План прошлых недель мог измениться; не считаем это историческим слепком.','Current work-block plans and recorded sessions. Historical plans may have changed; these are not historical snapshots.')),el('div',{class:'dash-metrics review-metrics'},metric(planned,T('Текущий план, мин','Current plan, min')),metric(formatMinutes(total),T('Учтено','Logged')),metric(formatMinutes(sessions.filter(s=>s.source==='timer').reduce((n,s)=>n+s.elapsedMs,0)),T('Таймер','Timer')),metric(formatMinutes(sessions.filter(s=>s.source==='manual').reduce((n,s)=>n+s.elapsedMs,0)),T('Ручные записи','Manual entries'))));box.classList.add('v23-review');
 const chart=el('div',{class:'v23-review-chart'},el('p',{class:'muted'},T('Серый — текущий план, акцент — факт (минуты).','Gray is current plan; accent is logged minutes.')));
 for(const r of rows)chart.append(el('div',{class:'v23-review-day','data-review-date':r.day},el('strong',null,dayObject(r.day).toLocaleDateString(L,{weekday:'short'})),el('div',null,el('progress',{class:'v23-planned',max,value:r.plan,'aria-label':displayDate(r.day)+' '+T('план ','planned ')+r.plan}),el('progress',{class:'v23-logged',max,value:Math.floor(r.logged/60000),'aria-label':displayDate(r.day)+' '+T('факт ','logged ')+Math.floor(r.logged/60000)})),el('small',null,r.plan+' / '+Math.floor(r.logged/60000))));box.append(chart,el('h3',null,T('Время по проектам','Time by project')));
 for(const r of [...grouped.values()].sort((a,b)=>b.ms-a.ms))box.append(statLine(r.label,formatMinutes(r.ms)));if(!sessions.length)box.append(empty(T('За эту неделю время ещё не записано.','No recorded time for this week.')));
 box.append(el('div',{class:'v23-week-findings'},el('h3',null,T('Выводы по записям','Record-based findings')),el('p',null,completed.length+' '+T(gtPluralRU(completed.length,"веха завершена · ","вехи завершены · ","вех завершено · "),'milestones completed · ')+cancelled.length+' '+T(gtPluralRU(cancelled.length,"задача отменена (не завершена)","задачи отменены (не завершены)","задач отменено (не завершено)"),'tasks cancelled (not completed)')),unknown?el('p',{class:'muted'},unknown+' '+T(gtPluralRU(unknown,"завершённая задача без даты не распределена по неделям.","завершённые задачи без даты не распределены по неделям.","завершённых задач без даты не распределены по неделям."),'completed tasks without dates are not assigned to a week.')):null,total>0&&planned===0?el('p',null,T('Есть фактическая работа без текущих блоков. Добавь план времени на следующую неделю.','There is logged work but no current blocks. Consider planning work time next week.')):null,planned>0?el('p',null,total<planned*60000?T('Записано меньше текущего плана. Это не доказывает невыполнение работы: часть могла быть не учтена.','Logged time is below the current plan. This does not prove missed work: some time may be unrecorded.'):T('Записанное время достигло текущего плана или превысило его.','Logged time reached or exceeded the current plan.')):null));return box
}
function graphicTimeline(p,entries){
 const primary=entries.filter(x=>x.type!=='task'||!isCancelled(x.item)),start=primary[0]?.due,end=primary.at(-1)?.due;if(!start)return null;const range=Math.max(1,dayDiff(start,end));
 // The dates are proportionally positioned in an SVG. Labels are in the accessible DOM list below;
 // up to 100 milestone points plus terminal project deadline, no arbitrary markup or external assets.
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 66');svg.setAttribute('role','img');svg.setAttribute('aria-label',T('Шкала вех проекта по датам','Project milestone date timeline'));
 const shape=(tag,attrs)=>{const a=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))a.setAttribute(k,String(v));svg.append(a);return a};
 const px=d=>12+296*Math.max(0,Math.min(1,dayDiff(start,d)/range));shape('line',{x1:12,y1:34,x2:308,y2:34,class:'v23-axis'});if(today()>=start&&today()<=end)shape('line',{x1:px(today()),x2:px(today()),y1:5,y2:62,class:'v23-today-marker'});
 const dated=primary.filter(x=>x.type==='milestone'||x.type==='project');const counts=new Map();for(const r of dated){const x=px(r.due),n=counts.get(r.due)||0;counts.set(r.due,n+1);const y=34+(n%2?12:-12)*Math.min(2,1+Math.floor(n/2)),done=r.type==='milestone'?r.item.done:r.item.status==='done';shape('line',{x1:x,x2:x,y1:34,y2:y,class:'v23-connector'});const c=shape('circle',{cx:x,cy:y,r:r.type==='project'?4.5:3.5,class:done?'v23-point-ok':r.due<today()?'v23-point-late':'v23-point'});const title=document.createElementNS(ns,'title');title.textContent=r.item.title+' · '+displayDate(r.due);c.append(title)}
 const box=el('div',{class:'v23-graphic-timeline'},el('div',{class:'v23-axis-label'},el('small',null,displayDate(start)),el('small',null,displayDate(end))),svg,el('p',{class:'muted'},T('Точки — вехи и дедлайн проекта. Пунктир — сегодня, если дата входит в диапазон. Список ниже сохраняет все сроки задач.','Points are milestones and the project deadline. Dashed marker is today if within range. The list below retains all task dates.')));if(!dated.length)box.append(el('p',{class:'muted'},T('Добавь веху, чтобы увидеть ключевые точки.','Add a milestone to see key points.')));return box
}

let v25MapObserver=null;
function v25Usage(){try{if(available&&localStorage.getItem(KEY)===expectedRaw)localStorage.setItem('gintoks-studio-usage-v25',JSON.stringify({version:25,projects:state.projects.length,completed:state.projects.filter(p=>p.status==='done').length,tasks:state.tasks.length,sessions:state.sessions.length}));}catch{}}
// Studio v25: record-based planning, reporting and dependency mind map.
function v25CarryDialog(day){
 const d=$('#quick-dialog'),box=$('#quick-content'),source=input('v25-source',day,{type:'date',required:true}),target=input('v25-target',addDays(day,1),{type:'date',required:true}),preview=el('div',{class:'v25-preview',role:'region','aria-live':'polite'});
 let captured=null, choices=[];
 function calculate(){
  captured=null;choices=[];preview.replaceChildren();
  try{
   const from=requiredDate(source.value),to=requiredDate(target.value);
   if(from===to||to<today())throw Error(T('Выбери другую дату: сегодня или позже.','Choose a different date, today or later.'));
   const rows=dayRows(from),dst=dayRows(to),linked=new Set([...rows,...dst].map(r=>r.taskId).filter(Boolean));
   for(const r of rows)if(!r.done&&r.kind==='work'&&(!r.taskId||activeTask(findTask(r.taskId))))choices.push({kind:'work',ref:workRef(r),title:r.title,minutes:r.minutes,taskId:r.taskId});
   for(const pl of state.plans)if(pl.date===from&&!pl.done&&(!pl.projectId||findProject(pl.projectId)?.status==='active'))choices.push({kind:'action',id:pl.id,title:pl.title,minutes:0});
   for(const t of state.tasks)if(activeTask(t)&&t.due===from&&!linked.has(t.id))choices.push({kind:'new',id:t.id,title:t.title,minutes:Math.min(1440,t.estimateMinutes||30),taskId:t.id});
   const base=dst.reduce((n,r)=>n+r.minutes,capacityFor(to).buffer),cap=capacityFor(to).minutes;
   captured={from,to,domain:JSON.stringify(state)};
   if(!choices.length){preview.append(empty(T('Нет незавершённых действий для переноса.','No unfinished actions to carry over.')));return}
   const total=el('p',{class:'notice','data-v25-capacity':'1'}),check=el('input',{type:'checkbox',name:'v25-risk'});
   const risk=el('label',{class:'v25-check'},check,el('span',null,T('Я понимаю предупреждения о сроках и нагрузке.','I understand deadline and workload warnings.'))),apply=button(T('Подтвердить перенос','Confirm carryover'),'primary',()=>{
    try{
     if(!available||localStorage.getItem(KEY)!==expectedRaw||captured.domain!==JSON.stringify(state))throw Error(T('Данные изменились. Построй новый предпросмотр.','Data changed. Refresh the preview.'));
     const picked=choices.filter(x=>x.checked.checked);if(!picked.length)throw Error(T('Выбери записи.','Select entries.'));
     if(conflicted()&&!check.checked)throw Error(T('Подтверди предупреждения.','Acknowledge warnings.'));
     const candidate=JSON.parse(JSON.stringify(state));
     for(const c of picked){
      if(c.kind==='action')candidate.plans.find(p=>p.id===c.id).date=to;
      else if(c.kind==='new')candidate.extras.blocks.push({id:id(),date:to,kind:'work',title:c.title,minutes:c.minutes,taskId:c.taskId,done:false});
      else if(c.ref.kind==='block')candidate.extras.blocks.find(b=>b.id===c.ref.id).date=to;
      else applyOccurrence(candidate.extras.series.find(s=>s.id===c.ref.id),c.ref.original,to,false);
     }
     state=validate(JSON.stringify(candidate));realDay=to;calendarDay=to;calendarMonth=to.slice(0,7);d.close();commit(T('Перенесены только выбранные записи. Дедлайны сохранены.','Only selected records were moved. Deadlines are unchanged.'));
    }catch(e){message(e.message,true)}
   },{'data-v25-apply':'1'});
   function conflicted(){return base+choices.filter(x=>x.checked?.checked).reduce((n,x)=>n+x.minutes,0)>cap||choices.some(x=>x.checked?.checked&&x.conflict)}
   function update(){const sum=base+choices.filter(x=>x.checked?.checked).reduce((n,x)=>n+x.minutes,0);total.textContent=T('Нагрузка нового дня с буфером: ','Target load including buffer: ')+sum+' / '+cap+' '+T('мин','min')+(sum>cap?' · '+T('Перегруз','Overbooked'):'');risk.hidden=!conflicted();apply.disabled=!choices.some(x=>x.checked?.checked)||(conflicted()&&!check.checked)}
   for(const c of choices){const t=findTask(c.taskId);c.conflict=!!(t?.due&&to>t.due)||!!(c.taskId&&dst.some(r=>r.taskId===c.taskId&&!r.done))||!!(t&&blocked(t));c.checked=el('input',{type:'checkbox',checked:true,onchange:()=>{check.checked=false;update()}});preview.append(el('label',{class:'v25-check'},c.checked,el('span',null,el('strong',null,c.title),el('small',null,c.kind==='new'?T('Запланировать работу, срок сохранится','Schedule work; deadline stays'):c.kind==='action'?T('Действие','Action'):T('Рабочий блок','Work block'),c.minutes?' · '+c.minutes+' '+T('мин','min'):'',t?.due?' · '+T('срок ','due ')+displayDate(t.due):'',c.conflict?' · '+T('Проверь срок / зависимости / повтор','Review deadline / prerequisites / duplicate') :''))))}
   check.addEventListener('change',update);preview.append(total,risk,apply);update();
  }catch(e){preview.append(el('p',{class:'notice warning'},e.message))}
 }
 box.replaceChildren(heading(T('Умный перенос','Smart carryover'),T('Сдвиг плана, не дедлайнов. Завершённые, отменённые, встречи и сроки останутся прежними.','Move the work plan, not deadlines. Completed, cancelled, appointments and deadlines stay unchanged.')),form([label(T('Исходный день','From day'),source),label(T('Новый день','To day'),target),submit(T('Предпросмотр','Preview'),{class:'button primary wide'})],calculate),preview);
 source.addEventListener('input',()=>{captured=null;preview.replaceChildren()});target.addEventListener('input',()=>{captured=null;preview.replaceChildren()});if(!d.open)d.showModal();
}
function v25Report(p){
 const tasks=state.tasks.filter(t=>t.projectId===p.id),active=tasks.filter(t=>!isCancelled(t)),open=tasks.filter(isOpen),done=active.filter(t=>t.status==='done'),late=open.filter(t=>t.due&&t.due<today()),sessions=state.sessions.filter(s=>s.projectId===p.id),total=sessions.reduce((n,s)=>n+s.elapsedMs,0),estimated=active.filter(t=>t.estimateMinutes!==null);
 const stats=[
 [T('Статус','Status'),projectLabels[p.status]],[T('Дедлайн','Deadline'),p.deadline||'—'],[T('Завершено / всего (без отменённых)','Done / total (excluding cancelled)'),done.length+' / '+active.length],[T('Открыто / просрочено','Open / overdue'),open.length+' / '+late.length],[T('Ожидают зависимостей','Blocked'),String(open.filter(blocked).length)],[T('Отменено','Cancelled'),String(tasks.length-active.length)],[T('Вехи выполнены','Milestones completed'),p.milestones.filter(m=>m.done).length+' / '+p.milestones.length],[T('Чек-лист выполнен','Checklist completed'),p.checklist.filter(c=>c.done).length+' / '+p.checklist.length],[T('Оценка времени (только оценённые задачи)','Estimate (estimated tasks only)'),formatMinutes(estimated.reduce((n,t)=>n+t.estimateMinutes*60000,0))+' · '+estimated.length+'/'+active.length],[T('Записано времени','Recorded time'),formatMinutes(total)],[T('Таймер / ручной учёт','Timer / manual log'),formatMinutes(sessions.filter(s=>s.source==='timer').reduce((n,s)=>n+s.elapsedMs,0))+' / '+formatMinutes(sessions.filter(s=>s.source==='manual').reduce((n,s)=>n+s.elapsedMs,0))]];
 const next=sortedTasks(open).slice(0,10),title=T('Отчёт проекта','Project report'),notice=T('Снимок текущих записей. Не прогноз, не оценка ИИ. Неучтённое время не включено.','Snapshot of current records. Not a forecast or AI estimate. Unrecorded time is excluded.'),stamp=new Date().toLocaleString(L);
 const body=el('div',{class:'v25-report-body'},el('h2',null,p.title),el('p',{class:'muted'},stamp+' · '+notice),el('dl',{class:'v25-report-stats'},stats.map(([a,b])=>el('div',null,el('dt',null,a),el('dd',null,b)))),el('h3',null,T('Следующие задачи','Next tasks')),next.length?el('ul',null,next.map(t=>el('li',null,t.title+' · '+(t.due||T('без срока','no deadline'))+(blocked(t)?' · '+T('ожидает','blocked'):'')))):empty(T('Открытых задач нет.','No open tasks.')));
 const e=escapeHTML,taskItems=tasks.map(t=>({name:t.title,status:isCancelled(t)?T('Отменено','Cancelled'):statusLabels[t.status],due:t.due||'—',logged:formatMinutes(actualMs(t.id))}));
 const html='<!doctype html><html lang="'+L+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+e(title)+' — '+e(p.title)+'</title><style>body{font:16px/1.5 system-ui;color:#17191c;max-width:780px;margin:auto;padding:24px;overflow-wrap:anywhere}h1{border-bottom:4px solid #ff4b24}dt{font-weight:bold}dd{margin:0 0 12px}li{margin:6px 0}@media print{body{padding:0}}</style></head><body><h1>'+e(title)+': '+e(p.title)+'</h1><p>'+e(stamp+' · '+notice)+'</p><dl>'+stats.map(([a,b])=>'<dt>'+e(a)+'</dt><dd>'+e(b)+'</dd>').join('')+'</dl><h2>'+e(T('Все задачи','All tasks'))+'</h2><ul>'+taskItems.map(t=>'<li>'+e(t.name+' · '+t.status+' · '+t.due+' · '+t.logged)+'</li>').join('')+'</ul><p>Made with GinToks Studio</p></body></html>';
 const md=['# '+escapeMD(title)+': '+escapeMD(p.title),'',escapeMD(stamp+' · '+notice),'',...stats.map(([a,b])=>'- **'+escapeMD(a)+'**: '+escapeMD(b)),'','## '+T('Все задачи','All tasks'),...taskItems.map(t=>'- '+escapeMD(t.name+' · '+t.status+' · '+t.due+' · '+t.logged)),'','Made with GinToks Studio'].join('\n');
 const reportConfirm=()=>confirmReset(T('В отчёте есть название проекта, задачи и учёт времени. Сохрани его как личный файл. Продолжить?','The report contains project name, tasks and recorded time. Keep it private. Continue?'));
 const downloadReport=(fmt)=>{if(reportConfirm())download('gintoks-report-'+p.id.slice(0,12)+'.'+fmt,fmt==='md'?md:html,fmt==='md'?'text/markdown;charset=utf-8':'text/html;charset=utf-8')};
 const printReport=()=>{if(!reportConfirm())return;const print=el('section',{class:'v25-print-sheet'},body.cloneNode(true),el('h3',null,T('Все задачи','All tasks')),el('ul',null,taskItems.map(t=>el('li',null,t.name+' · '+t.status+' · '+t.due+' · '+t.logged))));document.body.append(print);try{window.print()}finally{print.remove()}};
 return panel(heading(title,T('Автоматическая сводка из реальных записей проекта.','Automatic summary from real project records.')),body,actions(button('Markdown ↓','secondary',()=>downloadReport('md')),button('HTML ↓','secondary',()=>downloadReport('html')),button(T('Печать / PDF','Print / PDF'),'primary',printReport)));
}
function v25MindMap(p){
 const tasks=state.tasks.filter(t=>t.projectId===p.id),box=panel(heading(T('Карта проекта','Project mind map'),T('Стрелка идёт от обязательной предыдущей задачи к следующей. Это реальные зависимости: они блокируют запуск следующей задачи до завершения предыдущей.','Arrows run from a prerequisite to its dependent task. These are real dependencies: the next task is blocked until the prerequisite is complete.')));
 if(!tasks.length){box.append(empty(T('Добавь задачи, чтобы построить карту.','Add tasks to build the map.')));return box}
 const map=el('div',{class:'v25-map-scroller',tabindex:'0','aria-label':T('Интерактивная карта задач','Interactive task map')}),canvas=el('div',{class:'v25-map-canvas'}),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('v25-map-lines');svg.setAttribute('aria-hidden','true');canvas.append(svg);
 const root=el('div',{class:'v25-map-root'},p.title),nodes=el('div',{class:'v25-map-nodes'}),refs=new Map();
 canvas.append(root,nodes);map.append(canvas);box.append(map);
 const depths=new Map();const depth=t=>{if(depths.has(t.id))return depths.get(t.id);const v=t.dependsOn.length?1+Math.max(...t.dependsOn.map(x=>depth(findTask(x)))):0;depths.set(t.id,v);return v};const levels=new Map();for(const t of tasks){const k=depth(t);if(!levels.has(k))levels.set(k,el('div',{class:'v25-map-level'}));const node=button('', 'secondary v25-node',()=>openTaskEditor(t),{'data-v25-node':t.id});node.append(el('strong',null,t.title),el('small',null,isCancelled(t)?T('Отменено','Cancelled'):statusLabels[t.status],blocked(t)?' · '+T('ожидает','blocked'):''));refs.set(t.id,node);levels.get(k).append(node)}for(const [,level] of [...levels].sort((a,b)=>a[0]-b[0]))nodes.append(level)
 const redraw=()=>{if(!canvas.isConnected)return;svg.replaceChildren();const frame=canvas.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+frame.width+' '+frame.height);function point(n,edge){const r=n.getBoundingClientRect();return [r.left-frame.left+r.width/2,(edge==='top'?r.top:r.bottom)-frame.top]}function line(a,b,existing){const path=document.createElementNS(ns,'path'),from=point(a,'bottom'),to=point(b,'top');path.setAttribute('d','M '+from.join(' ')+' C '+from[0]+' '+((from[1]+to[1])/2)+', '+to[0]+' '+((from[1]+to[1])/2)+', '+to.join(' '));path.setAttribute('class',existing?'v25-arrow':'v25-branch');svg.append(path);if(existing){const arrow=document.createElementNS(ns,'path');arrow.setAttribute('d','M '+(to[0]-5)+' '+(to[1]-7)+' L '+to[0]+' '+to[1]+' L '+(to[0]+5)+' '+(to[1]-7));arrow.setAttribute('class','v25-arrow');svg.append(arrow)}}
 for(const t of tasks){if(!t.dependsOn.length)line(root,refs.get(t.id),false);else for(const dep of t.dependsOn)if(refs.has(dep))line(refs.get(dep),refs.get(t.id),true)}};
 requestAnimationFrame(redraw);if(typeof ResizeObserver==='function'){v25MapObserver?.disconnect();v25MapObserver=new ResizeObserver(redraw);v25MapObserver.observe(canvas)}
 const dependent=select('v25-dependent',tasks.map(t=>[t.id,t.title]),tasks[0].id),prereq=select('v25-prereq',tasks.map(t=>[t.id,t.title]),tasks[1]?.id||tasks[0].id);
 function modify(remove){try{if(!available||localStorage.getItem(KEY)!==expectedRaw)throw Error(T('Обнови данные перед изменением.','Reload before making changes.'));const t=findTask(dependent.value),dep=findTask(prereq.value);if(!t||!dep||t.projectId!==p.id||dep.projectId!==p.id||t.id===dep.id)throw Error(T('Выбери две разные задачи.','Choose two different tasks.'));if(!isOpen(t)||isCancelled(dep))throw Error(T('Связь меняется только для открытой задачи с действующей зависимостью.','Links can change only for an open task and a valid prerequisite.'));if(remove&&!t.dependsOn.includes(dep.id))throw Error(T('Такой связи нет.','Link does not exist.'));if(!remove&&t.dependsOn.includes(dep.id))throw Error(T('Такая связь уже есть.','Link already exists.'));if(!confirmReset((remove?T('Снять зависимость: ','Remove dependency: '):T('Добавить обязательную зависимость: ','Add required prerequisite: '))+dep.title+' → '+t.title+'?'))return;changeTask(t,{dependsOn:dependencyIds(remove?t.dependsOn.filter(x=>x!==dep.id):[...t.dependsOn,dep.id])});commit(T('Связь обновлена','Dependency updated'))}catch(e){message(e.message,true)}}
 if(tasks.length>1)box.append(el('div',{class:'form-grid v25-map-controls'},label(T('Предыдущая задача','Prerequisite'),prereq),label(T('Следующая задача','Dependent'),dependent),actions(button(T('Добавить связь','Add dependency'),'primary',()=>modify(false)),button(T('Снять связь','Remove dependency'),'secondary',()=>modify(true)))));
 const links=tasks.flatMap(t=>t.dependsOn.map(x=>[findTask(x),t])).filter(x=>x[0]);if(links.length)box.append(el('ul',{class:'v25-map-links'},links.map(([a,b])=>el('li',null,a.title+' → '+b.title))));
 return box
}

load();
v25Usage();
if(views.includes(location.hash.slice(1)))state.view=location.hash.slice(1);
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(views.includes(v))setView(v)});
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('#backup-download').addEventListener('click',()=>{if(confirmReset(T('Копия содержит все проекты, заметки и историю. Храни её как личный файл. Скачать?','Backup contains all projects, notes and history. Treat it as a private file. Download?')))download('gintoks-studio-backup-v3.json',JSON.stringify(state),'application/json;charset=utf-8')});
const settings=$('#settings'),importButton=button(T('Импорт одного проекта','Import one project'),'secondary',()=>{importMode='project';$('#backup-input').click()},{id:'project-import'});
$('#backup-actions').append(importButton);
const choiceBox=el('div',{id:'project-import-choice',class:'panel gap',hidden:true});settings.append(choiceBox);
$('#backup-restore').addEventListener('click',()=>{importMode='restore';$('#backup-input').click()});
$('#backup-input').addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';restoreFile(f)});
window.addEventListener('storage',e=>{if(e.key!==KEY||!available)return;try{state=e.newValue?validate(e.newValue):fresh();render();message(T('Данные другой вкладки обновлены','Other tab updated data'))}catch{available=false;warn(T('Не удалось прочитать изменения другой вкладки. Работа продолжится без сохранения.','Could not read another tab. Work continues without saving.'))}});
window.addEventListener('pagehide',()=>{if(timerLoop!==null)clearInterval(timerLoop)});window.addEventListener('pageshow',e=>{if(e.persisted){if(available){try{const raw=localStorage.getItem(KEY);state=raw?validate(raw):fresh()}catch{available=false}}render()}});
$('#quick-add').addEventListener('click',()=>openQuick());
$('#studio-theme-shortcut')?.addEventListener('click',()=>{setView('more');const target=$('#studio-appearance');target?.scrollIntoView({block:'start',behavior:'instant'});target?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})});
$('#studio-install-shortcut')?.addEventListener('click',()=>{setView('more');$('#app-offline-settings').scrollIntoView({block:'start',behavior:'instant'});$('#install-studio').focus({preventScroll:true})});
$('#quick-close').addEventListener('click',()=>$('#quick-dialog').close());
$('#quick-dialog').addEventListener('click',e=>{if(e.target===$('#quick-dialog'))$('#quick-dialog').close()});
render();
captureFromHash();
window.addEventListener('hashchange',()=>captureFromHash());
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==expectedRaw){available=false;warn(T('Другая вкладка изменила данные. Экспортируй несохранённые изменения и обнови вкладку; автоматической перезаписи не будет.','Another tab changed the data. Export unsaved changes and reload; no automatic overwrite.'))}});
})();
