/* GinToks v29: a local field device for already reviewed case materials.
   No calling, sending, absolute times or narrative facts invented. */
(()=>{'use strict';
const old=document.getElementById('quest-root'),modern=document.getElementById('gtnc-root'),root=old||modern;if(!root)return;
const ru=document.documentElement.lang==='ru',T=(a,b)=>ru?a:b,txt=x=>typeof x==='string'?x:x?.[ru?'ru':'en']||'',norm=x=>String(x||'').replace(/\s+/gu,' ').trim();
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e};
const B=(str,fn,cls='qps-button')=>{const b=E('button',cls,str);b.type='button';b.addEventListener('click',fn);return b};
const S=(tag,attrs,children=[])=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));el.append(...children);return el};
const handset=()=>S('svg',{viewBox:'0 0 24 24',width:24,height:24,'aria-hidden':'true',focusable:'false',fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round'},[S('rect',{x:6,y:2,width:12,height:20,rx:2.6}),S('path',{d:'M10 5h4M11 19h2'})]);
const types={
 chat:{icon:'▤',name:T('Чаты','Chats'),sub:T('Открытая переписка','Reviewed messages')},
 calls:{icon:'☎',name:T('Разговоры','Calls'),sub:T('Записи и расшифровки разговоров','Recorded conversations and transcripts')},
 gallery:{icon:'▧',name:T('Галерея','Gallery'),sub:T('Открытые снимки и описания кадров','Reviewed photographs and frame descriptions')},
 notes:{icon:'▣',name:T('Заметки','Notes'),sub:T('Отмеченные важные фрагменты с источниками','Saved important excerpts with sources')}
};
let dialog,body,title,returnFocus,app='chat',selected='',search='',runKey='',prev,alerts=[],scheduled=false,lastNoticeKey='';
const visible=e=>e&&e.isConnected&&!e.closest('[hidden],[aria-hidden=true],details:not([open])')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const sourceText=e=>{let copy=e.cloneNode(true);for(let n of copy.querySelectorAll('button,input,svg,[hidden],[aria-hidden=true],.gtj-note-actions'))n.remove();return norm(copy.textContent)};
function ctx(){let x=window.GTInvestigationJournal?.context?.();if(!x||x.opening||x.r.phase==='briefing'||!window.GTInvestigationJournal?.usesPhone(x))return null;return x}
function kind(k,header){
 if(k==='chat')return 'chat';if(k==='camera')return 'gallery';if(k==='memo'||k==='note')return 'notes';if(k==='interview')return 'calls';
 const name=norm(header);if(/(?:переписк|\bчат\b|\bchat\b|mail thread|messages?|electronic mail|письмо от)/iu.test(name))return 'chat';
 if(/(?:фото|снимок|кадр|photo|photograph|camera frame|frame transcript|image description)/iu.test(name))return 'gallery';
 if(/(?:допрос|интервью|разговор|звонок|interview|call transcript|conversation)/iu.test(name))return 'calls';
 return null;
}
function materials(x){
 let out={chat:[],calls:[],gallery:[],notes:[]},keys=new Set();
 const add=(category,id,label,content,stage,sourceId='')=>{if(!category||!content||!label||typeof content!=='string'||content.length>15000)return;let k=category+'\u0000'+norm(label)+'\u0000'+norm(content);if(keys.has(k))return;keys.add(k);out[category].push({id,label,content,stage,sourceId})};
 if(!x.modern){
  // The actual validated run is the only authority for unlocked evidence. In
  // shared-device role mode show only the currently revealed document.
  const scan=(stage,ids)=>{for(const eid of ids){const e=stage?.evidence.find(y=>y.id===eid);if(!e)continue;const cat=kind(e.kind,txt(e.title));add(cat,stage.id+'/'+eid,txt(e.title),txt(e.body),txt(stage.title),stage===x.stage?eid:'')}};
  if(x.r.players===1){for(const result of x.r.results)scan(x.c.stages.find(s=>s.id===result.stageId),result.opened||[]);scan(x.stage,x.r.opened||[])}
  else{const doc=root.querySelector('.q24-document[data-document-id]:not(:has(.q24-doc-cover))');if(doc&&x.r.opened.includes(doc.dataset.documentId))scan(x.stage,[doc.dataset.documentId])}
 }else{
  // Completed findings and journal entries are only saved after an actual
  // reveal. Current DOM records are likewise only copied when visible.
  for(const f of x.r.findings||[]){if(f.stage>x.index)continue;add(kind('',f.title),'finding/'+f.id,f.title,f.body,txt(x.c.stages[f.stage]?.title))}
  // Salt on the Watercolor has an explicit per-stage transcript array. Its
  // entries exist only after the player asks a topic or receives a reply.
  // Never read arbitrary stage state or predict unseen follow-ups.
  if(x.id==='living-watercolor')for(let i=0;i<=Math.min(x.index,x.c.stages.length-1);i++){
   const log=x.r.stages?.[i]?.transcript;if(!Array.isArray(log)||log.length>12||!log.length||!log.every(v=>v&&typeof v.who==='string'&&v.who.length<=300&&typeof v.text==='string'&&v.text.length<=1500))continue;
   const stage=txt(x.c.stages[i]?.title),content=log.map(v=>v.who+' · '+v.text).join('\n');add('calls','transcript/'+i,stage,content,stage,i===x.index?'modern-call':'');
  }
  for(let i=0;i<x.r.results.length&&i<x.c.stages.length;i++){const stage=txt(x.c.stages[i]?.title),cat=kind('',stage);if(cat==='gallery')add(cat,'result/'+i,stage,x.r.results[i],stage)}
  for(const f of window.GTInvestigationJournal?.sources?.()||[]){if(f.lang!==(ru?'ru':'en'))continue;const stage=x.c.stages.find(s=>s.id===f.stage);add(kind('',f.title),'seen/'+f.id,f.title,f.body,txt(stage?.title))}
  const area=root.querySelector('.gtnc-puzzle');if(area){for(const e of area.querySelectorAll('.gtnc-message,.living-inbox .living-document,.m4-message,.m4-transcript .m4-line,.pd-transcript .pd-line')){
   if(!visible(e))continue;const inbox=e.closest('.living-inbox'),head=inbox?.querySelector('strong')||e.querySelector('.gtnc-message-head,strong'),content=e.querySelector('p,span'),cat=e.closest('.m4-transcript,.pd-transcript')?'calls':'chat';
   const label=norm(head?.textContent)||txt(x.stage?.title),str=content?sourceText(content):sourceText(e);add(cat,'visible/'+cat+'/'+label+'/'+str,label,str,txt(x.stage?.title))
  }}
 }
 out.notes=window.GTInvestigationJournal?.notes?.()||[];
 return out;
}
function open(which='notes'){const x=ctx();if(!x)return;returnFocus=document.activeElement;app=which;selected='';search='';
 if(!dialog){dialog=E('dialog','qps-dialog');dialog.setAttribute('aria-labelledby','qps-title');const header=E('header','qps-header');const lead=E('div');lead.append(E('small','qps-kicker','GINTOKS / '+T('ПОЛЕВОЙ ТЕРМИНАЛ','FIELD DEVICE')));title=E('h2','',T('Телефон следователя','Investigator phone'));title.id='qps-title';lead.append(title);const close=B('×',()=>dialog.close());close.setAttribute('aria-label',T('Закрыть телефон','Close phone'));header.append(lead,close);body=E('div','qps-body');dialog.append(header,body);document.body.append(dialog);dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else root.querySelector('.qps-open')?.focus({preventScroll:true})})}
 render();if(!dialog.open)dialog.showModal();
}
function render(){
 const x=ctx();if(!x||!dialog){if(dialog?.open)dialog.close();return}
 const items=materials(x);body.replaceChildren();
 const home=E('div','qps-apps');home.setAttribute('role','group');home.setAttribute('aria-label',T('Приложения телефона','Phone apps'));
 for(const [id,d]of Object.entries(types)){const button=B('',()=>{app=id;selected='';search='';render()},'qps-app');button.setAttribute('aria-pressed',String(app===id));button.dataset.qpsApp=id;button.append(E('span','qps-app-icon',d.icon),E('span','qps-app-label',d.name),E('small','qps-app-count',String(items[id].length)));home.append(button)}
 body.append(E('p','qps-device-note',T('Локальный архив уже открытых материалов дела. Устройство не подключено к реальной связи; приложения не открывают новые улики.','Local archive of already reviewed case materials. No real communications; the apps cannot reveal new clues.')),home);
 const panel=E('section','qps-panel');panel.append(E('h3','',types[app].name),E('p','qps-muted',types[app].sub));body.append(panel);
 if(app==='notes'){const journal=E('div','qps-notes');panel.append(journal);window.GTInvestigationJournal?.renderNotes(journal,{phone:true,onClose:()=>dialog.close(),onChange:()=>{const n=window.GTInvestigationJournal.notes().length;const badge=home.querySelector('[data-qps-app=notes] .qps-app-count');if(badge)badge.textContent=String(n)}});return}
 if(!items[app].length){panel.append(E('p','qps-empty',T('Здесь пока нет открытых материалов. Они появятся после изучения соответствующих улик.','No reviewed materials here yet. They appear after examining relevant clues.')));return}
 const field=E('input','qps-search');field.type='search';field.placeholder=T('Поиск по архиву…','Search archive…');field.setAttribute('aria-label',T('Поиск в текущем приложении','Search this app'));field.value=search;field.maxLength=160;panel.append(field);
 const list=E('div','qps-list'),reader=E('div','qps-reader');panel.append(list,reader);
 const draw=()=>{list.replaceChildren();let filtered=items[app].filter(e=>!norm(search)||norm(e.label+' '+e.content).toLocaleLowerCase().includes(norm(search).toLocaleLowerCase()));
  if(!filtered.length){list.append(E('p','qps-empty',T('Совпадений нет','No matches')));reader.replaceChildren();return}
  if(!filtered.some(e=>e.id===selected))selected=filtered[0].id;
  for(const e of filtered){const b=B('',()=>{selected=e.id;draw()},'qps-entry');b.setAttribute('aria-pressed',String(selected===e.id));b.append(E('span','qps-entry-icon',types[app].icon));const main=E('span','qps-entry-main');main.append(E('strong','',e.label));if(e.stage)main.append(E('small','',e.stage));b.append(main);list.append(b)}
  const e=filtered.find(e=>e.id===selected);drawReader(e,reader);
 };
 field.addEventListener('input',()=>{search=field.value;draw()});draw()
}
function drawReader(e,reader){
 reader.replaceChildren(E('h4','',e.label));if(e.stage)reader.append(E('p','qps-muted',e.stage));
 if(app==='gallery'){
  const card=E('figure','qps-image-record');const icon=E('div','qps-image-mark','▧');icon.setAttribute('aria-hidden','true');card.append(icon,E('figcaption','',T('Описание кадра из открытого источника. Изображение не дорисовано.','Frame description from the reviewed source. No reconstructed image.')));reader.append(card)
 }
 if(app==='chat'){
  // Keep the original text verbatim, splitting only at explicit timestamps.
  let parts=e.content.split(/(?<=[.!?…»”\n])\s*(?=\d{2}:\d{2}(?:\s|:))/u);
  const stack=E('div','qps-chat');for(const p of parts)stack.append(E('p','qps-bubble',p));reader.append(stack);
 }else reader.append(E('p',app==='calls'?'qps-transcript':'qps-document',e.content));
 if(e.sourceId==='modern-call'){const go=B(T('Вернуться к телефону персонажа','Return to character call'),()=>{dialog.close();root.querySelector('.living-call')?.scrollIntoView({block:'start',behavior:'instant'})});reader.append(go)}
 else if(e.sourceId){const go=B(T('Открыть исходную улику','Open source clue'),()=>{const x=ctx();if(!x)return;const b=[...root.querySelectorAll('[data-action=open-evidence][data-evidence-id]')].find(y=>y.dataset.evidenceId===e.sourceId);if(!b)return;dialog.close();b.click();queueMicrotask(()=>root.querySelector('.q24-document')?.scrollIntoView({block:'nearest',behavior:'instant'}))});reader.append(go)}
}
function eventSnapshot(x){
 if(x.modern)return {event:new Set(x.r.events||[]),finding:new Set((x.r.findings||[]).map(e=>e.id)),stage:x.index};
 return {stage:x.index,open:new Set(x.r.opened||[])}
}
function atmosphere(x){
 if(x.key!==runKey){runKey=x.key;prev=eventSnapshot(x);alerts=[];lastNoticeKey='';return}
 const now=eventSnapshot(x);if(!prev){prev=now;return}
 let next=[];
 if(x.modern){
  for(const event of x.r.events||[])if(!prev.event.has(event))next.push({kind:'event',title:T('Событие расследования','Investigation event'),detail:event});
  if(!next.length){const count=[...(now.finding||[])].filter(id=>!prev.finding.has(id)).length;if(count)next.push({kind:'archive',title:T('Архив обновлён','Archive updated'),detail:T('Зафиксирован новый открытый материал.','A newly reviewed material was recorded.')})}
 }else if(now.stage===prev.stage){
  for(const eid of now.open)if(!prev.open.has(eid)){const e=x.stage?.evidence.find(v=>v.id===eid);if(!e)continue;const cat=kind(e.kind,txt(e.title));next.push({kind:cat==='chat'?'chat':'archive',title:cat==='chat'?T('Сообщение в архиве','Message in archive'):T('Архив обновлён','Archive updated'),detail:txt(e.title)})}
 }else if(now.stage>prev.stage)next.push({kind:'archive',title:T('Материалы дела обновлены','Case materials updated'),detail:T('Продолжение расследования доступно.','The investigation can continue.')});
 prev=now;if(next.length)alerts=next.slice(-2);
}
function showAlerts(x){
 const host=x.header;if(!host)return;let box=root.querySelector('.qps-alerts');
 if(!alerts.length){box?.remove();return}
 const key=alerts.map(y=>y.kind+y.title+y.detail).join('|');if(box?.dataset.qpsNotice===key)return;box?.remove();
 box=E('aside','qps-alerts');box.dataset.qpsNotice=key;box.setAttribute('aria-live','polite');const mode=x.modern?x.r.fx:window.GTCinematic?.mode?.();if(key!==lastNoticeKey&&mode&&mode!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)box.dataset.qpsMotion='on';lastNoticeKey=key;
 for(const item of alerts){const alert=E('div','qps-alert'),icon=E('span','qps-alert-icon',item.kind==='chat'?'▤':item.kind==='event'?'◉':'▣');icon.setAttribute('aria-hidden','true');const text=E('div','qps-alert-copy');text.append(E('strong','',item.title),E('small','',item.detail));alert.append(icon,text);const b=B('×',()=>{alerts=alerts.filter(v=>v!==item);showAlerts(x)},'qps-alert-close');b.setAttribute('aria-label',T('Закрыть уведомление','Dismiss notification'));alert.append(b);box.append(alert)}
 host.after(box)
}
function scan(){
 scheduled=false;const x=ctx();if(!x){prev=null;runKey='';alerts=[];root.querySelector('.qps-alerts')?.remove();for(const el of root.querySelectorAll('.qps-open,.qps-phone-link'))el.remove();for(const d of root.querySelectorAll('.qps-dock'))d.classList.remove('qps-dock');if(dialog?.open)dialog.close();return}
 const dock=x.header?.querySelector('.gtj-dock');if(dock&&!dock.querySelector('.qps-open')){const b=B('',()=>open('notes'),'gtj-tool qps-open');b.setAttribute('aria-label',T('Телефон','Phone'));const icon=E('span','gtj-tool-icon qps-handset');icon.append(handset());const count=E('span','gtj-count');count.hidden=true;b.append(icon,E('span','gtj-tool-label',T('Телефон','Phone')),count);const first=dock.querySelector('.gtj-tool');if(first)first.after(b);else dock.append(b);dock.classList.add('qps-dock')}
 for(const tool of root.querySelectorAll('.qp-toolbar'))if(!tool.querySelector('.qps-phone-link')){const b=B(T('Приложения','Apps'),()=>open('chat'),'qp-btn qps-phone-link');const icon=handset();icon.classList.add('qps-inline-phone');b.prepend(icon);tool.append(b)}
 const badge=dock?.querySelector('.qps-open .gtj-count'),n=window.GTInvestigationJournal.notes().length;if(badge){const v=n?String(n):'';if(badge.textContent!==v)badge.textContent=v;if(badge.hidden!==!n)badge.hidden=!n}atmosphere(x);showAlerts(x);
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});document.addEventListener('gtj:discovery',schedule);document.addEventListener('gtj:notes-changed',()=>{schedule();if(dialog?.open&&app==='notes')queueMicrotask(()=>{if(dialog.open)render()})});document.addEventListener('gtnc:render',schedule);root.addEventListener('click',schedule,true);schedule();
})();
