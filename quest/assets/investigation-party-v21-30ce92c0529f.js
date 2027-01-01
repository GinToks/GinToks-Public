(function(root){
'use strict';
const LIMIT={roles:8,clues:120,notes:30,text:500};
const local=(v,lang)=>typeof v==='string'?v:String(v?.[lang]??v?.ru??v?.en??'');
const clean=(v,n=LIMIT.text)=>typeof v==='string'?v.trim().slice(0,n):'';
const id=v=>typeof v==='string'&&/^[\w.:-]{1,120}$/.test(v)?v:null;
const label=v=>typeof v==='string'?{ru:clean(v,80),en:clean(v,80)}:{ru:clean(v?.ru,80),en:clean(v?.en,80)};
const defaults=()=>({enabled:false,roles:[],shared:[],allClues:[]});
const clueKey=(scene,evidence)=>id(scene)&&id(evidence)?encodeURIComponent(scene)+'/'+encodeURIComponent(evidence):null;
function evidenceList(q){
 const out=[],seen=new Set();
 for(const scene of Array.isArray(q?.scenes)?q.scenes:[]){
  for(const item of Array.isArray(scene?.evidence)?scene.evidence:[]){
   const key=clueKey(scene?.id,item?.id);if(!key||seen.has(key))continue;seen.add(key);
   out.push({id:key,title:item.title??item.name??key,scene:id(scene.id)});
  }
 }
 return out.slice(0,LIMIT.clues);
}
function validate(raw,q){
 const known=new Set(evidenceList(q).map(e=>e.id)),seen=new Set();
 const unique=a=>[...new Set((Array.isArray(a)?a:[]).filter(x=>known.has(x)))].slice(0,LIMIT.clues);
 const roles=[];
 for(const a of Array.isArray(raw?.roles)?raw.roles:[]){
  const key=id(a?.id),name=label(a?.label);
  if(!key||seen.has(key)||(!name.ru&&!name.en))continue;
  seen.add(key);roles.push({id:key,label:name,clues:unique(a.clues)});
  if(roles.length>=LIMIT.roles)break;
 }
 return {enabled:raw?.enabled===true&&roles.length>=2,roles,shared:unique(raw?.shared),allClues:[...known]};
}
function newState(){return {mode:'handoff',role:null,pending:null,revealed:[],notes:[],tempo:'normal'};}
function stateOf(raw,data){
 const roles=new Set(data.roles.map(r=>r.id));
 const audience=v=>v==='all'||roles.has(v)?v:null;
 const permitted=new Set(data.allClues);
 const mode=['handoff','role','host'].includes(raw?.mode)?raw.mode:'handoff';
 return {mode:mode==='role'&&!roles.has(raw?.role)?'handoff':mode,role:roles.has(raw?.role)?raw.role:null,
  pending:roles.has(raw?.pending)?raw.pending:null, revealed:[...new Set((Array.isArray(raw?.revealed)?raw.revealed:[]).filter(x=>permitted.has(x)))].slice(0,LIMIT.clues),
  notes:(Array.isArray(raw?.notes)?raw.notes:[]).filter(n=>n&&['hint','event'].includes(n.kind)&&audience(n.audience)&&clean(n.text))
  .slice(-LIMIT.notes).map(n=>({kind:n.kind,audience:n.audience,text:clean(n.text)})),
  tempo:['slow','normal','fast'].includes(raw?.tempo)?raw.tempo:'normal'};
}
function transition(raw,data,action){
 const s=stateOf(raw,data);
 switch(action?.type){
  case 'handoff':return {...s,mode:'handoff',role:null,pending:data.roles.some(r=>r.id===action.role)?action.role:null};
  case 'open-role':return s.mode==='handoff'&&s.pending?{...s,mode:'role',role:s.pending,pending:null}:s;
  case 'host':return {...s,mode:'host',role:null,pending:null};
  case 'lock':return {...s,mode:'handoff',role:null,pending:null};
  case 'reveal':if(s.mode==='host'&&data.allClues.includes(action.id))return {...s,revealed:[...new Set([...s.revealed,action.id])].slice(0,LIMIT.clues)};return s;
  case 'note':if(s.mode==='host'&&['hint','event'].includes(action.kind)&&clean(action.text)&&(action.audience==='all'||data.roles.some(r=>r.id===action.audience)))return {...s,notes:[...s.notes,{kind:action.kind,audience:action.audience,text:clean(action.text)}].slice(-LIMIT.notes)};return s;
  case 'tempo':return s.mode==='host'&&['slow','normal','fast'].includes(action.tempo)?{...s,tempo:action.tempo}:s;
  default:return s;
 }
}
function allowed(data,raw,evidenceId){
 if(!data.enabled)return null;
 const s=stateOf(raw,data);
 if(s.mode!=='role')return false;
 const r=data.roles.find(x=>x.id===s.role);
 return !!r&&(data.shared.includes(evidenceId)||r.clues.includes(evidenceId)||s.revealed.includes(evidenceId));
}
function roleNotes(data,raw){
 const s=stateOf(raw,data);
 return s.mode==='role'?s.notes.filter(n=>n.audience==='all'||n.audience===s.role):[];
}
const tr=(ctx,ru,en)=>ctx.lang==='en'?en:ru;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n};
function button(text,fn){const b=el('button',text,'gt-party-button');b.type='button';b.addEventListener('click',fn);return b}
function check(labelText,checked,fn){const l=el('label',null,'gt-party-check'),i=el('input');i.type='checkbox';i.checked=checked;i.addEventListener('change',()=>fn(i.checked));l.append(i,document.createTextNode(labelText));return l}
function field(value,onChange,placeholder){const n=el('input');n.type='text';n.maxLength=80;n.value=value||'';n.placeholder=placeholder||'';n.addEventListener('change',()=>onChange(n.value));return n}
function warning(ctx){return el('p',tr(ctx,'Локальная игра на одном устройстве. Передавайте экран; скрытие ролей — удобство, не защита данных. Удалённой синхронизации и авторизации нет.','Local pass-and-play on one device. Pass the screen; role masking is a convenience, not data security. No remote sync or authentication.'),'gt-party-note')}
function renderProject(ctx){
 const box=el('section',null,'gt-party');ctx.container.append(box);
 function draw(){
  box.replaceChildren();let d=validate(ctx.data,ctx.quest);
  const update=next=>{d=validate(next,ctx.quest);ctx.setData(d);ctx.changed?.();ctx.data=d;draw()};
  box.append(el('h3',tr(ctx,'Роли и режиссёр','Roles & director')),warning(ctx));
  const toggle=check(tr(ctx,'Включить локальный режим компании (минимум две роли)','Enable local party mode (at least two roles)'),d.enabled,x=>update({...d,enabled:x}));box.append(toggle);
  const clues=evidenceList(ctx.quest);
  const add=button(tr(ctx,'Добавить роль','Add role'),()=>{const used=new Set(d.roles.map(r=>r.id));let n=1;while(used.has('role-'+n))n++;update({...d,roles:[...d.roles,{id:'role-'+n,label:{ru:'Роль '+n,en:'Role '+n},clues:[]}]})});add.disabled=d.roles.length>=LIMIT.roles;box.append(add);
  for(const r of d.roles){
   const card=el('div',null,'gt-party-card');card.append(el('strong',r.id));
   for(const lang of ['ru','en']){const l=el('label',lang.toUpperCase());l.append(field(r.label[lang],v=>update({...d,roles:d.roles.map(a=>a.id===r.id?{...a,label:{...a.label,[lang]:v}}:a)})));card.append(l)}
   card.append(button(tr(ctx,'Удалить роль','Remove role'),()=>update({...d,roles:d.roles.filter(x=>x.id!==r.id)})));
   for(const e of clues)card.append(check(local(e.title,ctx.lang)||e.id,r.clues.includes(e.id),v=>update({...d,roles:d.roles.map(a=>a.id===r.id?{...a,clues:v?[...a.clues,e.id]:a.clues.filter(x=>x!==e.id)}:a)})));
   box.append(card);
  }
  const shared=el('div',null,'gt-party-card');shared.append(el('strong',tr(ctx,'Общие улики для всех ролей','Shared clues for all roles')));
  for(const e of clues)shared.append(check(local(e.title,ctx.lang)||e.id,d.shared.includes(e.id),v=>update({...d,shared:v?[...d.shared,e.id]:d.shared.filter(x=>x!==e.id)})));
  box.append(shared,el('p',tr(ctx,'Назначьте все необходимые улики. Иначе в локальной игре часть карточек может быть недоступна.','Assign all necessary clues. Unassigned cards may be unavailable in local party mode.'),'gt-party-note'));
 }
 draw();
}
function renderPlayerScene(ctx){
 const d=validate(ctx.data,ctx.quest);if(!d.enabled)return;
 const s=stateOf(ctx.state,d),box=el('section',null,'gt-party');ctx.container.append(box);
 const act=a=>{ctx.saveState(transition(s,d,a));ctx.rerender?.()};
 box.append(el('h3',tr(ctx,'Локальная компания','Local party')),warning(ctx));
 if(s.mode==='handoff'){
  if(s.pending){box.append(el('strong',tr(ctx,'Передайте экран: ','Pass screen to: ')+local(d.roles.find(r=>r.id===s.pending)?.label,ctx.lang)),
   button(tr(ctx,'Экран передан — открыть роль','Screen passed — open role'),()=>act({type:'open-role'})))}
  else for(const r of d.roles)box.append(button(local(r.label,ctx.lang)||r.id,()=>act({type:'handoff',role:r.id})));
  box.append(button(tr(ctx,'Открыть панель ведущего на этом устройстве','Open local director panel'),()=>act({type:'host'})));
 }else if(s.mode==='role'){
  box.append(el('strong',local(d.roles.find(r=>r.id===s.role)?.label,ctx.lang)),
    el('p',tr(ctx,'Темп: ','Tempo: ')+({slow:tr(ctx,'Медленно','Slow'),normal:tr(ctx,'Обычный','Normal'),fast:tr(ctx,'Быстро','Fast')}[s.tempo])));
  for(const n of roleNotes(d,s))box.append(el('p',(n.kind==='hint'?tr(ctx,'Подсказка: ','Hint: '):tr(ctx,'Событие: ','Event: '))+n.text,'gt-party-note'));
  box.append(button(tr(ctx,'Скрыть и передать экран','Hide & pass screen'),()=>act({type:'lock'})));
 }else{
  box.append(el('strong',tr(ctx,'Ведущий (локально)','Director (local)')));
  const clues=evidenceList(ctx.quest);
  for(const e of clues){const b=button((s.revealed.includes(e.id)?'✓ ':'')+tr(ctx,'Открыть всем: ','Reveal to all: ')+local(e.title,ctx.lang),()=>act({type:'reveal',id:e.id}));b.disabled=s.revealed.includes(e.id);box.append(b)}
  const audience=el('select');for(const r of [{id:'all',label:tr(ctx,'Все роли','All roles')},...d.roles]){const o=el('option',local(r.label,ctx.lang));o.value=r.id;audience.append(o)}
  const input=el('textarea');input.maxLength=LIMIT.text;input.placeholder=tr(ctx,'Текст ведущего','Director message');
  box.append(audience,input,button(tr(ctx,'Отправить подсказку локально','Post local hint'),()=>act({type:'note',kind:'hint',audience:audience.value,text:input.value})),
   button(tr(ctx,'Добавить событие локально','Post local event'),()=>act({type:'note',kind:'event',audience:audience.value,text:input.value})));
  const tempo=el('select');for(const t of ['slow','normal','fast']){const o=el('option',({slow:tr(ctx,'Медленно','Slow'),normal:tr(ctx,'Обычный','Normal'),fast:tr(ctx,'Быстро','Fast')})[t]);o.value=t;tempo.append(o)}tempo.value=s.tempo;tempo.addEventListener('change',()=>act({type:'tempo',tempo:tempo.value}));box.append(tempo,
   button(tr(ctx,'Скрыть и передать экран','Hide & pass screen'),()=>act({type:'lock'})));
 }
}
function allowEvidence(ctx){
 const d=validate(ctx.data,ctx.quest);const a=allowed(d,ctx.state,clueKey(ctx.scene?.id,ctx.evidence?.id));
 return a===null?null:{allowed:a,message:a?undefined:tr(ctx,'Улика недоступна в этой локальной роли.','Clue is unavailable to this local role.')};
}
function analyze(raw,q){
 const d=validate(raw,q);if(!d.enabled)return [];
 const assigned=new Set([...d.shared,...d.roles.flatMap(r=>r.clues)]);
 return evidenceList(q).filter(e=>!assigned.has(e.id)).map(e=>({code:'party_unassigned_clue',scene:e.scene,detail:e.id}));
}
const api={id:'party',defaults,validate,prune:validate,analyze,renderProject,renderPlayerScene,allowEvidence,onEvent(ctx,event){if(event?.type==='restart')ctx.saveState(newState())}};
root.GTStudioV21Modules=root.GTStudioV21Modules||{};root.GTStudioV21Modules.party=api;
if(typeof module!=='undefined'&&module.exports)module.exports={...api,evidenceList,clueKey,newState,stateOf,transition,allowed,roleNotes};
})(typeof window!=='undefined'?window:globalThis);
