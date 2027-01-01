(()=>{'use strict';
// Preserve all original preview contents in place until the browser supports
// native modal dialogs. Every original <details> is usable without JavaScript.
// On enhancement the same DOM nodes move to a sibling dialog *inside the card*,
// preserving copy handlers that look up their inputs relative to that card.
if(!('HTMLDialogElement' in window)||typeof HTMLDialogElement.prototype.showModal!=='function')return;
const RU=document.documentElement.lang==='ru',T=(a,b)=>RU?a:b,root=document.documentElement,records=[];
let active=null,closing=false;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function unlock(rec){
 rec.summary.setAttribute('aria-expanded','false');
 if(active!==rec)return;
 active=null;root.classList.remove('space-preview-open');
 if(!closing&&rec.summary.isConnected&&!rec.card.hidden){try{rec.summary.focus({preventScroll:true})}catch{rec.summary.focus()}}
}
function open(rec){
 if(rec.dialog.open)return;
 if(active&&active!==rec){closing=true;active.dialog.close();closing=false}
 try{rec.details.open=false;rec.dialog.showModal();active=rec;root.classList.add('space-preview-open');rec.summary.setAttribute('aria-expanded','true');rec.content.scrollTop=0;rec.close.focus({preventScroll:true})}
 catch{
  // On rare native-dialog rejection, restore the original disclosure instead of hiding content.
  rec.details.append(...rec.content.childNodes);rec.details.dataset.previewReady='';rec.summary.removeAttribute('aria-haspopup');rec.summary.removeAttribute('aria-controls');rec.summary.removeAttribute('aria-expanded');rec.dialog.remove();rec.details.open=true;
  rec.failed=true
 }
}
for(const [i,details]of [...document.querySelectorAll('details.kit-preview,details.note-preview')].entries()){
 const summary=details.querySelector(':scope > summary'),card=details.closest('.kit-card,.note-card');if(!summary||!card)continue;
 const contents=[...details.childNodes].filter(n=>n!==summary);if(!contents.some(n=>n.nodeType===1))continue;
 const label=card.querySelector('h2')?.textContent?.trim()||summary.textContent.trim(),dialog=make('dialog','space-preview-dialog '+(details.classList.contains('kit-preview')?'space-preview-kit':'space-preview-note')),heading=make('div','space-preview-heading'),headingText=make('div','space-preview-heading-text'),title=make('h2','space-preview-title',label),kicker=make('p','space-preview-kicker',T('ПРЕДПРОСМОТР','PREVIEW')),close=make('button','space-preview-close','×'),content=make('div','space-preview-content'),id='space-preview-'+(i+1);
 dialog.id=id;title.id=id+'-title';dialog.setAttribute('aria-labelledby',title.id);close.type='button';close.setAttribute('aria-label',T('Закрыть предпросмотр','Close preview'));close.setAttribute('title',T('Закрыть','Close'));headingText.append(kicker,title);heading.append(headingText,close);dialog.append(heading,content);
 const rec={dialog,summary,close,content,details,card,failed:false};
 try{card.append(dialog);content.append(...contents);details.dataset.previewReady='true';details.open=false;summary.setAttribute('aria-haspopup','dialog');summary.setAttribute('aria-controls',id);summary.setAttribute('aria-expanded','false')}
 catch{details.append(...contents);dialog.remove();continue}
 summary.addEventListener('click',e=>{if(rec.failed)return;e.preventDefault();open(rec)});
 // The existing notes deep-link code opens a disclosure programmatically. Its
 // original copy/search behavior remains intact, and no expanded card affects the grid.
 details.addEventListener('toggle',()=>{if(!rec.failed&&details.open)open(rec)});
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>unlock(rec));
 let outsideDown=false;const outside=e=>{const b=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};
 dialog.addEventListener('pointerdown',e=>{outsideDown=outside(e)});dialog.addEventListener('click',e=>{if(outsideDown&&outside(e))dialog.close();outsideDown=false});
 records.push(rec)
}
if(records.length)root.classList.add('space-preview-enhanced');
})();
