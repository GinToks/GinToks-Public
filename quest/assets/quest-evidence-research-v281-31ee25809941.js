(()=>{'use strict';
/* Original evidence tools: only DOM-revealed, already-opened clue text is used.
   No case answer data, localStorage, role data, network requests or game mutation. */
const root=document.getElementById('quest-root');if(!root)return;
const ru=document.documentElement.lang==='ru',T=(a,b)=>ru?a:b;
const plan={
 newyear:{stage:'bulletin',kind:'docs',ids:['old','active']},
 lantern:{stage:'inventory',kind:'ledger',ids:['registry','tags']},
 hotel:{stage:'time-shift',kind:'time',ids:['calibration','stamps','phone']},
 atlas:{stage:'window',kind:'time',ids:['schedule','dispatch']},
 blackarchive:{stage:'two-clocks',kind:'time',ids:['calibration','a-log','b-log']},
 'postcard-case':{stage:'time-correction',kind:'time',ids:['clock-calibration','camera-stills','reference-events']},
 'night-fund':{stage:'three-folders',kind:'observations',ids:['nina-photos','marked-ids']},
 'night-clock':{stage:'actual-time',kind:'time',ids:['clock-pairs','nina-metadata']},
 'night-letter':{stage:'actual-seal',kind:'observations',ids:['seal-photo','seal-register']},
 tram17:{stage:'register',kind:'ledger',ids:['receipts','index-key']},
 'cinema-signal':{stage:'search',kind:'archive',ids:['panel','archive']},
 'field-academy':{stage:'compare-invites',kind:'docs',ids:['approval','compare']}
};
const titles={docs:T('Сравнение документов','Document comparison'),ledger:T('Сверка записей и реестров','Register cross-check'),time:T('Лаборатория времени','Time alignment lab'),observations:T('Сверка наблюдений','Observation cross-check'),archive:T('Поиск и сверка архива','Archive search and comparison')};
let state=null,pending=false;
const E=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
const B=(text,fn,cls='qrf-btn')=>{const b=E('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
function announce(s,text){s.status.textContent=text}
function highlight(node,text,query){node.replaceChildren();const q=query.trim().toLocaleLowerCase(ru?'ru':'en'),hay=text.toLocaleLowerCase(ru?'ru':'en');if(!q||hay.length!==text.length){node.textContent=text;return 0}
 let pos=0,n=0;for(let i=hay.indexOf(q,pos);i>=0;i=hay.indexOf(q,pos)){if(i>pos)node.append(document.createTextNode(text.slice(pos,i)));node.append(E('mark','qrf-match',text.slice(i,i+q.length)));pos=i+q.length;n++}if(pos<text.length)node.append(document.createTextNode(text.slice(pos)));return n}
function title(s,id){return s.sources[id]?.title||''}
function docCard(s,id){const c=E('article','qrf-source'),h=E('h4','',title(s,id)),p=E('p','qrf-source-text');c.append(h,p);return {c,p}}
function searchUI(s,area,targets){
 const row=E('div','qrf-row'),input=E('input','qrf-search');input.type='search';input.maxLength=160;input.value=s.query||'';input.placeholder=T('Слово, код, время…','Word, code, time…');input.setAttribute('aria-label',T('Искать в открытых уликах','Search opened clues'));
 const count=E('span','qrf-muted');count.setAttribute('role','status');row.append(input,B(T('Очистить','Clear'),()=>{input.value='';s.query='';refresh();input.focus()}));area.append(row,count);
 function refresh(){let n=0;for(const {node,text}of targets)n+=highlight(node,text,s.query||'');count.textContent=s.query?.trim()?T('Совпадений: ','Matches: ')+n:''}
 input.addEventListener('input',()=>{s.query=input.value.slice(0,160);refresh()});refresh();return refresh
}
function documents(s,area){
 area.append(E('p','qrf-muted',T('Сравни две открытые записи. Наложение и поиск помогают заметить различия, но не отмечают правильную редакцию.','Compare the two opened records. Overlay and search help reveal differences without identifying the correct revision.')));
 const cards=s.ids.map(id=>({...docCard(s,id),id})),split=E('div','qrf-docs');for(const d of cards)split.append(d.c);
 const ctrl=E('div','qrf-row'),mode=B('',()=>{s.overlay=!s.overlay;apply()});ctrl.append(mode);area.append(ctrl);
 const range=E('input','qrf-slider');range.type='range';range.min='0';range.max='100';range.step='1';range.value=String(s.position??50);range.setAttribute('aria-label',T('Наложение второй записи','Second record overlay'));
 const rangeWrap=E('div','qrf-row');rangeWrap.append(B(T('Первая','First'),()=>set(0)),range,B(T('Вторая','Second'),()=>set(100)));area.append(rangeWrap,split);
 function set(n){s.position=n;range.value=String(n);split.style.setProperty('--qrf-reveal',n+'%');cards[0].c.setAttribute('aria-hidden',String(!!s.overlay&&n===100));cards[1].c.setAttribute('aria-hidden',String(!!s.overlay&&n===0))}
 function apply(){split.classList.toggle('qrf-overlay',!!s.overlay);rangeWrap.hidden=!s.overlay;mode.textContent=s.overlay?T('Показать рядом','Show side by side'):T('Наложить документы','Overlay documents');mode.setAttribute('aria-pressed',String(!!s.overlay));set(s.position??50)}
 range.addEventListener('input',()=>set(Number(range.value)));apply();
 searchUI(s,area,cards.map(d=>({node:d.p,text:s.sources[d.id].text})));
}
function fragments(text){
 // All excerpts are substrings of actual revealed text; no synthetic records.
 const ends=[0];for(const m of text.matchAll(/(?:[.;!?…][»”]?\s+|\n+)/gu)){const i=m.index+m[0].length;if(i>0&&i<text.length)ends.push(i)}
 return [...new Set(ends)].map((a,i,arr)=>text.slice(a,arr[i+1]??text.length)).filter(x=>x.trim())
}
function crosscheck(s,area){
 area.append(E('p','qrf-muted',T('Отметь по одному фрагменту в разных источниках и сравни их в рабочей карточке. Это личная заметка, не ответ и не новое доказательство.','Mark one excerpt in different sources and compare them on a working card. This is a personal note, not an answer or new evidence.')));
 const lists=E('div','qrf-docs'),chosen=E('div','qrf-chosen'),targets=[];area.append(lists,chosen);
 function renderChosen(){chosen.replaceChildren(E('strong','',T('Моя сверка','My cross-check')));let n=0;for(const id of s.ids){const i=s.marks[id];if(i===undefined)continue;const text=fragments(s.sources[id].text)[i];if(text===undefined)continue;n++;const item=E('div','qrf-marked');item.append(E('small','',title(s,id)),E('p','',text),B(T('Снять отметку','Unmark'),()=>{delete s.marks[id];renderChosen();refreshPressed()}));chosen.append(item)}if(!n)chosen.append(E('p','qrf-muted',T('Пока ничего не отмечено.','Nothing marked yet.')));else chosen.append(B(T('Очистить сверку','Clear cross-check'),()=>{s.marks={};renderChosen();refreshPressed()}))}
 const buttons=[];for(const id of s.ids){const card=E('article','qrf-source');card.append(E('h4','',title(s,id)));const body=E('div','qrf-fragments');for(const [i,text]of fragments(s.sources[id].text).entries()){const b=B('',()=>{if(s.marks[id]===i)delete s.marks[id];else s.marks[id]=i;renderChosen();refreshPressed()},'qrf-fragment');const span=E('span','');b.append(span);body.append(b);buttons.push([id,i,b]);targets.push({node:span,text})}card.append(body);lists.append(card)}
 function refreshPressed(){for(const[id,i,b]of buttons)b.setAttribute('aria-pressed',String(s.marks[id]===i))}renderChosen();refreshPressed();searchUI(s,area,targets)
}
function literalMarks(s){const out=[];for(const src of s.ids){const text=s.sources[src].text;for(const m of text.matchAll(/(?<![\d:])([01]\d|2[0-3]):([0-5]\d)(?![\d:])/gu)){const start=m.index,end=start+m[0].length,context=text.slice(Math.max(0,start-24),Math.min(text.length,end+32));out.push({id:src+':'+start,src,raw:m[0],minute:Number(m[1])*60+Number(m[2]),context})}}return out}
function timeLabel(min){const n=((min%1440)+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function timeLab(s,area){
 area.append(E('p','qrf-muted',T('Отметки извлечены буквально из открытых записей. Выбери нужные, вручную введи поправку для каждой и сравни свою шкалу. Поправки — гипотеза, не ответ.','Timestamps are taken literally from opened records. Select relevant ones, manually enter a correction for each and compare your timeline. Corrections are hypotheses, not answers.')));
 const docs=E('details','qrf-originals'),sum=E('summary','',T('Открытые источники (полный текст)','Opened sources (full text)'));docs.append(sum);for(const id of s.ids){const x=docCard(s,id);x.p.textContent=s.sources[id].text;docs.append(x.c)}area.append(docs);
 const marks=literalMarks(s),list=E('div','qrf-times'),timeline=E('section','qrf-timeline'),bar=E('div','qrf-row');bar.append(B(T('Сбросить поправки и выбор','Reset corrections and selection'),()=>{s.time={};draw();updateTimeline()}));area.append(bar,list,timeline);
 function rowState(id){return s.time[id]??={selected:false,offset:0}}
 function updateTimeline(){timeline.replaceChildren(E('h4','',T('Моя шкала времени','My timeline')));const chosen=marks.filter(m=>rowState(m.id).selected).map(m=>({...m,value:m.minute+rowState(m.id).offset})).sort((a,b)=>a.value-b.value);if(!chosen.length){timeline.append(E('p','qrf-muted',T('Выбери отметки для своей шкалы.','Select marks for your timeline.')));return}
 for(const m of chosen){const r=E('div','qrf-timeline-item');r.append(E('strong','',timeLabel(m.value)),E('small','',title(s,m.src)),E('span','',m.raw+' '+(rowState(m.id).offset>=0?'+':'')+rowState(m.id).offset+' '+T('мин','min')),E('p','',m.context));timeline.append(r)}}
 function draw(){list.replaceChildren();for(const m of marks){const st=rowState(m.id),row=E('div','qrf-time-row'),label=E('label','qrf-time-label'),check=E('input');check.type='checkbox';check.checked=st.selected;check.addEventListener('change',()=>{st.selected=check.checked;updateTimeline()});label.append(check,E('strong','',m.raw),E('span','',title(s,m.src)));const info=E('p','qrf-muted',m.context);const ctl=E('div','qrf-offset'),input=E('input');input.type='number';input.min='-60';input.max='60';input.step='1';input.value=String(st.offset);input.setAttribute('aria-label',T('Поправка для ','Correction for ')+m.raw+' · '+title(s,m.src));const result=E('output','',timeLabel(m.minute+st.offset));const set=n=>{st.offset=Math.max(-60,Math.min(60,Number.isFinite(n)?Math.round(n):0));input.value=String(st.offset);result.textContent=timeLabel(m.minute+st.offset);updateTimeline()};input.addEventListener('change',()=>set(Number(input.value)));const unit=E('span','qrf-muted',T('мин','min'));ctl.append(B('−',()=>set(st.offset-1)),input,unit,B('+',()=>set(st.offset+1)),result);row.append(label,info,ctl);list.append(row)}}draw();updateTimeline();
}
function mount(game,s){
 const evidence=game.querySelector('.q24-evidence-list')?.parentElement;if(!evidence||game.querySelector('.qrf-tool'))return;
 const tool=E('details','qrf-tool');tool.open=s.open;tool.dataset.qrfKind=s.kind;tool.dataset.qrfStage=s.stage;
 const summary=E('summary','',titles[s.kind]);const badge=E('span','qrf-tag',T('РАБОЧИЙ ИНСТРУМЕНТ','WORKING TOOL'));summary.append(badge);tool.append(summary);const area=E('div','qrf-area');tool.append(area);s.status=E('p','qrf-status');s.status.setAttribute('role','status');
 if(s.kind==='time')timeLab(s,area);else if(s.kind==='docs')documents(s,area);else crosscheck(s,area);
 area.append(s.status,E('p','qrf-muted',T('Личные проверки не изменяют ответ, улики, доказательства или сохранение дела.','Personal experiments do not change answers, clues, proof or case saves.')));
 tool.addEventListener('toggle',()=>{s.open=tool.open});evidence.append(tool)
}
function scan(){
 pending=false;const game=root.querySelector('.q24-game[data-case-id][data-phase="playing"]');if(!game){state=null;return}
 const p=plan[game.dataset.caseId],list=game.querySelector('.q24-evidence-list');if(!p||!list){state=null;return}
 const buttons=[...list.querySelectorAll('[data-evidence-id]')],find=id=>buttons.find(b=>b.dataset.evidenceId===id);
 if(!p.ids.every(id=>find(id))){state=null;game.querySelector('.qrf-tool')?.remove();return}
 const key=game.dataset.caseId+'/'+p.stage;if(!state||state.key!==key)state={key,stage:p.stage,kind:p.kind,ids:p.ids,sources:Object.create(null),query:'',position:50,overlay:false,marks:{},time:{},open:false};
 const doc=game.querySelector('.q24-document[data-document-id]');
 if(doc?.querySelector('.q24-doc-cover')){game.querySelector('.qrf-tool')?.remove();return}
 if(doc&&p.ids.includes(doc.dataset.documentId)&&find(doc.dataset.documentId)?.querySelector('.q24-open-mark')?.textContent.trim()==='✓'){
  const body=doc.querySelector('.q24-document-body'),src=body?.querySelector('.qe-source-text')||body?.querySelector(':scope > p:not(.q24-note)'),h=body?.querySelector('h3');
  if(src&&h&&src.textContent.length<12000)state.sources[doc.dataset.documentId]={title:h.textContent,text:src.textContent}
 }
 // No reading persisted game data. Each actual source must have been revealed
 // in the current stage/session and still be marked read by the original UI.
 if(p.ids.every(id=>state.sources[id]&&find(id)?.querySelector('.q24-open-mark')?.textContent.trim()==='✓'))mount(game,state);
 else game.querySelector('.qrf-tool')?.remove()
}
scan();new MutationObserver(records=>{if(!pending&&records.some(r=>r.addedNodes.length||r.removedNodes.length)){pending=true;queueMicrotask(scan)}}).observe(root,{childList:true});
})();
