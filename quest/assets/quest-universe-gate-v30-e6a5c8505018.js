(()=>{'use strict';
/* Local story progression. This is offline narrative gating, not server-side licensing. */
const L=document.documentElement.lang==='en'?'en':'ru',ru=L==='ru',tr=(a,b)=>ru?a:b;
const oldPrefix='gintoks-quest-official-v24:',newPrefix='gintoks-quest-new-dossier-v28:',ledgerKey='gintoks-quest-story-progress-v30';
const chain={'night-clock':'night-fund','night-letter':'night-clock','universe-glass-room':'universe-silent-pier','universe-last-edition':'universe-glass-room'};
const chains=[['night-fund','night-clock','night-letter'],['universe-silent-pier','universe-glass-room','universe-last-edition']];
const titles={'night-fund':['Ночная смена 01: закрытый фонд','Night Shift 01: Closed collection'],'night-clock':['Ночная смена 02: часы наверху','Night Shift 02: Upstairs clocks'],'night-letter':['Ночная смена 03: седьмая витрина','Night Shift 03: Seventh display'],'universe-silent-pier':['Тихий причал','The Silent Pier'],'universe-glass-room':['Пустая витрина №7','The Empty Case No. 7'],'universe-last-edition':['Последний выпуск','The Last Edition']};
const groups={'field-academy':'training','night-fund':'night-shift','night-clock':'night-shift','night-letter':'night-shift','newyear':'seasonal','campaigns-v23':'campaigns','flagship-zero-hour':'flagship','city-silent-bell':'city','city-empty-platform':'city','universe-silent-pier':'northern-circuit','universe-glass-room':'northern-circuit','universe-last-edition':'northern-circuit'};
const oldCounts={"newyear":10,"lantern":5,"hotel":6,"atlas":7,"blackarchive":8,"postcard-case":6,"night-fund":5,"night-clock":6,"night-letter":7,"tram17":7,"cinema-signal":8,"field-academy":15};
const modernCounts={"archive-lunar-map":6,"panorama-night-relief":6,"deduction-borrowed-voice":6,"digital-museum-archive":7,"living-watercolor":7,"team-greenhouse":3,"forensics-glass-mark":6,"corrupt-double-shadow":6,"choices-two-notices":6,"city-silent-bell":5,"city-empty-platform":5,"flagship-zero-hour":29,"practice-digital-mail":2,"practice-digital-doccompare":2,"practice-digital-reconstruct":2,"practice-digital-logs":2,"practice-visual-panorama":1,"practice-visual-sync":1,"practice-visual-photo":1,"practice-visual-uv":1,"practice-visual-microscope":1,"practice-visual-redaction":1,"practice-lab-workshop":2,"practice-lab-samples":1,"practice-lab-route":1,"practice-lab-alibi":2,"practice-dialogue-call":1,"practice-dialogue-events":1,"practice-dialogue-budget":1,"practice-dialogue-secret":1,"practice-deduction-receipts":1,"practice-deduction-broadcast":1,"practice-deduction-mirror":1,"practice-deduction-timetable":1,"universe-silent-pier":7,"universe-glass-room":7,"universe-last-edition":7};
const read=(key,max=1000000)=>{try{const raw=localStorage.getItem(key);return raw&&raw.length<=max?JSON.parse(raw):null}catch{return null}};
const norm=id=>String(id||'').replace(/^case-/,'');
function label(id){const x=(window.GTDiscoverCatalog?.[L]||[]).find(q=>q.id==='case-'+id);return x?.title||titles[id]?.[ru?0:1]||id}
function group(id){return groups[id]||(id.startsWith('practice-')?id.split('-').slice(0,2).join('-'):'independent')}
function loadedCount(id){return (window.GTNewCaseModules||[]).find(c=>c.id===id)?.stages?.length||modernCounts[id]}
const classicCounts={'night-fund':3,'night-clock':3,'night-letter':4};
function legacy(id){const n=classicCounts[id],r=read('gintoks-detective-run-v1-builtin-v1-'+id);if(!n||!r||r.version!==1||!Number.isInteger(r.solved)||r.solved<0||r.solved>n||!Array.isArray(r.opened))return {started:false,completed:false};return {started:r.solved>0||r.opened.length>0||r.completed===true,completed:r.completed===true&&r.solved===n}}
function current(id){try{
 if(oldCounts[id]){
 const r=read(oldPrefix+id);const c=(window.GTCaseData24||[]).find(c=>c.id===id);
 if(!r||r.v!==24||r.caseId!==id||typeof r.runId!=='string'||!Number.isInteger(r.index)||r.index<0||r.index>=oldCounts[id]||!['playing','passed','completed'].includes(r.phase)||!Array.isArray(r.results)||r.results.length!==(r.phase==='playing'?r.index:r.index+1)||!r.results.every(x=>x&&typeof x.stageId==='string'&&Array.isArray(x.opened)))return legacy(id);
 if(c&&window.GTCaseCore24){try{window.GTCaseCore24.validateRun(c,r)}catch{return {started:false,completed:false}}}
 return {started:true,completed:r.phase==='completed'&&r.index===oldCounts[id]-1&&r.results.length===oldCounts[id]};
 }
 if(id==='short-star'){const r=read('gintoks-quest-short-star-v1');if(!r||r.version!==1||!['a','b'].includes(r.variant)||!Array.isArray(r.opened))return {started:false,completed:false};return {started:r.opened.length>0,completed:Number.isSafeInteger(r.completed)&&r.completed>0&&r.opened.length===7};}
 if(id==='campaigns-v23'){const r=read('gintoks-quest-campaigns-v1');const a=r&&typeof r==='object'?Object.values(r).filter(x=>x&&x.v===1&&Number.isSafeInteger(x.started)):[];return {started:a.some(x=>x.started>0),completed:a.length>=2&&a.every(x=>x.complete===true&&x.solved===true&&Array.isArray(x.history)&&x.history.length===2)};}
 const total=loadedCount(id),r=read(newPrefix+id,500000);
 if(!total||!r||r.v!==1||r.id!==id||!Number.isSafeInteger(r.started)||r.started<=0||!Number.isInteger(r.index)||r.index<0||r.index>total||!['briefing','stage','passed','finished'].includes(r.phase)||!Array.isArray(r.stages)||r.stages.length!==total||!Array.isArray(r.results)||r.results.length!==(r.phase==='passed'?r.index+1:r.index)||!r.results.every(x=>typeof x==='string'&&x.length<1500))return {started:false,completed:false};
 return {started:true,completed:r.phase==='finished'&&r.index===total&&r.results.length===total}
 }catch{return {started:false,completed:false}}}
function prior(){const r=read(ledgerKey,8192);return new Set(Array.isArray(r?.completed)?r.completed.filter(id=>chains.flat().includes(id)):[])}
function refresh(){const set=prior();let changed=false;for(const ids of chains)for(const id of ids)if(!set.has(id)&&current(id).completed){set.add(id);changed=true}
 if(changed)try{localStorage.setItem(ledgerKey,JSON.stringify({v:1,completed:[...set]}))}catch{}return set}
function get(value){const id=norm(value),now=current(id),done=refresh(),prerequisite=chain[id]||null,completed=now.completed||done.has(id);const locked=!!prerequisite&&!now.started&&!completed&&!done.has(prerequisite)&&!current(prerequisite).completed;
 return {id,group:group(id),locked,completed,started:now.started,prerequisite,prerequisiteTitle:prerequisite?label(prerequisite):'',message:locked?tr('Сначала завершите: ','Complete first: ')+label(prerequisite):''}}
function href(id){const x=(window.GTDiscoverCatalog?.[L]||[]).find(q=>q.id==='case-'+norm(id));return x?.href||('/quest/'+L+'/'+(norm(id).startsWith('night-')?'detective/#case=':'dossiers/?case=')+encodeURIComponent(norm(id)))}
window.GTUniverseGate=Object.freeze({get,href,group,chains:chains.map(x=>Object.freeze([...x])),title:label});
if(location.pathname.includes('/classic/detective/')){const check=()=>{const id=new URLSearchParams(location.hash.slice(1)).get('case');if(id&&chain[id]&&get(id).locked)location.replace(href(id))};check();window.addEventListener('hashchange',check)}
let pending=false;const onChange=()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;refresh()})};window.addEventListener('storage',onChange);
const root=document.querySelector('#quest-root,#gtnc-root,#campaign-app,#short-app');if(root)new MutationObserver(onChange).observe(root,{childList:true,subtree:true});refresh();
})();
