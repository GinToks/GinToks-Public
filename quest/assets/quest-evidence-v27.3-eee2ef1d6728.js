(()=>{'use strict';
/* The document's existing revealed DOM is the sole source of evidence.
   No model data, state, storage, hidden text, generated facts or network access. */
const root=document.getElementById('quest-root');
const lang=document.documentElement.lang==='ru'?'ru':'en';
const marks={
 memo:'<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 11h8m-8 3h8m-8 3h6"/>',
 note:'<path d="M5 3h14v16l-5 2H5zM8 8h8m-8 4h8m-8 4h5M14 21v-4h5"/>',
 chat:'<path d="M3 4h16v11H9l-5 4v-4H3zM7 8h8m-8 3h6M21 7v11h-7l-4 3v-3"/>',
 log:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m7 8 4 4-4 4m6 0h4"/>',
 ledger:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M8 3v18m6-12v12M3 9h18M3 15h18"/>',
 camera:'<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M6 9V7h3m9 2V7h-3M6 14v2h3m9-2v2h-3M9 22h6M12 19v3"/><circle cx="12" cy="11.5" r="2.5"/>',
 map:'<path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
 web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6 6.5h.5m2 0h.5m2 0h.5M7 13h10m-10 4h8"/>',
 interview:'<path d="M4 5h16v12h-8l-5 4v-4H4z"/><path d="M8 10h3v3H8zm5 0h3v3h-3z" fill="currentColor" stroke="none"/>',
 object:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5m-9 5v8"/><path d="M7.5 5.5l9 5" opacity=".8"/>'
};
const labels={chat:['ПЕРЕПИСКА','MESSAGES'],note:['ЛИСТОК ИЗ БЛОКНОТА','NOTEBOOK PAGE'],memo:['ДОКУМЕНТ','DOCUMENT'],log:['ЖУРНАЛ СОБЫТИЙ','EVENT LOG'],ledger:['РЕЕСТР','LEDGER'],camera:['МАТЕРИАЛЫ НАБЛЮДЕНИЯ','OBSERVATION RECORD'],web:['ВЕБ-УЛИКА','WEB CLUE'],interview:['ПРОТОКОЛ БЕСЕДЫ','INTERVIEW TRANSCRIPT'],map:['ЛЕГЕНДА / КАРТА','LEGEND / MAP'],object:['КАРТОЧКА ПРЕДМЕТА','OBJECT RECORD']};
const el=(tag,cls)=>{const a=document.createElement(tag);a.className=cls;return a};
const deco=(cls,text)=>{const a=el('span',cls);a.setAttribute('aria-hidden','true');if(text)a.textContent=text;return a};
function icon(type){const mark=deco('qe-doc-mark'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('focusable','false');svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+marks[type]+'</g>';mark.append(svg);return mark;}
function frame(source,type,external=false){
 if(!source||source.closest('.qe-frame'))return;
 // Move the existing node, never reconstruct the text. No segmentation or
 // invented sender/timestamp is added to a real clue.
 const wrapper=el('div','qe-frame qe-frame-'+type);wrapper.dataset.qeKind=type;
 const chrome=el('div','qe-frame-chrome');chrome.setAttribute('aria-hidden','true');
 const caption=deco('qe-frame-caption',labels[type][lang==='ru'?0:1]);
 if(type==='chat'){
  const status=el('div','qe-phone-status');status.setAttribute('aria-hidden','true');
  status.append(deco('qe-phone-notch'),deco('qe-phone-signal'),deco('qe-phone-battery'));
  chrome.append(status);const messenger=el('div','qe-messenger-head');messenger.append(icon('chat'),caption);chrome.append(messenger);
 }else if(type==='memo'){
  chrome.append(icon(type),caption,deco('qe-paper-stamp',lang==='ru'?'МАТЕРИАЛ ДЕЛА':'CASE MATERIAL'));
 }else if(type==='note'){
  chrome.append(deco('qe-note-binding'),caption);
 }else if(type==='web'||type==='log'){
  chrome.append(deco('qe-window-buttons'),caption,icon(type));
 }else if(type==='camera'){
  chrome.append(deco('qe-monitor-dot'),caption,icon(type));
 }else if(type==='interview'){
  chrome.append(icon(type),caption,deco('qe-recorder-bars'));
 }else {
  chrome.append(icon(type),caption);
 }
 const content=el('div','qe-frame-content'),foot=el('div','qe-frame-foot');foot.setAttribute('aria-hidden','true');
 source.parentNode.insertBefore(wrapper,source);wrapper.append(chrome,content,foot);
 // External official dossiers sometimes include a real existing evidence art
 // node; move it into the frame without copying, hiding or fabricating it.
 if(external&&['camera','map','web','object'].includes(type)){
  const old=wrapper.previousElementSibling;
  if(old?.matches('.art'))content.append(old)
 }
 source.classList.add('qe-source-text');content.append(source);
 if(type==='chat')foot.append(deco('qe-phone-home'));
 else if(type==='camera')foot.append(deco('qe-monitor-stand'));
 else if(type==='interview')foot.append(deco('qe-recorder-grille'));
}
const selected='.q24-document[data-cinematic-kind]';
function style(doc){
 const type=doc.dataset.cinematicKind;if(!Object.hasOwn(marks,type))return;
 const body=doc.querySelector(':scope > .q24-document-body'),head=doc.querySelector(':scope > .q24-document-head');
 if(!body||!head||body.querySelector('.q24-doc-cover')||!body.querySelector(':scope > h3'))return;
 const source=body.querySelector(':scope > p:not(.q24-note)');
 if(!source)return;
 doc.dataset.qeStyle=type;
 if(!head.querySelector('.qe-doc-mark'))head.prepend(icon(type));
 frame(source,type);
}
function scan(node){if(node.nodeType!==1)return;if(node.matches(selected))style(node);for(const doc of node.querySelectorAll(selected))style(doc)}
if(root){
 scan(root);
 new MutationObserver(records=>{for(const r of records)for(const child of r.addedNodes)scan(child)}).observe(root,{childList:true});
}else if(document.documentElement.hasAttribute('data-quest-official-v24')){
 const type=Object.keys(marks).find(k=>document.body.classList.contains('doc-'+k));
 const source=document.querySelector('main article > .body');
 if(type&&source){document.body.dataset.qeExternal=type;frame(source,type,true)}
}
})();
