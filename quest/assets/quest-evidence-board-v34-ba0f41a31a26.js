(()=>{'use strict';
const oldRoot=document.getElementById('quest-root'),newRoot=document.getElementById('gtnc-root'),root=oldRoot||newRoot;if(!root||typeof HTMLDialogElement==='undefined')return;
const lang=document.documentElement.lang==='ru'?'ru':'en',t=(ru,en)=>lang==='ru'?ru:en,txt=x=>typeof x?.[lang]==='string'?x[lang]:'';
const pref='gintoks-quest-board-v28.1:',oldKey='gintoks-quest-official-v24:',newKey='gintoks-quest-new-dossier-v28:';
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const B=(text,fn,cls='gtb-btn')=>{let e=E('button',text,cls);e.type='button';e.addEventListener('click',fn);return e};
const append=(e,...nodes)=>{e.append(...nodes);return e};
const field=(label,control)=>append(E('label',label,'gtb-field'),control);
const svgNS='http://www.w3.org/2000/svg',CENTER='center';
function genre(id,fallback){const cinematic=window.GTCinematic?.intros?.[id]?.genre;return ['crime','archive','magic','digital'].includes(cinematic)?cinematic:cinematic==='science'?'digital':fallback;}
function context(){
 try{
  if(oldRoot){
   const game=root.querySelector('.q24-game[data-case-id]');if(!game)return null;
   const cid=game.dataset.caseId,c=window.GTCaseData24?.find(x=>x.id===cid);if(!c)return null;
   const raw=localStorage.getItem(oldKey+cid);if(!raw||raw.length>1000000)return null;
   const run=window.GTCaseCore24.validateRun(c,JSON.parse(raw));if(game.dataset.phase!==run.phase)return null;
   const nodes=new Map();
   const scan=(stage,ids)=>{for(const eid of ids){const e=stage?.evidence.find(x=>x.id===eid);if(!e)continue;const key='clue:'+stage.id+'/'+eid;nodes.set(key,{key,title:txt(e.title),text:txt(e.body),sub:txt(stage.title)+(window.GTProvenance?' · '+window.GTProvenance.label(e.kind):''),kind:'clue',eid,stageId:stage.id,current:stage===c.stages[run.index]&&run.phase==='playing'});}};
   for(const r of run.results)scan(c.stages.find(s=>s.id===r.stageId),r.opened);
   if(run.phase==='playing')scan(c.stages[run.index],run.opened);
   return {id:cid,key:pref+'official:'+cid+':'+run.runId,sourceKey:oldKey+cid,theme:genre(cid,'crime'),nodes,title:txt(c.title),modern:false};
  }
  if(!root.querySelector('.gtnc-game-header'))return null;
  const cid=new URLSearchParams(location.search).get('case'),c=window.GTNewCaseModules?.find(x=>x.id===cid);if(!c)return null;
  const raw=localStorage.getItem(newKey+cid);if(!raw||raw.length>250000)return null;
  const r=JSON.parse(raw);
  if(!r||r.v!==1||r.id!==cid||!Number.isSafeInteger(r.started)||r.started<0||!Number.isInteger(r.index)||r.index<0||r.index>c.stages.length||!['stage','passed','finished'].includes(r.phase)||!Array.isArray(r.results)||r.results.length>c.stages.length||r.results.length!==(r.phase==='passed'?r.index+1:r.index)||(r.phase==='finished')!==(r.index===c.stages.length)||!r.results.every(x=>typeof x==='string'&&x.length<1500)||!Array.isArray(r.events)||r.events.length>80||!r.events.every(x=>typeof x==='string'&&x.length<1500))return null;
  const nodes=new Map();
  // Only saved outcomes and recorded events. Never read uncompleted stages'
  // private puzzle state, clue data, hidden solutions, hints, or ending.
  for(let i=0;i<r.results.length;i++){const key='result:'+i;nodes.set(key,{key,title:txt(c.stages[i].title),text:r.results[i]||t('Этап завершён.','Stage completed.'),sub:t('Проверенный результат этапа','Verified stage result'),kind:'result'});}
  if(Array.isArray(r.findings))for(const f of r.findings.slice(0,120)){if(!f||typeof f.id!=='string'||f.id.length>100||typeof f.title!=='string'||f.title.length>1500||typeof f.body!=='string'||f.body.length>1500||!Number.isInteger(f.stage)||f.stage>r.index||f.stage<0)continue;const key='finding:'+f.id;nodes.set(key,{key,title:f.title,text:f.body,sub:txt(c.stages[f.stage]?.title)+' · '+(window.GTProvenance?.label(f.sourceType)||t('Изученная находка','Reviewed finding')),kind:'clue',current:false})}
  for(const event of r.events){const key='event:'+event;nodes.set(key,{key,title:t('Запись журнала','Log entry'),text:event,sub:t('Событие, не доказательство','Event, not proof'),kind:'event'});}
  const theme=cid.startsWith('archive')?'archive':cid.startsWith('digital')||cid.startsWith('team')||cid.startsWith('corrupt')||cid.startsWith('practice-digital')?'digital':cid.startsWith('living')?'magic':'crime';
  return {id:cid,key:pref+'dossier:'+cid+':'+r.started,sourceKey:newKey+cid,theme,nodes,title:txt(c.title),modern:true};
 }catch{return null;}
}
const validStr=(s,n)=>typeof s==='string'&&s.length<=n,empty=()=>({version:1,versions:[],links:[],order:[],centerLinks:true}),PRIMARY='primary';
function validBoard(b){
 if(!b||b.version!==1||typeof b.centerLinks!=='boolean'||!Array.isArray(b.versions)||b.versions.length>60||!Array.isArray(b.links)||b.links.length>200||!Array.isArray(b.order)||b.order.length>400)throw Error('shape');
 if(!b.versions.every(v=>v&&validStr(v.id,100)&&v.id.startsWith('version:')&&validStr(v.title,160)&&validStr(v.text,2000))||new Set(b.versions.map(v=>v.id)).size!==b.versions.length)throw Error('versions');
 if(!b.links.every(l=>l&&validStr(l.id,100)&&validStr(l.a,1600)&&validStr(l.b,1600)&&l.a!==l.b&&validStr(l.note,300))||new Set(b.links.map(l=>l.id)).size!==b.links.length)throw Error('links');
 if(!b.order.every(x=>validStr(x,1600))||new Set(b.order).size!==b.order.length)throw Error('order');return b;
}
function parse(raw){
 if(raw===null)return empty();if(raw.length>1500000)throw Error('size');const b=validBoard(JSON.parse(raw));
 // Original v28.1 save remains unchanged at root. Parallel workspaces are additive.
 if(b.workspaces!==undefined){
  if(!Array.isArray(b.workspaces)||b.workspaces.length>7||!b.workspaces.every(w=>w&&validStr(w.id,100)&&w.id.startsWith('workspace:')&&validStr(w.name,80)&&w.name.trim()&&validBoard(w.board))||new Set(b.workspaces.map(w=>w.id)).size!==b.workspaces.length)throw Error('workspaces');
 }
 if(b.activeWorkspace!==undefined&&b.activeWorkspace!==PRIMARY&&!(b.workspaces||[]).some(w=>w.id===b.activeWorkspace))throw Error('active');
 return b;
}
const boardOnly=b=>({version:1,versions:b.versions,links:b.links,order:b.order,centerLinks:b.centerLinks});
function activeBoard(m){const id=m.activeWorkspace||PRIMARY;return id===PRIMARY?boardOnly(m):(m.workspaces||[]).find(w=>w.id===id).board;}
const uid=prefix=>prefix+(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''));
let dialog=null,body=null,status=null,ctx=null,master=null,board=null,rawBoard=null,returnFocus=null,chosen=[],inspect='',editVersion='',observer=null,drawToken=0;
function say(s){if(status)status.textContent=s}
function stopDraw(){drawToken++;observer?.disconnect();observer=null}
function persistMaster(next){
 const actual=context();if(!actual||actual.key!==ctx?.key){say(t('Прохождение изменилось. Открой доску заново.','The run changed. Reopen the board.'));return false;}
 try{if(localStorage.getItem(ctx.key)!==rawBoard){say(t('Доска изменена в другой вкладке. Открой её заново.','Board changed in another tab. Reopen it.'));return false;}
  const value=JSON.stringify(next);parse(value);localStorage.setItem(ctx.key,value);rawBoard=value;master=JSON.parse(value);board=activeBoard(master);ctx=actual;return true;
 }catch{say(t('Не удалось сохранить доску. Проверь место в браузере.','Could not save your board. Check browser storage.'));return false;}
}
function persist(next){
 const copy=JSON.parse(JSON.stringify(master)),id=copy.activeWorkspace||PRIMARY;
 if(id===PRIMARY)Object.assign(copy,boardOnly(next));else copy.workspaces=copy.workspaces.map(w=>w.id===id?{...w,board:boardOnly(next)}:w);
 return persistMaster(copy);
}
function changeWorkspace(fn){const next=JSON.parse(JSON.stringify(master));fn(next);if(persistMaster(next)){chosen=[];inspect=CENTER;editVersion='';render();say(t('Версия доски сохранена.','Board workspace saved.'));return true;}return false;}
function workspacePanel(){
 const panel=E('section','','gtb-workspaces'),select=E('select');select.id='gtb-workspace-select';select.setAttribute('aria-label',t('Активная версия расследования','Active investigation theory'));
 const active=master.activeWorkspace||PRIMARY,list=master.workspaces||[],rooms=[{id:PRIMARY,name:t('Основная версия','Main theory')},...list];
 for(const w of rooms){const option=E('option',w.name);option.value=w.id;option.selected=w.id===active;select.append(option)}
 select.addEventListener('change',()=>{if(!changeWorkspace(x=>{x.activeWorkspace=select.value}))select.value=active;});
 panel.append(E('h3',t('Параллельные версии','Parallel investigation theories')),E('p',t('Каждая версия хранит свои карточки, порядок и красные нити. Уже открытые улики доступны во всех версиях.','Each theory keeps its own cards, order and red threads. Reviewed clues are available in every theory.'),'gtb-sub'),field(t('Активная версия','Active theory'),select));
 const fold=E('details','','gtb-workspace-manage');fold.append(E('summary',t('Управлять версиями','Manage theories')));const name=E('input');name.id='gtb-workspace-name';name.maxLength=80;name.placeholder=t('Например: ошибка в маршруте','Example: route mistake');
 const actions=E('div','','gtb-actions');const add=B(t('Новая версия','New theory'),()=>{const title=name.value.trim();if(!title){say(t('Назови новую версию.','Name the new theory.'));name.focus();return;}if(list.length>=7)return;const id=uid('workspace:');changeWorkspace(x=>{x.workspaces=[...(x.workspaces||[]),{id,name:title,board:empty()}];x.activeWorkspace=id;});});add.disabled=list.length>=7;
 actions.append(add);if(active!==PRIMARY){const rename=B(t('Переименовать','Rename'),()=>{const title=name.value.trim();if(!title){say(t('Введи новое название.','Enter a new name.'));name.focus();return;}changeWorkspace(x=>{x.workspaces=x.workspaces.map(w=>w.id===active?{...w,name:title}:w)});});const remove=B(t('Удалить версию доски','Delete theory workspace'),()=>{if(confirm(t('Удалить эту версию с её личными карточками и нитями? Основная и остальные версии останутся.','Delete this workspace and its personal cards and threads? The main and other workspaces will remain.')))changeWorkspace(x=>{x.workspaces=x.workspaces.filter(w=>w.id!==active);x.activeWorkspace=PRIMARY});});actions.append(rename,remove);}
 fold.append(field(t('Название новой версии или переименование','New or replacement name'),name),actions,E('p',t('Основная версия и старые сохранения остаются. Версий доски: ','Main theory and earlier saves are retained. Board theories: ')+rooms.length+'/8','gtb-sub'));panel.append(fold);return panel;
}
const update=fn=>{const next=JSON.parse(JSON.stringify(board));fn(next);if(persist(next)){render();say(t('Сохранено в этом прохождении.','Saved for this run.'));return true}return false};
function sources(){
 const map=new Map(ctx.nodes);for(const v of board.versions)map.set(v.id,{key:v.id,title:v.title,text:v.text,kind:'version',sub:t('Личная версия · не доказательство','Personal theory · not proof')});map.set(CENTER,{key:CENTER,title:t('Главный вопрос','The question'),text:t('Что произошло на самом деле? Свяжи изученные материалы и свои версии. Ответы определяешь только ты.','What actually happened? Connect reviewed material and your theories. Only you determine the answers.'),kind:'center',sub:''});return map;
}
function ordered(map){const keys=[...map.keys()].filter(k=>k!==CENTER),seen=new Set();return [...board.order,...keys].filter(k=>k!==CENTER&&map.has(k)&&!seen.has(k)&&!!seen.add(k));}
function linkSelect(key){
 if(chosen.includes(key))chosen=chosen.filter(k=>k!==key);else if(chosen.length<2)chosen.push(key);else chosen=[chosen[1],key];
 const map=sources(),canvas=body.querySelector('.gtb-canvas');if(canvas)for(const e of canvas.querySelectorAll('[data-gtb-pick]')){const active=chosen.includes(e.dataset.gtbPick);e.setAttribute('aria-pressed',String(active));e.closest('.gtb-node').classList.toggle('is-chosen',active);}
 const label=body.querySelector('.gtb-chosen');if(label)label.textContent=chosen.length?chosen.map(k=>map.get(k)?.title).join(' → '):t('Выбери два узла на доске.','Select two nodes on the board.');
 const connect=body.querySelector('.gtb-connect');if(connect)connect.disabled=chosen.length!==2;
 if(chosen.length===2){body.querySelector('.gtb-connect-form')?.scrollIntoView({block:'nearest',behavior:'auto'});body.querySelector('.gtb-connect-form input')?.focus({preventScroll:true});}
 say('');
}
function draw(canvas,map,svg){
 if(!dialog?.open||!canvas.isConnected)return;
 const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
 svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
 const points=new Map();for(const n of canvas.querySelectorAll('[data-gtb-node]')){const b=n.getBoundingClientRect();points.set(n.dataset.gtbNode,{x:b.left+b.width/2-box.left,y:b.top+b.height/2-box.top});}
 const line=(a,b,cls)=>{const x=points.get(a),y=points.get(b);if(!x||!y)return;const l=document.createElementNS(svgNS,'line');l.setAttribute('x1',x.x);l.setAttribute('y1',x.y);l.setAttribute('x2',y.x);l.setAttribute('y2',y.y);l.setAttribute('class',cls);svg.append(l)};
 if(board.centerLinks)for(const node of ctx.nodes.values())line(CENTER,node.key,'gtb-thread gtb-neutral');
 for(const edge of board.links)line(edge.a,edge.b,'gtb-thread gtb-manual');
}
function setInspect(key){
 inspect=key;const pane=body.querySelector('.gtb-inspector');if(!pane)return;pane.replaceChildren();
 const map=sources(),node=map.get(key);if(!node)return;
 const heading=E('h3',node.title);heading.tabIndex=-1;pane.append(E('p',node.sub||t('Содержание узла','Node contents'),'gtb-sub'),heading,E('p',node.text,'gtb-fulltext'));
 const keys=ordered(map),pos=keys.indexOf(key),buttons=E('div','','gtb-actions');
 if(pos>=0){const move=(offset)=>{const order=[...keys],next=pos+offset;if(next<0||next>=order.length)return;[order[pos],order[next]]=[order[next],order[pos]];update(b=>{b.order=order})};
  const prev=B(t('← Раньше','← Earlier'),()=>move(-1)),next=B(t('Позже →','Later →'),()=>move(1));prev.disabled=pos===0;next.disabled=pos===keys.length-1;buttons.append(prev,next);
 }
 if(node.kind==='version'){
  buttons.append(B(t('Изменить версию','Edit theory'),()=>{editVersion=key;render();body.querySelector('.gtb-theory-title')?.focus();}),B(t('Удалить версию','Delete theory'),()=>{if(confirm(t('Удалить личную версию и её связи?','Delete this theory and its connections?'))){if(update(b=>{b.versions=b.versions.filter(v=>v.id!==key);b.links=b.links.filter(l=>l.a!==key&&l.b!==key);b.order=b.order.filter(k=>k!==key)})){inspect='';chosen=chosen.filter(x=>x!==key);render();}}}));
 }
 if(node.current&&oldRoot){buttons.append(B(t('К оригиналу улики','Go to original clue'),()=>{const current=context();if(current?.key!==ctx.key)return;const trigger=[...oldRoot.querySelectorAll('[data-action=open-evidence]')].find(e=>e.dataset.evidenceId===node.eid);if(trigger){dialog.close();trigger.click();}}));}
 buttons.append(B(t('К карточке на доске','Back to board card'),()=>{const card=[...body.querySelectorAll('[data-gtb-node]')].find(x=>x.dataset.gtbNode===key);card?.querySelector('.gtb-node-main')?.focus();card?.scrollIntoView({block:'nearest',behavior:'auto'});}));
 pane.append(buttons);
}
function connectForm(map){
 const wrap=E('section','','gtb-connect-form'),label=E('p',chosen.length?chosen.map(k=>map.get(k)?.title).join(' → '):t('Выбери два узла на доске.','Select two nodes on the board.'),'gtb-chosen');label.setAttribute('aria-live','polite');
 const note=E('input');note.maxLength=300;note.placeholder=t('Почему эти узлы могут быть связаны?','Why might these nodes be related?');
 const connect=B(t('Протянуть красную нить','Add red thread'),()=>{if(chosen.length!==2)return;const [a,b]=chosen;if(!map.has(a)||!map.has(b)||a===b)return;
  if(board.links.some(l=>l.a===a&&l.b===b||l.a===b&&l.b===a)){say(t('Между этими узлами уже есть связь.','These nodes are already connected.'));return;}
  if(update(next=>next.links.push({id:uid('link:'),a,b,note:note.value.trim()}))){chosen=[];render()}
 },'gtb-btn gtb-connect');connect.disabled=chosen.length!==2;
 wrap.append(E('h3',t('Связь вручную','Manual connection')),label,field(t('Комментарий к связи (необязательно)','Connection note (optional)'),note),append(E('div','','gtb-actions'),connect,B(t('Снять выбор','Clear selection'),()=>{chosen=[];render()})));return wrap;
}
function theories(){
 const wrap=E('section','','gtb-theories'),prev=board.versions.find(v=>v.id===editVersion),title=E('input','','gtb-theory-title'),text=E('textarea');title.maxLength=160;title.value=prev?.title||'';text.maxLength=2000;text.rows=3;text.value=prev?.text||'';
 wrap.append(E('h3',t('Моя версия','My theory')),E('p',t('Личные версии не проверяются автоматически и не раскрывают ответ.','Personal theories are not automatically evaluated and do not reveal the answer.'),'gtb-sub'),field(t('Название версии','Theory title'),title),field(t('Почему ты так думаешь?','Why do you think so?'),text),B(prev?t('Сохранить версию','Save theory'):t('Добавить версию на доску','Add theory to board'),()=>{
  if(!title.value.trim()){say(t('Дай версии название.','Give the theory a title.'));return}
  const v={id:prev?.id||uid('version:'),title:title.value.trim(),text:text.value.trim()};
  const next=JSON.parse(JSON.stringify(board));next.versions=prev?next.versions.map(x=>x.id===v.id?v:x):[...next.versions,v];
  if(persist(next)){editVersion='';inspect=v.id;render();say(t('Версия сохранена.','Theory saved.'))}
 }));if(prev)wrap.append(B(t('Отмена','Cancel'),()=>{editVersion='';render()}));return wrap;
}
function linkList(map){
 const wrap=E('section','','gtb-links');wrap.append(E('h3',t('Мои красные нити','My red threads')));
 const edges=board.links.filter(l=>map.has(l.a)&&map.has(l.b));
 if(!edges.length)wrap.append(E('p',t('Пока нет ручных связей.','No manual connections yet.'),'gtb-sub'));
 for(const edge of edges){const row=E('article','','gtb-link-row');row.append(E('strong',map.get(edge.a).title+' ↔ '+map.get(edge.b).title));if(edge.note)row.append(E('p',edge.note));row.append(B(t('Удалить нить','Remove thread'),()=>update(x=>{x.links=x.links.filter(l=>l.id!==edge.id)})));wrap.append(row)}
 if(edges.length<board.links.length)wrap.append(E('p',t('Некоторые связи относятся к старым событиям, которых больше нет в журнале. Они не показываются на доске.','Some connections refer to older log entries no longer available. They are not shown on the board.'),'gtb-sub'));
 return wrap;
}
function render(){
 stopDraw();const map=sources(),keys=ordered(map);chosen=chosen.filter(key=>map.has(key));if(!map.has(inspect))inspect='';
 body.replaceChildren();body.append(workspacePanel(),E('p',ctx.modern?t('На доске появляются проверенные результаты завершённых этапов и записи журнала. Неоткрытые материалы, решения и подсказки не загружаются.','The board shows verified completed-stage outcomes and recorded log entries. Unopened material, solutions and hints are not loaded.'):t('Здесь только изученные улики этого прохождения. Пунктир к вопросу означает «улика изучена», красная нить — твоя личная связь, а не доказанная причина.','Only reviewed clues from this run. A dashed line to the question means “clue reviewed”; a red thread is your personal link, not a proven cause.'),'gtb-sub'));
 const legend=append(E('div','','gtb-legend'),E('span',t('— — Открытые материалы · нейтрально','— — Opened material · neutral'),'gtb-legend-neutral'),E('span',t('━━ Ручные связи · гипотезы','━━ Manual links · hypotheses'),'gtb-legend-red'));
 const toggle=B(board.centerLinks?t('Скрыть нейтральные нити','Hide neutral threads'):t('Показать нейтральные нити','Show neutral threads'),()=>update(b=>{b.centerLinks=!b.centerLinks}));toggle.setAttribute('aria-pressed',String(board.centerLinks));legend.append(toggle);body.append(legend,connectForm(map));window.GTOpenQuestions?.mount(body,ctx);
 const canvas=E('section','','gtb-canvas');if(keys.length<=5)canvas.classList.add('gtb-sparse');
 canvas.setAttribute('aria-label',t('Следственная доска','Investigation board'));const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('class','gtb-wires');svg.setAttribute('aria-hidden','true');canvas.append(svg);
 const makeNode=(node)=>{
  const card=E('article','','gtb-node gtb-'+node.kind);card.dataset.gtbNode=node.key;if(chosen.includes(node.key))card.classList.add('is-chosen');
  const main=B('',()=>{setInspect(node.key);body.querySelector('.gtb-inspector h3')?.focus({preventScroll:true});body.querySelector('.gtb-inspector')?.scrollIntoView({block:'nearest',behavior:'auto'});},'gtb-node-main');main.append(E('small',node.sub||t('Главный вопрос','The question')));if(node.kind==='center')main.append(E('span','?','gtb-question'));main.append(E('strong',node.title));
  if(node.kind!=='center')main.append(E('span',node.text.length>120?node.text.slice(0,120)+'…':node.text,'gtb-excerpt'));
  const pick=B(t('Выбрать для связи','Select for link'),()=>linkSelect(node.key),'gtb-btn gtb-pick');pick.dataset.gtbPick=node.key;pick.setAttribute('aria-pressed',String(chosen.includes(node.key)));pick.setAttribute('aria-label',t('Выбрать для связи: ','Select for link: ')+node.title);card.append(main,pick);return card;
 };
 canvas.append(makeNode(map.get(CENTER)));for(const key of keys)canvas.append(makeNode(map.get(key)));body.append(canvas);
 if(!ctx.nodes.size)body.append(E('p',ctx.modern?t('Пока нет изученных находок, результатов или событий. Продолжи расследование.','No reviewed findings, outcomes or events yet. Continue the investigation.'):t('Пока нет изученных улик. Открой улику — она появится здесь.','No reviewed clues yet. Open a clue and it will appear here.'),'gtb-sub gt-polish-empty'));
 const inspector=E('section','','gtb-inspector');inspector.setAttribute('aria-label',t('Содержание выбранного узла','Selected node contents'));body.append(inspector);setInspect(inspect||CENTER);body.append(theories(),linkList(map));
 const token=++drawToken;const redraw=()=>{if(token===drawToken)draw(canvas,map,svg)};observer=new ResizeObserver(redraw);observer.observe(canvas);requestAnimationFrame(redraw);
}
function open(){
 ctx=context();if(!ctx)return;
 try{rawBoard=localStorage.getItem(ctx.key);master=parse(rawBoard);board=activeBoard(master)}catch{master=null;board=null}
 chosen=[];inspect=CENTER;editVersion='';returnFocus=document.activeElement;
 if(!dialog){dialog=E('dialog','','gtb-dialog');dialog.setAttribute('aria-labelledby','gtb-title');const title=E('h2',t('Следственная доска','Investigation board'));title.id='gtb-title';const close=B('×',()=>dialog.close());close.setAttribute('aria-label',t('Закрыть доску','Close board'));const header=append(E('header','','gtb-head'),title,close);status=E('div','','gtb-status');status.setAttribute('role','status');body=E('div','','gtb-body');dialog.append(header,status,body);document.body.append(dialog);dialog.addEventListener('close',()=>{stopDraw();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else root.querySelector('.gt-board-open')?.focus({preventScroll:true})})}
 dialog.dataset.gtbTheme=ctx.theme;dialog.querySelector('#gtb-title').textContent=t('Следственная доска','Investigation board')+' · '+ctx.title;say('');
 if(!board){body.replaceChildren(E('p',t('Сохранение доски недоступно. Оно не изменено.','Board save unavailable. It was not changed.')));}else render();
 if(!dialog.open)dialog.showModal();
}
function mount(){
 const header=root.querySelector(oldRoot?'.q24-game[data-case-id] .q24-game-header':'.gtnc-game-header');
 if(!header){if(dialog?.open)dialog.close();return;}
 // New dossier prologue is not an active stage; the board starts after it.
 if(newRoot&&!root.querySelector('.gtnc-puzzle')&&!root.querySelector('.gtnc-card .gtnc-kicker'))return;
 if(header.querySelector('.gt-board-open'))return;
 if(newRoot&&!context())return;
 header.append(B(t('Следственная доска','Investigation board'),open,(oldRoot?'q24-btn':'gtnc-btn')+' gt-board-open'));
}
window.GTQuestBoardFacts=()=>{const c=context();return {count:c?.nodes.size||0}};
new MutationObserver(mount).observe(root,{childList:true,subtree:true});mount();
window.addEventListener('storage',e=>{if(dialog?.open&&ctx&&e.key===ctx.key)say(t('Доска изменена в другой вкладке. Открой снова.','Board changed in another tab. Reopen it.'));if(dialog?.open&&ctx&&e.key===ctx.sourceKey){const actual=context();if(actual?.key!==ctx.key)dialog.close();}});
})();
