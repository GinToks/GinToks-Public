/* GinToks Investigation Toolkit v14. Local pass-and-play, never a privacy boundary. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GTInvestigation=api})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const maxNotes=16,maxEdges=40,validType=['supports','contradicts','related'];
const defaults=()=>({version:1,seats:1,role:0,ready:true,notes:[],edges:[],routes:Object.create(null),hints:Object.create(null),archive:false});
function parse(raw,q,special={}){
 let s=defaults();try{const x=JSON.parse(raw||'null');if(!x||x.version!==1)return s;
 const docs=new Set(q.documents.map(d=>d.id)),stages=new Set(q.stages.map(d=>d.id)),options=new Set(q.final.options.map(o=>o.id));
 s.seats=Number.isInteger(x.seats)?Math.max(1,Math.min(4,q.documents.length,x.seats)):1;s.role=Number.isInteger(x.role)?Math.max(0,Math.min(s.seats-1,x.role)):0;s.ready=s.seats===1||x.ready!==false;
 if(Array.isArray(x.notes)){const ids=new Set();for(const n of x.notes.slice(0,maxNotes)){if(!n||!/^n[a-z0-9-]{1,39}$/.test(n.id)||ids.has(n.id)||typeof n.text!=='string'||!n.text.trim()||n.text.length>240)continue;ids.add(n.id);s.notes.push({id:n.id,text:n.text})}}
 const validNode=id=>typeof id==='string'&&(id.startsWith('d:')&&docs.has(id.slice(2))||id.startsWith('o:')&&options.has(id.slice(2))||id.startsWith('n:')&&s.notes.some(n=>n.id===id.slice(2)));
 if(Array.isArray(x.edges)){const seen=new Set();for(const e of x.edges.slice(0,maxEdges)){if(!e||!validNode(e.from)||!validNode(e.to)||e.from===e.to||!validType.includes(e.type))continue;const k=[e.from,e.to,e.type].join('|');if(seen.has(k))continue;seen.add(k);s.edges.push({from:e.from,to:e.to,type:e.type})}}
 if(x.routes&&typeof x.routes==='object')for(const [id,value] of Object.entries(x.routes)){if(stages.has(id)&&special.routes?.[id]?.some(r=>r.id===value))s.routes[id]=value}
 if(x.hints&&typeof x.hints==='object')for(const [id,value] of Object.entries(x.hints))if(stages.has(id)&&Number.isInteger(value)&&value>=0&&value<=3)s.hints[id]=value;
 s.archive=x.archive===true;
 }catch{}return s
}
const roleIndex=(q,id,seats)=>Math.max(0,q.documents.findIndex(d=>d.id===id))%Math.max(1,seats);
function stageFiles(stage,state,special={}){const routes=special.routes?.[stage.id];if(!routes)return [...stage.files];const alternatives=new Set(routes.flatMap(r=>r.files));const route=routes.find(r=>r.id===state.routes[stage.id]);return stage.files.filter(id=>!alternatives.has(id)||route?.files.includes(id))}
function available(q,run,state,special={}){return [...new Set(q.stages.slice(0,Math.min(q.stages.length,(run?.solved||0)+1)).flatMap(s=>stageFiles(s,state,special)))]}
const toolKey=runKey=>runKey+'-investigation-v14';
const runKey=id=>'gintoks-detective-run-v1-builtin-v1-'+id;
function create({root,q,locale,config,key,docs,getRun,render,documentControl,opened,el,btn}){
 const tr=(r,e)=>locale==='en'?e:r,special=config.special||{},storageKey=toolKey(key);let state;
 let disabled=false,observer=null;try{state=parse(localStorage.getItem(storageKey),q,special)}catch{state=defaults();disabled=true}
 const names=()=>[tr('Архивариус','Archivist'),tr('Аналитик','Analyst'),tr('Хронолог','Chronologist'),tr('Исследователь','Researcher')];
 const save=(merge=true)=>{try{if(merge){const old=parse(localStorage.getItem(storageKey),q,special);state.archive=state.archive||old.archive;for(const [id,value] of Object.entries(old.routes))state.routes[id]=value;for(const [id,value] of Object.entries(old.hints))state.hints[id]=Math.max(state.hints[id]||0,value)}localStorage.setItem(storageKey,JSON.stringify(state));disabled=false}catch{disabled=true}};
 function selectedRoute(stage){return special.routes?.[stage.id]?.find(r=>r.id===state.routes[stage.id])}
 function routes(stage){return special.routes?.[stage.id]||[]}
 function routePanel(stage){
  const rs=routes(stage);if(!rs.length)return null;
  const box=el('section','','iv-route');box.append(el('p',tr('РАЗВИЛКА · ОДНА ВЕРСИЯ УЛИКИ','ROUTE · ONE EVIDENCE PATH'),'d-kicker'));
  const current=selectedRoute(stage);
  if(current){box.append(el('strong',current.label),el('p',current.result,'d-help'));return box}
  box.append(el('p',tr('Выбери один путь. Он изменит доступные материалы; оба маршрута ведут к разгадке.','Choose one approach. It changes available files; both routes can solve the case.'),'d-help'));
  for(const r of rs){const b=btn(r.label,()=>{state.routes[stage.id]=r.id;save();render(false)},'d-btn iv-route-choice');b.dataset.routeId=r.id;box.append(b)}
  return box
 }
 function roleOf(id){return names()[roleIndex(q,id,state.seats)]}
 function filter(ids){if(state.seats===1)return ids;if(!state.ready)return [];return ids.filter(id=>roleIndex(q,id,state.seats)===state.role)}
 function roleNotice(ids,visible){if(state.seats===1)return null;return el('p',!state.ready?tr('Экран передачи: материалы скрыты, пока следующий игрок не нажмёт «Готов».','Handoff screen: files are hidden until the next player presses Ready.'):tr('У твоей роли доступно ','Your role can read ')+visible.length+' / '+ids.length+tr('. Остальные находятся у участников. Передавай экран и делись найденным.',' files. The others belong to teammates. Pass the screen and share discoveries.'),'iv-role-note')}
 function canAnswer(stage){if(state.seats>1&&!state.ready)return false;if(routes(stage).length&&!selectedRoute(stage))return false;const sealed=stageFiles(stage,state,special).filter(id=>special.sealed?.includes(id));return !config.archiveUrl||!sealed.length||(state.archive&&sealed.every(id=>getRun().opened.includes(id)))}
 function archiveGate(id){return !!config.archiveUrl&&special.sealed?.includes(id)&&!state.archive}
 function archiveHref(id){return config.archiveUrl+'&doc='+encodeURIComponent(id)}
 function openArchive(){try{const x=parse(localStorage.getItem(storageKey),q,special);if(x.archive&&!state.archive)state.archive=true}catch{}}
 function panel(){
  const p=el('details','','iv-panel');p.id='investigation-team';p.open=state.seats>1||!state.ready;
  p.append(el('summary',tr('Роли и режим команды','Roles & team mode')+(state.seats>1?' · '+state.seats:'')));
  p.append(el('p',tr('Локальная игра на одном экране. Роли делят карточки улик, но не являются приватными аккаунтами. Все могут переключить роль или вернуться к соло.','Same-device pass-and-play. Roles split evidence cards, not private accounts. Anyone can switch roles or return to solo.'),'iv-help'));
  const label=el('label',tr('Количество игроков','Number of participants'),'d-field'),sel=el('select');sel.id='investigation-seats';
  for(let i=1;i<=Math.min(4,q.documents.length);i++){const o=el('option',i===1?tr('1 · Соло','1 · Solo'):i+' · '+tr('Участники','Players'));o.value=String(i);sel.append(o)}sel.value=String(state.seats);sel.addEventListener('change',()=>{state.seats=Number(sel.value);state.role=0;state.ready=state.seats===1;save();render(false)});label.append(sel);p.append(label);
  if(state.seats>1){
   const roles=el('div','','iv-role-list');for(let i=0;i<state.seats;i++){const name=names()[i],b=btn((i===state.role?'● ':'○ ')+name,()=>{if(state.role!==i){state.role=i;state.ready=false;save();render(false)}},'d-btn iv-role');b.dataset.role=String(i);b.setAttribute('aria-pressed',String(i===state.role));roles.append(b)}p.append(roles);
   if(!state.ready){const ready=btn(tr('Готов, открыть мою роль','Ready, reveal my role'),()=>{state.ready=true;save();render(false)},'d-btn d-primary');ready.id='investigation-ready';p.append(el('div',tr('Передай экран: ','Pass the screen: ')+names()[state.role],'iv-pass'),ready)}
   else{const guidance=[tr('Веди журнал и сверяй записи.','Keep the notebook and cross-check records.'),tr('Ищи связи между уликами и версиями.','Find links between evidence and theories.'),tr('Отмечай последовательность событий и время.','Track sequence and timing.'),tr('Сравнивай источники и проверяй детали.','Compare sources and verify details.')][state.role];p.append(el('p',guidance,'iv-help'));const pass=btn(tr('Передать экран следующему','Pass screen to next player')+' →',()=>{state.role=(state.role+1)%state.seats;state.ready=false;save();render(false)},'d-btn');pass.id='investigation-pass';p.append(el('p',tr('Активная роль: ','Active role: ')+names()[state.role],'d-kicker'),pass)}
  }
  if(config.archiveUrl){const a=el('a',tr('Архив дела: поиск и закрытые досье ↗','Case archive: search & sealed files ↗'),'d-btn');a.href=config.archiveUrl;a.id='investigation-archive';p.append(a)}
  if(disabled)p.append(el('small',tr('Настройки только в памяти, хранилище недоступно.','Settings in memory only; storage unavailable.'),'iv-help'));
  return p
 }
 function host(){
  const x=el('details','','iv-panel');x.id='investigation-host';x.append(el('summary',tr('Ведущий и материалы для вечеринки','Host & party materials')));
  x.append(el('p',tr('Ведущий наблюдает за маршрутом, распределяет роли и выдаёт подсказки. Открытие ответа — только по явной команде. Это сценарная помощь, а не скрытый серверный кабинет.','The host follows the route, assigns roles and gives clues. Answers require an explicit reveal. This is a facilitation aid, not a private server account.'),'iv-help'));
  const run=getRun(),s=q.stages[run.view];x.append(el('p',tr('Пройдено этапов: ','Solved tasks: ')+run.solved+'/'+q.stages.length,'d-kicker'));
  const reveal=btn(tr('Показать ведущему ответ (спойлер)','Reveal answer to host (spoiler)'),()=>{if(!confirm(tr('Остальные игроки не должны смотреть. Показать разгадку ведущему?','Other players should look away. Reveal the solution to the host?')))return;const area=el('div','','iv-spoiler');
   if(s)area.append(el('strong',s.title),el('p',tr('Ответ: ','Answer: ')+s.answer),el('p',s.hint));
   else{const v=q.final.options.find(o=>o.id===q.final.correct);area.append(el('strong',v.label),el('p',q.final.proof.map(id=>docs.get(id)?.title).join(' · ')))}
   area.append(btn(tr('Скрыть ответ','Hide answer'),()=>{area.remove();reveal.hidden=false},'d-btn'));reveal.hidden=true;x.append(area)},'d-btn');reveal.id='investigation-host-reveal';reveal.disabled=state.seats>1&&!state.ready;x.append(reveal);
  if(config.printUrl){const a=el('a',tr('Собрать печатный комплект, письма и QR ↗','Build printable packet, letters and QR ↗'),'d-btn');a.href=config.printUrl+'&seats='+state.seats;a.id='investigation-print';x.append(a)}
  return x
 }
 const edgeName=type=>({supports:tr('подтверждает','supports'),contradicts:tr('опровергает','contradicts'),related:tr('связано','related')})[type];
 function board(){
  observer?.disconnect();const details=el('details','','iv-panel iv-board');details.id='investigation-board';details.append(el('summary',tr('Доска улик и гипотез','Evidence board & hypotheses')+' · '+state.edges.length));
  details.append(el('p',tr('Связывай изученные документы с гипотезами. Связи и заметки остаются при перезагрузке. Доска не проверяет вывод за тебя.','Connect reviewed documents to theories. Connections and notes survive reload. The board does not solve the case for you.'),'iv-help'));
  const container=el('div','','iv-board-content');details.append(container);
  function paint(){
   container.replaceChildren();const run=getRun(),allowed=new Set(available(q,run,state,special));
   const records=run.opened.filter(id=>allowed.has(id)).map(id=>({id:'d:'+id,text:docs.get(id).title,kind:'file'}));
   const theories=state.notes.map(n=>({id:'n:'+n.id,text:n.text,kind:'note'}));if(run.solved===q.stages.length)theories.push(...q.final.options.map(o=>({id:'o:'+o.id,text:o.label,kind:'theory'})));
   const nodes=[...records,...theories],map=new Map(nodes.map(n=>[n.id,n])),edges=state.edges.filter(e=>map.has(e.from)&&map.has(e.to));
   const graph=el('div','','iv-graph');graph.setAttribute('aria-label',tr('Граф связей','Evidence graph'));const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('iv-lines');svg.setAttribute('aria-hidden','true');graph.append(svg);
   const left=el('div','','iv-lane'),right=el('div','','iv-lane');left.append(el('small',tr('ИЗУЧЕННЫЕ УЛИКИ','REVIEWED FILES'),'d-kicker'));right.append(el('small',tr('ГИПОТЕЗЫ','THEORIES'),'d-kicker'));
   const graphNodes=new Map();
   for(const node of nodes){const card=el('div',node.text,'iv-node');card.dataset.graphNode=node.id;graphNodes.set(node.id,card);(node.kind==='file'?left:right).append(card)}
   if(!records.length)left.append(el('p',tr('Открой документ, чтобы добавить его сюда.','Open a document to add it here.'),'iv-help'));
   if(!theories.length)right.append(el('p',tr('Добавь гипотезу ниже.','Add a theory below.'),'iv-help'));graph.append(left,right);container.append(graph);
   function draw(){if(!graph.isConnected||!details.open)return;svg.replaceChildren();let g=graph.getBoundingClientRect();if(!g.width)return;svg.setAttribute('viewBox','0 0 '+g.width+' '+g.height);for(const edge of edges){const a=graphNodes.get(edge.from)?.getBoundingClientRect(),b=graphNodes.get(edge.to)?.getBoundingClientRect();if(!a||!b)continue;const x1=a.right-g.left,y1=a.top+a.height/2-g.top,x2=b.left-g.left,y2=b.top+b.height/2-g.top;const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d','M'+x1+' '+y1+' C'+((x1+x2)/2)+' '+y1+' '+((x1+x2)/2)+' '+y2+' '+x2+' '+y2);line.setAttribute('class','iv-edge '+edge.type);svg.append(line)}}
   const redraw=()=>requestAnimationFrame(draw);observer?.disconnect();if(typeof ResizeObserver==='function'){observer=new ResizeObserver(redraw);observer.observe(graph)}redraw();
   const noteLabel=el('label',tr('Новая гипотеза или заметка','New theory or note'),'d-field'),note=el('input');note.type='text';note.maxLength=240;note.id='investigation-note';noteLabel.append(note);
   const add=btn(tr('+ Добавить гипотезу','+ Add theory'),()=>{const text=note.value.trim();if(!text||state.notes.length>=maxNotes)return;const tag='n'+(crypto.randomUUID?.().replace(/-/g,'').slice(0,20)||Date.now().toString(36)+Math.random().toString(36).slice(2,7));state.notes.push({id:tag,text});save();paint()},'d-btn');add.id='investigation-add-note';add.disabled=state.notes.length>=maxNotes;container.append(noteLabel,add);
   const editor=el('div','','iv-note-edit');for(const v of state.notes){const row=el('div','','iv-note-row'),input=el('input');input.type='text';input.value=v.text;input.maxLength=240;input.setAttribute('aria-label',tr('Текст гипотезы','Theory text'));const change=btn(tr('Сохранить','Save'),()=>{const text=input.value.trim();if(text){v.text=text;save();paint()}},'d-btn'),remove=btn(tr('Удалить','Delete'),()=>{if(!confirm(tr('Удалить гипотезу и её связи?','Delete theory and its connections?')))return;state.notes=state.notes.filter(n=>n.id!==v.id);state.edges=state.edges.filter(e=>e.from!=='n:'+v.id&&e.to!=='n:'+v.id);save();paint()},'d-btn');row.append(input,change,remove);editor.append(row)}container.append(editor);
   const form=el('div','','iv-connect'),field=(label,items,id)=>{const labelNode=el('label',label,'d-field'),select=el('select');select.id=id;for(const [v,t] of items){const o=el('option',t);o.value=v;select.append(o)}labelNode.append(select);form.append(labelNode);return select};
   const from=field(tr('Улика','Evidence'),records.map(r=>[r.id,r.text]),'iv-from'),to=field(tr('Гипотеза','Theory'),theories.map(r=>[r.id,r.text]),'iv-to'),type=field(tr('Тип связи','Connection type'),validType.map(t=>[t,edgeName(t)]),'iv-edge-type');
   const connect=btn(tr('Связать','Connect'),()=>{const edge={from:from.value,to:to.value,type:type.value};if(!edge.from||!edge.to||state.edges.length>=maxEdges||state.edges.some(e=>e.from===edge.from&&e.to===edge.to&&e.type===edge.type))return;state.edges.push(edge);save();paint()},'d-btn d-primary');connect.id='iv-connect';connect.disabled=!records.length||!theories.length||state.edges.length>=maxEdges;form.append(connect);container.append(form);
   const list=el('div','','iv-edge-list');for(const e of edges){const row=el('div','','iv-edge-row');row.append(el('span',map.get(e.from).text+' → '+edgeName(e.type)+' → '+map.get(e.to).text),btn(tr('Удалить связь','Remove link'),()=>{state.edges=state.edges.filter(x=>x!==e);save();paint()},'d-btn'));list.append(row)}container.append(list)
  }
  details.addEventListener('toggle',()=>{if(details.open)paint()});if(state.edges.length)details.open=true;paint();return details
 }
 function hints(stage){
  const panel=el('details','','d-hint iv-hints');panel.append(el('summary',tr('Нужна подсказка? · 3 уровня','Need a hint? · 3 levels')));
  const current=state.hints[stage.id]||0,first=tr('Сначала открой материалы этапа. Сверь условие и данные: ','Open the task documents first. Match the instruction to the evidence: ')+stageFiles(stage,state,special).map(id=>docs.get(id)?.title).filter(Boolean).join(' · ');
  const third=special.hints?.[stage.id]||tr('Выпиши требуемые поля из вопроса. Отсеки записи, которые не удовлетворяют хотя бы одному условию, затем сверь порядок и формат ответа.','Write down the fields the prompt asks for. Eliminate rows failing any condition, then check order and answer format.');
  const levels=[first,stage.hint,third],labels=[tr('Намёк','Nudge'),tr('Направление','Direction'),tr('Помощь','Help')];
  let revealed=Math.max(1,current),body=el('div','','iv-hint-body');panel.append(body);panel.addEventListener('toggle',()=>{if(panel.open&&!(state.hints[stage.id]>0)){state.hints[stage.id]=1;save()}});
  function draw(){body.replaceChildren();for(let i=0;i<revealed;i++)body.append(el('strong',(i+1)+' · '+labels[i]),el('p',levels[i]));const next=btn(revealed===0?tr('Открыть намёк','Reveal nudge'):revealed===3?tr('Все подсказки раскрыты','All hints revealed'):tr('Следующий уровень','Reveal next level')+' →',()=>{revealed=Math.min(3,revealed+1);state.hints[stage.id]=revealed;save();draw()},'d-btn');next.id='investigation-next-hint';next.disabled=revealed>=3;body.append(next)}draw();
  return panel
 }
 function ending(){if(!config.nextEpisode&&!special.season)return null;const p=el('section','','iv-route');for(const s of q.stages){const r=selectedRoute(s);if(r)p.append(el('p',tr('Твой маршрут: ','Your approach: ')+r.label+' · '+r.result,'iv-help'))}if(config.nextEpisode){const a=el('a',tr('Следующая серия ↗','Next episode ↗'),'d-btn d-primary');a.href=config.nextEpisode;p.append(el('strong',tr('Сезон продолжается','The season continues')),a)}else p.append(el('strong',tr('Сезон завершён','Season completed')));return p}
 function reset(){const seats=state.seats;state=defaults();state.seats=seats;state.ready=seats===1;save(false)}
 return{state:()=>state,stageFiles:s=>stageFiles(s,state,special),routePanel,roleOf,filter,roleNotice,canAnswer,archiveGate,archiveHref,openArchive,panel,host,board,hints,ending,reset,destroy:()=>observer?.disconnect()}
}
return Object.freeze({defaults,parse,roleIndex,stageFiles,available,toolKey,runKey,create});
});
