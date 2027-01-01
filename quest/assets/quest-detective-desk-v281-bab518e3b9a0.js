(()=>{'use strict';
const root=document.getElementById('quest-root');
if(!root||typeof HTMLDialogElement==='undefined')return;
const lang=document.documentElement.lang==='ru'?'ru':'en',t=(ru,en)=>lang==='ru'?ru:en,txt=x=>typeof x?.[lang]==='string'?x[lang]:'';
const prefix='gintoks-quest-desk-v28.1:',runPrefix='gintoks-quest-official-v24:';
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const append=(e,...children)=>{e.append(...children);return e};
const B=(text,fn,cls='gt-desk-btn')=>{let e=E('button',text,cls);e.type='button';e.addEventListener('click',fn);return e};
const field=(label,control)=>append(E('label',label,'gt-desk-field'),control);
const option=(select,val,label)=>{let o=E('option',label);o.value=val;select.append(o);return o};
const cap=(str,n)=>typeof str==='string'?str.slice(0,n):'';
const ownKeys=['note','character','contradiction'];
function context(){
 const game=root.querySelector('.q24-game[data-case-id]');if(!game)return null;
 const cid=game.dataset.caseId;
 try{
  const c=(window.GTCaseData24||[]).find(x=>x.id===cid);if(!c)return null;
  const raw=localStorage.getItem(runPrefix+cid);if(!raw||raw.length>1000000)return null;
  const run=window.GTCaseCore24.validateRun(c,JSON.parse(raw));
  if(game.dataset.phase!==run.phase)return null;
  const byKey=new Map();
  // Never iterate the body text of unopened clues. Only IDs explicitly
  // recorded by the official player's validated run are eligible.
  const scan=(stage,ids)=>{for(const eid of ids){const evidence=stage?.evidence.find(e=>e.id===eid);if(!evidence)continue;const key=stage.id+'/'+eid;byKey.set(key,{key,title:txt(evidence.title),body:txt(evidence.body),bodies:{ru:evidence.body?.ru||'',en:evidence.body?.en||''}});}};
  for(const record of run.results){const stage=c.stages.find(s=>s.id===record.stageId);scan(stage,record.opened);}
  if(run.phase==='playing')scan(c.stages[run.index],run.opened);
  return {game,c,run,key:prefix+cid+':'+run.runId,sources:byKey,summary:window.GTCaseCore24.summary(c,run)};
 }catch{return null;}
}
let modal=null,body=null,status=null,ctx=null,rawDesk=null,desk=null,tab='notes',editing=null,returnFocus=null,compareA='',compareB='',mobileSide='a';
const empty=()=>({version:1,entries:[]});
function parseDesk(raw){
 if(raw===null)return empty();
 if(raw.length>250000)throw Error('oversize');
 const d=JSON.parse(raw);
 if(!d||d.version!==1||!Array.isArray(d.entries)||d.entries.length>150)throw Error('shape');
 for(const e of d.entries){if(!e||!ownKeys.includes(e.kind)||typeof e.id!=='string'||e.id.length>60||typeof e.text!=='string'||e.text.length>3000||typeof e.category!=='string'||e.category.length>80||typeof e.tags!=='string'||e.tags.length>160||typeof e.name!=='string'||e.name.length>100||typeof e.a!=='string'||e.a.length>200||typeof e.b!=='string'||e.b.length>200||typeof e.quote!=='string'||e.quote.length>1200||![undefined,'ru','en',''].includes(e.quoteLang))throw Error('entry');}
 if(new Set(d.entries.map(e=>e.id)).size!==d.entries.length)throw Error('id');
 return d;
}
function say(text){if(status)status.textContent=text}
function saveEntries(entries){
 const actual=context();if(!actual||actual.key!==ctx?.key){say(t('Прохождение изменилось. Закрой и открой блокнот заново.','The run changed. Close and reopen the notebook.'));return false;}
 try{
  if(localStorage.getItem(ctx.key)!==rawDesk){say(t('Блокнот изменён в другой вкладке. Открой заново, чтобы не потерять записи.','Notebook changed in another tab. Reopen to avoid losing edits.'));return false;}
  const next=JSON.stringify({version:1,entries});parseDesk(next);
  localStorage.setItem(ctx.key,next);rawDesk=next;desk=JSON.parse(next);ctx=actual;return true;
 }catch{say(t('Не удалось сохранить. Освободи место в браузере или сократи записи.','Could not save. Free browser storage or shorten your notes.'));return false;}
}
function put(e){return saveEntries(editing?desk.entries.map(x=>x.id===editing?e:x):[...desk.entries,e]);}
function ref(key){return ctx.sources.get(key);}
function sourceSelect(value='',placeholder=true){
 const s=E('select');if(placeholder)option(s,'',t('Без источника','No source'));
 for(const v of ctx.sources.values())option(s,v.key,v.title);
 if(Array.from(s.options).some(o=>o.value===value))s.value=value;return s;
}
function formEntry(kind){
 const prev=desk.entries.find(e=>e.id===editing&&e.kind===kind);
 const form=E('div','','gt-desk-form'),text=E('textarea');text.maxLength=3000;text.rows=4;text.value=prev?.text||'';
 const category=E('input'),tags=E('input'),name=E('input');category.maxLength=80;tags.maxLength=160;name.maxLength=100;
 category.value=prev?.category||'';tags.value=prev?.tags||'';name.value=prev?.name||'';
 if(kind==='character')form.append(field(t('Имя персонажа','Character name'),name),E('p',t('Добавь факт, который ты нашёл в открытой улике. Интерпретация остаётся твоим наблюдением.','Add a fact you found in an opened clue. Interpretation is your own observation.'),'gt-desk-help'));
 form.append(field(kind==='character'?t('Факт / наблюдение','Fact / observation'):t('Моя запись','My note'),text));
 form.append(field(t('Своя категория','Custom category'),category),field(t('Метки (через запятую)','Tags (comma separated)'),tags));
 const select=sourceSelect(prev?.a||'',kind!=='character');form.append(field(t('Источник — только открытые улики','Source — opened clues only'),select));
 const reading=E('textarea');reading.readOnly=true;reading.rows=4;reading.setAttribute('aria-label',t('Текст открытой улики, можно выделить цитату','Opened clue text, select a quote'));
 const quote=E('blockquote','','gt-desk-quote');let selectedQuote=prev?.quote||'',quoteLang=prev?.quoteLang||lang;
 function sourceChanged(){const src=ref(select.value);reading.value=src?.body||'';reading.hidden=!src;if(!src||!src.bodies[quoteLang]?.includes(selectedQuote))selectedQuote='';quote.textContent=selectedQuote;quote.hidden=!selectedQuote;}
 const capture=B(t('Вставить выделенную цитату','Insert selected quote'),()=>{const src=ref(select.value);if(!src){say(t('Сначала выбери открытую улику.','First choose an opened clue.'));return;}const q=reading.value.slice(reading.selectionStart,reading.selectionEnd).trim();if(!q){say(t('Выдели нужный фрагмент текста.','Select the text fragment.'));return;}selectedQuote=q.slice(0,1200);quoteLang=lang;quote.textContent=selectedQuote;quote.hidden=false;say('');});
 const removeQuote=B(t('Убрать цитату','Remove quote'),()=>{selectedQuote='';quote.hidden=true;});
 select.addEventListener('change',()=>{selectedQuote='';sourceChanged();});sourceChanged();
 form.append(reading,append(E('div','','gt-desk-actions'),capture,removeQuote),quote);
 if(kind==='character'&&!ctx.sources.size)form.append(E('p',t('Пока нет открытых улик. Изучи хотя бы одну.','No opened clues yet. Review at least one.'),'gt-desk-help'));
 form.append(append(E('div','','gt-desk-actions'),B(prev?t('Сохранить правки','Save changes'):t('Добавить запись','Add entry'),()=>{
  if(!text.value.trim()||kind==='character'&&(!name.value.trim()||!ref(select.value))){say(t('Заполни запись; для персонажа выбери имя и открытую улику.','Fill in the entry; characters need a name and an opened clue.'));return;}
  const src=ref(select.value),q=src&&src.bodies[quoteLang]?.includes(selectedQuote)?selectedQuote:'';
  const e={id:prev?.id||crypto.randomUUID?.()||String(Date.now()),kind,text:text.value.trim(),category:category.value.trim(),tags:tags.value.trim(),name:kind==='character'?name.value.trim():'',a:src?.key||'',b:'',quote:q,quoteLang:q?quoteLang:''};
  if(put(e)){editing=null;render();say(t('Сохранено в этом прохождении.','Saved in this run.'))}
 })));
 if(prev)form.append(B(t('Отмена','Cancel'),()=>{editing=null;render()}));
 return form;
}
function entryCard(e){
 const card=E('article','','gt-desk-card');
 if(e.name)card.append(E('h4',e.name));
 if(e.category||e.tags)card.append(E('p',[e.category,e.tags].filter(Boolean).join(' · '),'gt-desk-meta'));
 card.append(E('p',e.text,'gt-desk-note'));
 const a=ref(e.a),b=ref(e.b);
 if(a||b){card.append(E('p',t('Источник: ','Source: ')+[a?.title,b?.title].filter(Boolean).join(' / '),'gt-desk-meta'));for(const src of [a,b].filter(Boolean)){const proof=E('details','','gt-desk-source-details');proof.append(E('summary',t('Открытая улика: ','Opened clue: ')+src.title),E('p',src.body,'gt-desk-note'));card.append(proof);}}
 if(e.quote&&a?.bodies[e.quoteLang||lang]?.includes(e.quote))card.append(E('blockquote',e.quote,'gt-desk-quote'));
 if(e.kind==='character')card.append(E('small',t('Личная запись со ссылкой на улику, не подтверждённое системой утверждение.','A personal note linked to a clue, not a system-certified claim.')));
 if(e.kind==='contradiction')card.append(E('small',t('Твоя гипотеза, не автоматически установленное противоречие.','Your hypothesis, not an automatically established contradiction.')));
 card.append(append(E('div','','gt-desk-actions'),B(t('Редактировать','Edit'),()=>{editing=e.id;if(e.kind==='contradiction'){compareA=e.a;compareB=e.b;}render();body.querySelector('textarea:not([readonly])')?.focus();}),B(t('Удалить','Delete'),()=>{if(confirm(t('Удалить эту личную запись?','Delete this personal entry?'))&&saveEntries(desk.entries.filter(x=>x.id!==e.id))){editing=null;render();say(t('Удалено.','Deleted.'));}})));
 return card;
}
function entryList(kind){
 const box=E('div','','gt-desk-list'),list=desk.entries.filter(e=>e.kind===kind);
 if(!list.length){box.append(E('p',t('Пока нет записей.','No entries yet.'),'gt-desk-help'));return box}
 const search=E('input');search.placeholder=t('Поиск по тексту, имени, категории, метке','Search text, name, category, tag');search.setAttribute('aria-label',search.placeholder);
 const cards=E('div','','gt-desk-cards');
 const refilter=()=>{const q=search.value.toLocaleLowerCase(),visible=list.filter(e=>[e.text,e.name,e.category,e.tags].some(x=>x.toLocaleLowerCase().includes(q)));cards.replaceChildren();if(kind==='character'){const groups=new Map();for(const e of visible){const key=e.name.toLocaleLowerCase();if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e);}for(const entries of groups.values()){const group=E('section','','gt-desk-character-group');group.append(E('h3',entries[0].name),...entries.map(entryCard));cards.append(group);}}else cards.append(...visible.map(entryCard));if(!cards.children.length)cards.append(E('p',t('Нет совпадений.','No matches.'),'gt-desk-help'));};
 search.addEventListener('input',refilter);refilter();box.append(search,cards);return box;
}
function compare(){
 const wrap=E('div','','gt-desk-form');const prev=desk.entries.find(e=>e.id===editing&&e.kind==='contradiction');
 if(ctx.sources.size<2){wrap.append(E('p',t('Открой минимум две улики, чтобы сравнить их.','Open at least two clues to compare them.'),'gt-desk-help'));return wrap}
 const keys=[...ctx.sources.keys()];if(!ref(compareA))compareA=keys[0];if(!ref(compareB)||compareA===compareB)compareB=keys.find(k=>k!==compareA);
 const a=sourceSelect(compareA,false),b=sourceSelect(compareB,false);
 const text=E('textarea');text.rows=4;text.maxLength=3000;text.value=prev?.text||'';
 const tag=E('input');tag.maxLength=160;tag.value=prev?.tags||'';
 const panes=E('div','','gt-desk-compare'),mt=E('div','','gt-desk-mobile-tabs');
 const show=(side)=>{mobileSide=side;panes.dataset.side=side;for(const btn of mt.children)btn.setAttribute('aria-pressed',String(btn.dataset.side===side));};
 for(const [side,label] of [['a',t('Улика A','Clue A')],['b',t('Улика Б','Clue B')]]){const btn=B(label,()=>show(side));btn.dataset.side=side;mt.append(btn)}
 function showDocs(){panes.replaceChildren();for(const [side,source] of [['a',ref(a.value)],['b',ref(b.value)]]){const p=E('article','','gt-desk-source');p.dataset.side=side;p.append(E('h4',source?.title||''),E('p',source?.body||'','gt-desk-note'));panes.append(p);}show(mobileSide)}
 a.addEventListener('change',()=>{compareA=a.value;showDocs()});b.addEventListener('change',()=>{compareB=b.value;showDocs()});
 wrap.append(append(E('div','','gt-desk-pair'),field(t('Первая улика','First clue'),a),field(t('Вторая улика','Second clue'),b)),mt,panes,field(t('Самостоятельно отметь противоречие / расхождение','Mark a contradiction / inconsistency yourself'),text),field(t('Метки','Tags'),tag),B(prev?t('Сохранить правки','Save changes'):t('Записать противоречие','Save contradiction'),()=>{
  if(a.value===b.value||!ref(a.value)||!ref(b.value)||!text.value.trim()){say(t('Выбери две разные открытые улики и опиши расхождение.','Choose two different opened clues and describe the inconsistency.'));return}
  const record={id:prev?.id||crypto.randomUUID?.()||String(Date.now()),kind:'contradiction',text:text.value.trim(),category:t('Противоречие','Contradiction'),tags:tag.value.trim(),name:'',a:a.value,b:b.value,quote:'',quoteLang:''};
  if(put(record)){editing=null;render();say(t('Сохранено.','Saved.'))}
 }));
 if(prev)wrap.append(B(t('Отмена','Cancel'),()=>{editing=null;render()}));showDocs();return wrap;
}
function profile(){
 const sum=ctx.summary,box=E('div','','gt-desk-form');
 if(!sum.completed){box.append(E('p',t('Профиль появится после завершения дела.','Profile appears after completing the case.'),'gt-desk-help'));return box}
 box.append(E('p',t('Только фактические данные этого прохождения. Это не рейтинг способностей и не оценка интеллекта.','Actual data from this run only. This is not a skill ranking or an intelligence score.'),'gt-desk-help'));
 const metrics=E('div','','gt-desk-metrics');
 for(const [v,label] of [[sum.stagesPassed,t('Пройдено этапов','Stages passed')],[sum.evidenceOpened,t('Открыто улик','Clues opened')],[sum.attempts,t('Попыток всего','Total attempts')],[sum.incorrectAttempts,t('Ошибочных ответов','Wrong attempts')],[sum.hintsUsed,t('Подсказок','Hints used')],[sum.investigated,t('С нужными уликами','With relevant clues')],[desk.entries.filter(e=>e.kind==='note').length,t('Личных записей','Personal notes')],[desk.entries.filter(e=>e.kind==='character').length,t('Фактов о персонажах (своих)','Character notes (yours)')],[desk.entries.filter(e=>e.kind==='contradiction').length,t('Отмеченных расхождений','Marked inconsistencies')]])metrics.append(append(E('div','','gt-desk-metric'),E('strong',String(v)),E('span',label)));
 box.append(metrics);return box;
}
function render(){
 body.replaceChildren();const nav=E('div','','gt-desk-tabs');
 const tabs=[['notes',t('Блокнот','Notebook')],['characters',t('Персонажи','Characters')],['compare',t('Сравнение','Compare')]];
 if(ctx.summary.completed)tabs.push(['profile',t('Итоги','Profile')]);
 for(const [id,title] of tabs){const b=B(title,()=>{editing=null;tab=id;render()});b.setAttribute('aria-pressed',String(tab===id));nav.append(b)}
 body.append(nav,E('p',t('Записи хранятся локально только для этого прохождения. Ничего не отправляется.','Entries stay local to this run. Nothing is sent.'),'gt-desk-help'));
 if(tab==='notes')body.append(formEntry('note'),entryList('note'));
 else if(tab==='characters')body.append(formEntry('character'),entryList('character'));
 else if(tab==='compare')body.append(compare(),entryList('contradiction'));
 else body.append(profile());
}
function openDesk(start='notes'){
 ctx=context();if(!ctx)return;
 try{rawDesk=localStorage.getItem(ctx.key);desk=parseDesk(rawDesk)}catch{desk=null}
 tab=start;editing=null;compareA=compareB='';mobileSide='a';returnFocus=document.activeElement;
 if(!modal){
  modal=E('dialog','','gt-desk-dialog');modal.setAttribute('aria-labelledby','gt-desk-title');
  const title=E('h2',t('Рабочий блокнот детектива','Detective’s desk'));title.id='gt-desk-title';
  const close=B('×',()=>modal.close());close.setAttribute('aria-label',t('Закрыть блокнот','Close notebook'));
  status=E('div','','gt-desk-status');status.setAttribute('role','status');
  body=E('div','','gt-desk-body');modal.append(append(E('header','','gt-desk-head'),title,close),status,body);document.body.append(modal);
  modal.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else root.querySelector('.gt-desk-open')?.focus({preventScroll:true})});
 }
 say('');if(!desk){body.replaceChildren(E('p',t('Не удалось прочитать личные записи. Сохранение не изменено.','Could not read personal notes. Existing save was not changed.')));}else render();
 if(!modal.open)modal.showModal();
}
function mount(){
 const game=root.querySelector('.q24-game[data-case-id]');if(!game){if(modal?.open)modal.close();return;}
 const header=game.querySelector('.q24-game-header');if(!header)return;
 if(!header.querySelector('.gt-desk-open')){const b=B(t('Мой блокнот','My notebook'),()=>openDesk(),'q24-btn gt-desk-open');header.append(b);}
 if(game.dataset.phase==='completed'&&!game.querySelector('.gt-desk-profile-entry')){const section=E('div','','gt-desk-profile-entry');section.append(B(t('Мой профиль детектива','My detective profile'),()=>openDesk('profile'),'q24-btn gt-desk-profile-open'));game.append(section);}
}
new MutationObserver(mount).observe(root,{childList:true,subtree:true});mount();
window.addEventListener('storage',e=>{if(modal?.open&&ctx&&e.key===ctx.key)say(t('Записи изменились в другой вкладке. Открой блокнот снова.','Entries changed in another tab. Reopen the notebook.'));if(modal?.open&&ctx&&e.key===runPrefix+ctx.c.id&&context()?.key!==ctx.key)modal.close();});
})();
