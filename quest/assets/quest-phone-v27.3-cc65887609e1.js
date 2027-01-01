(()=>{'use strict';
/* Enhance only the already revealed official messenger. Preserve every source
   character; no account, sender, timestamp, fact, storage or game state invented. */
const ru=document.documentElement.lang==='ru',T=(a,b)=>ru?a:b;
const root=document.getElementById('quest-root');
const isExternal=document.documentElement.hasAttribute('data-quest-official-v24')&&document.body?.classList.contains('doc-chat');
if(!root&&!isExternal)return;
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function B(text,cls,fn){const b=E('button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
function split(raw){
 const starts=new Map([[0,'msg']]),initial=/^\s*\d{2}:\d{2}(?:\s|:)/u.test(raw);
 if(initial){
  // Only actual timestamp + explicit speaker, dash or colon, at source
  // sentence/newline boundaries. A time inside a quote is not a new message.
  const timed=/(?:^|(?<=[\n\r.!?…»”]))[ \t\r\n]*(?=\d{2}:\d{2}(?::\s|\s+(?:[—–-]\s|[\p{L}][\p{L}\p{N} _.'’\-]{0,40}:\s)))/gu;
  for(const m of raw.matchAll(timed)){const i=m.index+m[0].length;if(i>0)starts.set(i,'msg')}
  // A separately written line explicitly names its speaker, even if untimed.
  const speaker=/(?<=[\n\r])[ \t]*(?=[\p{L}][\p{L} .’'\-]{0,40}:\s*[«“"])/gu;
  for(const m of raw.matchAll(speaker)){const i=m.index+m[0].length;if(i>0)starts.set(i,'msg')}
  // The actual source may append an editorial explanation after its final
  // quoted line. Keep that prose separate from the conversation.
  const tail=raw.match(/[»”][.!?]?\s+(?=(?:Последняя строка|Last line)(?:\s|[—–-]))/u);
  if(tail){const i=tail.index+tail[0].length;if(i>0)starts.set(i,'note')}
 }else if(/^[«“]/u.test(raw)){
  // An explicit quotation followed by source commentary is a single message,
  // then the original explanatory text (never a fictional second sender).
  const close=raw[0]==='«'?'»':'”',i=raw.indexOf(close,1);
  if(i>=0){const after=raw.slice(i+1).match(/^[.!?]?\s+/u);const at=after?i+1+after[0].length:-1;
   if(at>0&&at<raw.length)starts.set(at,'note')
  }
 }
 const list=[...starts.entries()].sort((a,b)=>a[0]-b[0]);return list.map(([start,type],i)=>({type,text:raw.slice(start,list[i+1]?.[0]??raw.length)}));
}
function style(frame){
 if(frame.dataset.qpReady)return;
 const source=frame.querySelector('.qe-frame-content .qe-source-text');if(!source)return;
 // Do not touch a private role cover (only previously revealed wrapper exists).
 if(frame.closest('.q24-document')?.querySelector('.q24-doc-cover'))return;
 // Source containing markup stays exactly as-is. Official texts are plain
 // paragraphs; do not destroy links or authored HTML to emulate a chat.
 if([...source.childNodes].some(n=>n.nodeType!==3))return;
 frame.dataset.qpReady='1';const original=source.textContent,parts=split(original);
 let selected=-1,view='chat',matches=[],active=-1,timer=null;
 const toolbar=E('div','qp-toolbar'),find=B(T('⌕ Поиск','⌕ Search'),'qp-btn',()=>toggleSearch(search.hidden));
 find.setAttribute('aria-expanded','false');
 const transcript=B(T('Расшифровка','Transcript'),'qp-btn',()=>{view=view==='chat'?'transcript':'chat';selected=-1;render();transcript.setAttribute('aria-pressed',String(view==='transcript'));updateCopy()});
 transcript.setAttribute('aria-pressed','false');
 toolbar.append(find,transcript);
 const search=E('div','qp-search');search.hidden=true;
 const field=E('input','qp-input');field.type='search';field.placeholder=T('Текст или время…','Text or time…');field.setAttribute('aria-label',T('Поиск в переписке','Search messages'));field.maxLength=160;field.autocomplete='off';
 const clear=B(T('Очистить','Clear'),'qp-btn',()=>{field.value='';render();field.focus()});
 const results=E('span','qp-count');results.setAttribute('role','status');
 const prev=B('↑','qp-btn qp-nav',()=>move(-1)),next=B('↓','qp-btn qp-nav',()=>move(1));
 prev.setAttribute('aria-label',T('Предыдущее совпадение','Previous match'));next.setAttribute('aria-label',T('Следующее совпадение','Next match'));
 const row=E('div','qp-search-row'),nav=E('div','qp-search-nav');row.append(field,clear);nav.append(results,prev,next);search.append(row,nav);
 const actions=E('div','qp-actions'),status=E('span','qp-action-status');status.setAttribute('role','status');
 const copy=B(T('Копировать выбранное','Copy selected'),'qp-btn',async()=>{
  if(selected<0||view!=='chat')return;const text=parts[selected].text;
  try{await navigator.clipboard.writeText(text);show(T('Сообщение скопировано','Message copied'))}
  catch{const node=source.querySelector('[data-qp-message="'+selected+'"]');if(!node)return;const range=document.createRange();range.selectNodeContents(node);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);show(T('Текст выделен. Скопируй вручную.','Text selected. Copy it manually.'))}
 });
 copy.disabled=true;actions.append(copy,status);
 const chrome=frame.querySelector(':scope > .qe-frame-chrome');
 if(chrome)chrome.after(toolbar,search);else frame.prepend(toolbar,search);
 frame.querySelector(':scope > .qe-frame-content')?.after(actions);
 field.addEventListener('input',()=>render());
 field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();move(e.shiftKey?-1:1)}else if(e.key==='Escape'){e.preventDefault();toggleSearch(false);find.focus()}});
 function toggleSearch(open){search.hidden=!open;find.setAttribute('aria-expanded',String(open));if(open){field.focus();render()}else{field.value='';render()}}
 function show(s){status.textContent=s;clearTimeout(timer);timer=setTimeout(()=>{if(status.isConnected)status.textContent=''},4000)}
 function updateCopy(){copy.disabled=selected<0||view!=='chat';if(!copy.disabled){const count=parts.slice(0,selected+1).filter(p=>p.type==='msg').length;status.textContent=T('Выбрано сообщение ','Selected message ')+count}else status.textContent=''}
 function folded(s){return s.toLocaleLowerCase(ru?'ru':'en')}
 function highlight(node,text){
  const q=field.value.trim(),needle=folded(q),hay=folded(text);
  // Only RU/EN exact-length case folds are mapped. Never alter source text.
  if(!needle||hay.length!==text.length){node.append(document.createTextNode(text));return}
  let from=0;for(let i=hay.indexOf(needle,from);i>=0;i=hay.indexOf(needle,from)){
   if(i>from)node.append(document.createTextNode(text.slice(from,i)));
   const mark=E('mark','qp-match',text.slice(i,i+needle.length));node.append(mark);matches.push(mark);from=i+needle.length
  }
  if(from<text.length)node.append(document.createTextNode(text.slice(from)))
 }
 function render(){
  source.replaceChildren();source.dataset.qpView=view;matches=[];active=-1;
  if(view==='transcript')highlight(source,original);
  else parts.forEach((part,index)=>{
   // Whitespace between messages remains the exact original DOM textContent,
   // but is not part of a clickable bubble's visual padding.
   const trailing=part.text.match(/\s+$/u)?.[0]||'',value=trailing?part.text.slice(0,-trailing.length):part.text;
   if(part.type==='note'){const node=E('span','qp-note');highlight(node,value);source.append(node)}
   else{
    const m=B(undefined,'qp-message',()=>{selected=selected===index?-1:index;for(const b of source.querySelectorAll('.qp-message'))b.setAttribute('aria-pressed',String(Number(b.dataset.qpMessage)===selected));updateCopy()});
    m.dataset.qpMessage=String(index);m.setAttribute('aria-pressed',String(index===selected));highlight(m,value);source.append(m)
   }
   if(trailing)source.append(document.createTextNode(trailing))
  });
  const enabled=matches.length>0;prev.disabled=!enabled;next.disabled=!enabled;
  if(enabled){active=0;matches[0].dataset.qpCurrent='true'}
  report();
 }
 function report(){results.textContent=field.value.trim()?(matches.length?String(active+1)+' / '+matches.length:T('Нет совпадений','No matches')):''}
 function move(delta){if(!matches.length)return;if(active>=0)delete matches[active].dataset.qpCurrent;active=(active+delta+matches.length)%matches.length;const mark=matches[active];mark.dataset.qpCurrent='true';mark.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});report()}
 render()
}
function scan(){for(const f of (root||document).querySelectorAll('.qe-frame-chat:not([data-qp-ready])'))style(f)}
scan();
if(root){let pending=false;new MutationObserver(records=>{if(!pending&&records.some(r=>r.addedNodes.length)){pending=true;queueMicrotask(()=>{pending=false;scan()})}}).observe(root,{childList:true,subtree:true})}
})();
