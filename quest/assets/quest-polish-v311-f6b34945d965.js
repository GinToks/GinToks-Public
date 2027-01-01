(()=>{'use strict';
const html=document.documentElement,lang=html.lang==='en'?'en':'ru',t=(ru,en)=>lang==='ru'?ru:en;
const shapeKey='gintoks-quest-shape-v1';
const read=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
let shape=read(shapeKey,'rounded')==='square'?'square':'rounded';
function applyShape(){html.dataset.questShape=shape;for(const b of document.querySelectorAll('[data-gtq-shape-choice]'))b.setAttribute('aria-pressed',String(b.dataset.gtqShapeChoice===shape))}
applyShape();
window.addEventListener('storage',e=>{if(e.key===shapeKey||e.key===null){shape=read(shapeKey,'rounded')==='square'?'square':'rounded';applyShape()}});
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e};
const label=(e,v)=>{if(e.textContent!==v)e.textContent=v};
function settings(){
 const body=document.querySelector('.gtq-settings-body');if(!body||body.querySelector('.gt-polish-shape'))return;
 const theme=body.querySelector('#gtq-theme');if(theme){const l=E('label','gt-polish-settings-label',t('Цветовая тема','Color theme'));l.htmlFor=theme.id;theme.before(l)}
 const field=E('fieldset','gt-polish-shape');field.append(E('legend','gt-polish-settings-label',t('Форма интерфейса','Interface shape')));
 const grid=E('div','gt-polish-shape-grid');
 for(const [id,title] of [['rounded',t('Скруглённые','Rounded')],['square',t('Квадратные','Square')]]){const b=E('button','gt-polish-shape-choice');b.type='button';b.dataset.gtqShapeChoice=id;const preview=E('span','gt-polish-shape-preview');preview.setAttribute('aria-hidden','true');preview.append(E('i'),E('i'));b.append(preview,E('span','',title));b.addEventListener('click',()=>{shape=id;applyShape();let s=field.querySelector('.gt-polish-pref-status');label(s,write(shapeKey,id)?t('Сохранено','Saved'):t('Применено, но не сохранено','Applied, not saved'))});grid.append(b)}
 const status=E('small','gt-polish-pref-status');status.setAttribute('role','status');field.append(grid,status);if(theme)theme.after(field);else body.prepend(field);applyShape()
}
const gameRoot=document.getElementById('quest-root')||document.getElementById('gtnc-root');
const motionOk=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&html.dataset.gtncFx!=='off'&&html.dataset.gtOpeningMotion!=='off'&&html.dataset.gtCineMode!=='off'&&window.GTCinematic?.mode?.()!=='off';
let runKey='',previous={notes:0,board:0,people:0,facts:0},seen={board:0,people:0,facts:0},unreadKey='',lastSig='';
const readSeen=k=>{try{let x=JSON.parse(localStorage.getItem(k)||'{}');return {board:Number.isSafeInteger(x.board)&&x.board>=0?x.board:0,people:Number.isSafeInteger(x.people)&&x.people>=0?x.people:0,facts:Number.isSafeInteger(x.facts)&&x.facts>=0?x.facts:0}}catch{return {board:0,people:0,facts:0}}};
function pulse(b){if(!motionOk()||!b?.animate)return;try{b.animate([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'})}catch{}}
function badge(button,n,meaning){if(!button)return;let b=button.querySelector('.gtj-count');if(!b){b=E('span','gtj-count');b.hidden=true;button.append(b)}const v=n?String(n):'';label(b,v);if(b.hidden!==!n)b.hidden=!n;b.title=meaning;const base=button.querySelector('.gtj-tool-label')?.textContent||button.textContent;const aria=base+(n?' · '+meaning:'');if(button.getAttribute('aria-label')!==aria)button.setAttribute('aria-label',aria)}
function progress(ctx){let h=ctx.header;if(!h)return;let old=h.querySelector('.gt-polish-progress');if(!old){old=E('div','gt-polish-progress');let cap=E('span','gt-polish-progress-text'),bar=E('progress','gt-polish-progress-bar');bar.setAttribute('aria-label',t('Прогресс расследования','Investigation progress'));old.append(cap,bar);let exit=h.querySelector('[data-action=exit-investigation],.gtnc-exit');if(exit)exit.before(old);else h.append(old)}
 const total=ctx.c.stages.length,done=ctx.r.results?.length||0,idx=Math.min(ctx.index+1,total),p=old.querySelector('progress');if(p.max!==total)p.max=total;if(p.value!==done)p.value=done;label(old.querySelector('span'),idx+'/'+total);old.title=t('Завершено этапов: ','Completed stages: ')+done+'/'+total
}
function snapshot(ctx){const a=window.GTQuestBoardFacts?.(),p=window.GTQuestPeopleFacts?.();return{notes:window.GTInvestigationJournal?.notes()?.length||0,board:a?.count||0,people:p?.people||0,facts:p?.facts||0}}
function game(){
 if(!gameRoot)return;const ctx=window.GTInvestigationJournal?.context(),dock=ctx?.header?.querySelector('.gtj-dock');
 if(!ctx||!dock||ctx.opening||ctx.r.phase==='briefing'){delete html.dataset.questCaseTheme;runKey='';lastSig='';return}
 const theme=dock.dataset.theme||'detective';if(html.dataset.questCaseTheme!==theme)html.dataset.questCaseTheme=theme;
 progress(ctx);
 let sig=[ctx.key,ctx.r.revision??ctx.r.updated,ctx.r.results?.length,ctx.r.opened?.length,ctx.r.findings?.length,ctx.r.events?.length,window.GTInvestigationJournal.sources().length,window.GTInvestigationJournal.notes().length].join('|');
 // Recompute only when something meaningful changes; rerenders may replace buttons.
 const changedRun=runKey!==ctx.key;
 if(changedRun){runKey=ctx.key;unreadKey='gintoks-quest-unread-v1:'+ctx.key;seen=readSeen(unreadKey);lastSig=''}
 let next=previous;if(lastSig!==sig){next=snapshot(ctx);lastSig=sig}
 const note=dock.querySelector('.gt-journal-open,.qps-open'),board=dock.querySelector('.gt-board-open'),people=dock.querySelector('.gt-people-open');
 // Visiting a tool acknowledges all currently available items, not future items.
 if(document.querySelector('.gtb-dialog[open]')&&seen.board<next.board){seen.board=next.board;write(unreadKey,JSON.stringify(seen))}
 if(document.querySelector('.gtp-dialog[open]:not(.gtj-dialog)')&&(seen.people<next.people||seen.facts<next.facts)){seen.people=Math.max(seen.people,next.people);seen.facts=Math.max(seen.facts,next.facts);write(unreadKey,JSON.stringify(seen))}
 if(!changedRun){if(next.notes>previous.notes)pulse(note);if(next.board>previous.board)pulse(board);if(next.people>previous.people||next.facts>previous.facts)pulse(people)}
 const boardNew=Math.max(0,next.board-seen.board),peopleNew=Math.max(0,next.facts-seen.facts);
 badge(note,next.notes,window.GTInvestigationJournal.usesPhone(ctx)?t('Записей в телефоне: ','Phone notes: ')+next.notes:t('Записей в блокноте: ','Notebook entries: ')+next.notes);
 badge(board,boardNew,t('Новых материалов: ','New materials: ')+boardNew);
 badge(people,peopleNew,t('Новых сведений: ','New facts: ')+peopleNew+t(' · персонажей: ',' · characters: ')+next.people);
 previous=next
}
function catalog(){for(const box of document.querySelectorAll('.q24-case-card .q24-case-mechanics,.qd-card .qd-mechanic-tags')){if(box.parentElement?.classList.contains('gt-polish-mechanics'))continue;const n=box.children.length;if(!n)continue;const wrap=E('details','gt-polish-mechanics');const head=E('summary','',t('Механики','Mechanics')+' · '+n);wrap.append(head);wrap.open=!!box.querySelector('.is-selected');box.before(wrap);wrap.append(box)}}
const prepared=new WeakSet();
function modals(){for(const d of document.querySelectorAll('dialog.gtb-dialog,dialog.gtp-dialog,dialog.gt-desk-dialog')){if(!prepared.has(d)){prepared.add(d);let close=d.querySelector('.gtb-head button,.gtp-head button,.gt-desk-head button');if(close&&!close.hasAttribute('aria-label'))close.setAttribute('aria-label',t('Закрыть окно','Close dialog'));let outside=false;const isOutside=e=>{let r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};d.addEventListener('pointerdown',e=>{outside=isOutside(e)});d.addEventListener('pointerup',e=>{if(outside&&isOutside(e)&&d.open)d.close();outside=false})}
 if(d.open){if(d.dataset.polishTheme!==html.dataset.questCaseTheme)d.dataset.polishTheme=html.dataset.questCaseTheme||'detective'}
 }}
let pending=false;
function refresh(){pending=false;settings();catalog();game();modals()}
function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
function boot(){schedule();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});document.addEventListener('gtj:discovery',schedule);document.addEventListener('gtnc:render',schedule);document.addEventListener('click',schedule,true);document.addEventListener('input',schedule,true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot()
})();
