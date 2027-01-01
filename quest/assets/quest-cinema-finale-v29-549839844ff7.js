(()=>{'use strict';
/* Official dossiers only. Read-only replay of an already-rendered, completed case. */
const html=document.documentElement,ru=html.lang==='ru',tr=(a,b)=>ru?a:b,lang=ru?'ru':'en';
const E=(tag,text='',cls='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==null&&text!=='')el.textContent=text;return el};
const str=(v)=>typeof v==='string'?v:typeof v?.[lang]==='string'?v[lang]:'';
const label=(v,a,b)=>v[ru?0:1]||tr(a,b);
const themes={
 festive:['Праздничное расследование','Festive investigation','#f6d58e','#6b5420','#263c35','#34564a','orbit','serif'],
 noir:['Детективное дело','Noir investigation','#f5a894','#963d35','#2d252b','#64383b','film','sans'],
 hotel:['Отель · оперативное дело','Hotel · case file','#e1b5b3','#813b47','#30242b','#5b3a43','grid','serif'],
 science:['Научная лаборатория','Science laboratory','#a3e6ee','#176479','#172d37','#275260','grid','mono'],
 archive:['Архивное расследование','Archive mystery','#f5d399','#79551f','#2b2924','#594633','ledger','serif'],
 protocol:['Особый протокол','Special protocol','#cbb9fe','#59478a','#28263d','#48415e','ledger','mono'],
 postal:['Почтовый архив','Postal archive','#ffccad','#81492d','#30282a','#6a4b3b','ledger','serif'],
 time:['Хронологическое дело','Chronological investigation','#e0dba1','#655a16','#302e23','#514a31','orbit','mono'],
 transit:['Городское расследование','City investigation','#a9dec4','#22684a','#1c3231','#33524b','tracks','sans'],
 cinema:['Киноархив','Film archive','#ffd6ab','#87522e','#302421','#604333','film','serif'],
 academy:['Учебное расследование','Investigation academy','#ebd6a5','#795a28','#292b28','#4b4d36','grid','sans'],
 panorama:['Наблюдение · панорама','Observation · panorama','#badcef','#275e84','#22313d','#3a5870','tracks','sans'],
 digital:['Цифровой архив','Digital archive','#a3efd0','#226449','#1c332d','#2b5450','terminal','mono'],
 deduction:['Аналитическое расследование','Analytical investigation','#e7c8f2','#744783','#302638','#51435d','grid','sans'],
 living:['Художественная экспертиза','Art investigation','#edc3ce','#914665','#312937','#614555','brush','serif'],
 laboratory:['Лабораторное расследование','Laboratory investigation','#bbdb9c','#4c681d','#283329','#4b5938','grid','mono'],
 forensics:['Криминалистика','Forensics','#bbdfef','#246582','#1b303a','#3a5967','orbit','mono'],
 corrupt:['Противоречивые свидетельства','Conflicting testimony','#f4bd9c','#984830','#342823','#6b4c39','film','sans'],
 choices:['Развилка · расследование','Case choices','#f7cbe1','#8c436a','#302634','#634759','tracks','sans'],
 flagship:['Большое расследование','Major investigation','#f1cd9b','#805823','#30291f','#564530','orbit','serif'],
 dialogue:['Документы и показания','Documents & testimony','#f4cba7','#8d502c','#322a27','#624a3d','film','sans']
};
const byId={
 newyear:'festive',lantern:'noir',hotel:'hotel',atlas:'science',blackarchive:'protocol','postcard-case':'postal','night-fund':'archive','night-clock':'time','night-letter':'postal',tram17:'transit','cinema-signal':'cinema','field-academy':'academy',
 'archive-lunar-map':'archive','panorama-night-relief':'panorama','deduction-borrowed-voice':'deduction','digital-museum-archive':'digital','living-watercolor':'living','team-greenhouse':'laboratory','forensics-glass-mark':'forensics','corrupt-double-shadow':'corrupt','choices-two-notices':'choices','city-silent-bell':'transit','city-empty-platform':'transit','flagship-zero-hour':'flagship',
 'practice-digital-mail':'postal','practice-digital-doccompare':'archive','practice-digital-reconstruct':'digital','practice-digital-logs':'terminal','practice-visual-panorama':'panorama','practice-visual-sync':'time','practice-visual-photo':'cinema','practice-visual-uv':'forensics','practice-visual-microscope':'laboratory','practice-visual-redaction':'protocol','practice-lab-workshop':'science','practice-lab-samples':'laboratory','practice-lab-route':'transit','practice-lab-alibi':'deduction','practice-dialogue-call':'dialogue','practice-dialogue-events':'dialogue','practice-dialogue-budget':'choices','practice-dialogue-secret':'corrupt','practice-deduction-receipts':'archive','practice-deduction-broadcast':'time','practice-deduction-mirror':'panorama','practice-deduction-timetable':'transit'
};
/* Hand-tuned accent variants inside each genre: a railway dossier and a town
   search belong to the same family but never get the exact same palette. */
const accentVariants={
 'archive-lunar-map':['#e6c6ab','#815334'],'practice-digital-doccompare':['#f3d9b7','#78572e'],'practice-deduction-receipts':['#e2cb98','#6c531d'],
 'night-letter':['#f3c7b9','#89483b'],'practice-digital-mail':['#ffd7af','#855028'],
 'city-silent-bell':['#c1e6ae','#37672e'],'city-empty-platform':['#b3ecdb','#246d60'],'practice-lab-route':['#a7dce0','#27646a'],'practice-deduction-timetable':['#d0e7c7','#416339'],
 'practice-digital-logs':['#b2e9ab','#356b32'],'practice-digital-reconstruct':['#ace9e2','#21675f'],
 'practice-visual-panorama':['#bed5f2','#385b87'],'practice-deduction-mirror':['#b7dadd','#3b6669'],'practice-visual-sync':['#e9d8b2','#755b1e'],'practice-deduction-broadcast':['#e4e6a3','#5b641c'],
 'practice-visual-photo':['#f7ceb4','#85512b'],'practice-visual-uv':['#c8cff7','#444c88'],'practice-visual-microscope':['#cbe8b6','#486a2a'],'practice-lab-samples':['#b9d7ac','#416837'],
 'practice-visual-redaction':['#d8c5f8','#685092'],'practice-lab-workshop':['#a9d8f6','#345c83'],'practice-lab-alibi':['#dccff6','#694d8b'],
 'practice-dialogue-call':['#eed2b9','#795033'],'practice-dialogue-events':['#f5c0a3','#8d4a36'],'practice-dialogue-budget':['#edcbe8','#874c7b'],'practice-dialogue-secret':['#f9c9b8','#854b31']
};
const caseKey=root=>{
 if(root.id==='gtnc-root'){const id=new URLSearchParams(location.search).get('case');return (window.GTNewCaseModules||[]).some(x=>x.id===id)?id:null;}
 const id=html.dataset.case||new URLSearchParams(location.hash.slice(1)).get('case');
 return Array.isArray(window.GTCaseData24)&&window.GTCaseData24.some(c=>c.id===id)?id:null;
};
function clear(root){for(const k of ['v29Case','v29Genre','v29Pattern','v29Type'])delete root.dataset[k];for(const k of ['--v29-accent-dark','--v29-accent-light','--v29-tint','--v29-line'])root.style.removeProperty(k)}
function skin(root,id){
 if(!id){if(root.dataset.v29Case)clear(root);return}
 if(root.dataset.v29Case===id)return;
 const genre=byId[id]==='terminal'?'digital':(byId[id]||'noir'),p=themes[genre]||themes.digital;
 root.dataset.v29Case=id;root.dataset.v29Genre=genre;root.dataset.v29Pattern=p[6];root.dataset.v29Type=p[7];
 const [dark,light]=accentVariants[id]||[p[2],p[3]];root.style.setProperty('--v29-accent-dark',dark);root.style.setProperty('--v29-accent-light',light);root.style.setProperty('--v29-tint',p[4]);root.style.setProperty('--v29-line',p[5]);
}
function decorate(root,id){
 if(!id)return;
 const genre=themes[root.dataset.v29Genre]||themes.digital;
 const targets=root.querySelectorAll('.q24-hero,.q24-opening-content,.gtnc-card:has(.gtnc-prologue-art),.gtnc-card:has(.gtnc-kicker.gtnc-kicker):has(.gtnc-title)');
 for(const host of targets){
  if(host.querySelector(':scope > .v29-dossier-mark'))continue;
  const title=host.querySelector(':scope > .q24-title,:scope > h1.gtnc-title,:scope > h1.q24-opening-title');
  const badge=E('p',label(genre,'Досье','Dossier'),'v29-dossier-mark');
  if(title)title.before(badge);else if(host.classList.contains('q24-opening-content'))host.prepend(badge);
 }
}
const read=(key,max)=>{try{const raw=localStorage.getItem(key);return raw&&raw.length<=max?JSON.parse(raw):null}catch{return null}};
function oldReplay(root,id){
 const wrap=root.querySelector('.q24-game[data-phase="completed"]'),result=wrap?.querySelector('.q24-result');
 if(!result)return null;
 try{
  const c=window.GTCaseData24.find(x=>x.id===id),core=window.GTCaseCore24;
  if(!c||!core)return null;
  let run=read('gintoks-quest-official-v24:'+id,1000000);if(!run)return null;
  run=core.validateRun(c,run);if(run.phase!=='completed'||run.results.length!==c.stages.length)return null;
  const rows=run.results.map((r,i)=>{
   const s=c.stages[i];return {title:str(s.title),result:str(s.success),kind:'stage',
    note:r.investigated?tr('Нужные материалы изучены','Relevant material reviewed'):tr('Ответ принят, не все нужные улики изучены','Answer accepted; not all relevant clues reviewed'),
    evidence:r.opened.map(eid=>s.evidence.find(e=>e.id===eid)).filter(Boolean).map(e=>({title:str(e.title),body:str(e.body),kind:tr('Просмотренная улика','Opened evidence')}))};
  });
  rows.push({title:tr('Развязка','Resolution'),result:str(c.ending),kind:'ending',evidence:[]});
  return {host:result,before:result.children[1]||null,rows}
 }catch{return null}
}
function newReplay(root,id){
 // Requiring the actual closed-case report prevents exposing the finale on a landing/prologue.
 const report=root.querySelector(':scope > .gtnc-card > .gtnc-report');
 if(!report)return null;
 const c=(window.GTNewCaseModules||[]).find(x=>x.id===id),r=read('gintoks-quest-new-dossier-v28:'+id,250000);
 if(!c||!r||r.id!==id||r.v!==1||r.phase!=='finished'||r.index!==c.stages.length||!Array.isArray(r.results)||r.results.length!==c.stages.length||!r.results.every(x=>typeof x==='string'&&x.length<1500)||report.children.length!==c.stages.length)return null;
 const findings=Array.isArray(r.findings)?r.findings.filter(f=>f&&Number.isInteger(f.stage)&&f.stage>=0&&f.stage<c.stages.length&&typeof f.title==='string'&&f.title.length<1500&&typeof f.body==='string'&&f.body.length<1500).slice(0,120):[];
 const rows=Array.from(report.children).map((li,i)=>({title:li.querySelector('strong')?.textContent||str(c.stages[i].title),result:li.querySelector('p')?.textContent||r.results[i],kind:'stage',
  evidence:findings.filter(f=>f.stage===i).map(f=>({title:f.title,body:f.body,kind:tr('Обнаруженный материал','Discovered material')}))}));
 const ending=report.parentElement.querySelector(':scope > .gtnc-lead');
 if(!ending)return null;
 rows.push({title:tr('Развязка','Resolution'),result:ending.textContent,kind:'ending',evidence:[]});
 return {host:report.parentElement,before:report,rows}
}
function renderReplay(root,data){
 if(!data||data.host.querySelector(':scope > .v29-reconstruction')||!data.rows.length)return;
 const {host,before,rows}=data,section=E('section',null,'v29-reconstruction');
 section.setAttribute('aria-label',tr('Реконструкция расследования','Investigation reconstruction'));
 let effect='off';try{effect=root.id==='gtnc-root'?(html.dataset.gtncFx||'off'):(localStorage.getItem('gintoks-quest-cinematic-mode-v1')||'cinematic')}catch{}
 section.dataset.v29Mode=['cinematic','light'].includes(effect)?effect:'off';
 const title=E('h2',tr('Реконструкция расследования','Investigation reconstruction'));
 const caption=E('p',tr('Монтаж из пройденных этапов, реально открытых материалов и итогов. Это порядок расследования, а не утверждение о точном времени происшествий.','A sequence of completed stages, actually opened materials and conclusions. This follows the investigation, not necessarily the exact time of events.'),'v29-reconstruct-caption');
 const top=E('div',null,'v29-reconstruct-top'),counter=E('span',null,'v29-reconstruct-counter');counter.setAttribute('aria-live','polite');const progress=E('progress',null,'v29-reconstruct-progress');progress.max=rows.length;progress.setAttribute('aria-label',tr('Кадры реконструкции','Reconstruction frames'));top.append(counter,progress);
 const frame=E('article',null,'v29-reconstruct-frame');frame.tabIndex=-1;
 const nav=E('div',null,'v29-reconstruct-nav');
 const B=(text,fn,cls)=>{const b=E('button',text,cls||'v29-reconstruct-btn');b.type='button';b.addEventListener('click',fn);return b};
 let index=0;
 const prev=B(tr('← Назад','← Previous'),()=>go(-1)),next=B(tr('Дальше →','Next →'),()=>go(1),'v29-reconstruct-btn v29-primary'),restart=B(tr('↻ Сначала','↻ Replay'),()=>go(-index));
 nav.append(prev,next,restart);
 function go(delta){index=Math.max(0,Math.min(rows.length-1,index+delta));draw();frame.focus({preventScroll:true});}
 function draw(){
  const item=rows[index];
  counter.textContent=tr('Кадр ','Frame ')+(index+1)+' / '+rows.length;progress.value=index+1;
  frame.replaceChildren();frame.dataset.v29Scene=item.kind;frame.classList.remove('v29-recon-in');void frame.offsetWidth;frame.classList.add('v29-recon-in');
  const bar=E('div',null,'v29-reconstruct-strip');bar.setAttribute('aria-hidden','true');
  const kind=E('p',item.kind==='ending'?tr('ФИНАЛ · РАЗВЯЗКА','FINALE · RESOLUTION'):tr('ЭТАП ','STAGE ')+(index+1),'v29-reconstruct-kicker');
  frame.append(bar,kind,E('h3',item.title),E('p',item.result||tr('Этап завершён.','Stage completed.'),'v29-reconstruct-body'));
  if(item.note)frame.append(E('p',item.note,'v29-reconstruct-note'));
  if(item.kind==='stage'){
   if(!item.evidence.length){frame.append(E('p',tr('В сохранении нет открытых материалов для этого этапа.','No opened materials for this stage were recorded.'),'v29-reconstruct-note'));}
   else{
    const list=E('div',null,'v29-reconstruct-materials');
    list.append(E('h4',tr('Материалы, которые были открыты','Materials that were opened')));
    for(const ev of item.evidence){
     const details=E('details',null,'v29-reconstruct-evidence');details.append(E('summary',ev.title||ev.kind),E('p',ev.body||tr('Текст материала не сохранён.','Material text was not recorded.')));list.append(details);
    }
    frame.append(list);
   }
  }
  prev.disabled=index===0;next.disabled=index===rows.length-1;restart.disabled=index===0;next.textContent=index===rows.length-2?tr('К развязке →','To the resolution →'):tr('Дальше →','Next →');
 }
 section.append(title,caption,top,frame,nav);draw();host.insertBefore(section,before);
}
const boot=()=>{
 const root=document.getElementById('quest-root')||document.getElementById('gtnc-root');if(!root)return;
 let pending=false;
 const update=()=>{pending=false;const id=caseKey(root);skin(root,id);if(!id)return;decorate(root,id);if(root.querySelector('.v29-reconstruction'))return;renderReplay(root,root.id==='gtnc-root'?newReplay(root,id):oldReplay(root,id));};
 const schedule=()=>{if(!pending){pending=true;queueMicrotask(update)}};
 new MutationObserver(schedule).observe(root,{childList:true,subtree:true});window.addEventListener('hashchange',schedule);document.addEventListener('gtnc:render',schedule);update();
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
