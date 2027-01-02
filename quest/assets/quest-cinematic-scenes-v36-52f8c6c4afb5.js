(()=>{'use strict';
/* Additive local scene motion. Uses only public visible scene types and already saved discoveries.
   Never gates gameplay, creates a fake loading screen or changes a save. */
const root=document.querySelector('#quest-root,#gtnc-root');if(!root)return;
const modern=root.id==='gtnc-root',html=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scheduled=false,lastScene='',lastEvidence='',lastMode='',contextId='',lastShot='',observer=null;
const clean=x=>String(x||'').replace(/\s+/gu,' ').trim();
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
function id(){return modern?new URLSearchParams(location.search).get('case')||'':root.querySelector('[data-case-id]')?.dataset.caseId||html.dataset.case||new URLSearchParams(location.hash.slice(1)).get('case')||''}
function mode(){if(reduced.matches)return'off';if(modern)return ['cinematic','light'].includes(html.dataset.gtncFx)?html.dataset.gtncFx:'off';try{const v=window.GTCinematic?.mode?.()||localStorage.getItem('gintoks-quest-cinematic-mode-v1')||'cinematic';return ['cinematic','light'].includes(v)?v:'off'}catch{return'off'}}
function genre(x){if(x==='newyear')return'winter';if(/^(?:mystic-|hidden-ward-|mirror-hotel-|dream-thief-|lost-time-|theatre-|season-|under-city-|nonexistent-home-|zero-floor-|spell-|prophetic-machine-|radio-dead-city-)/.test(x))return'mystic';if(/^(?:crime-|closed-case-|auction-|blackarchive)|blackarchive/.test(x))return'noir';if(/^(?:ghost-operator-|last-server-|midnight-error-|zero-packet-|digital-|false-alarm-)|atlas/.test(x))return'digital';if(/^(?:founding-|archive-|postcard-|night-|city-amber-|foreign-edition-|double-profile-)|letter|archive/.test(x))return'archive';if(/^(?:glass-|field-academy|forensics-|practice-lab|flagship-)/.test(x))return'lab';if(/cinema|panorama|camera|photo|signal/.test(x))return'projection';if(/hotel|tram|city-|platform|pier|route|harbor/.test(x))return'city';const g=root.dataset.v29Genre||root.dataset.hqTheme;return ['noir','archive','digital','projection','lab','city','mystic','winter'].includes(g)?g:'noir'}
function arc(x){for(const k of ['mirror-hotel','dream-thief','lost-time','theatre','season','under-city','nonexistent-home','zero-floor','spell','prophetic-machine','radio-dead-city','ghost-operator','last-server','midnight-error','zero-packet','false-alarm','founding','closed-case','crime','auction','city-amber','foreign-edition','double-profile','mystic','hidden-ward'])if(x===k||x.startsWith(k+'-'))return k;return 'individual'}
function visibleScene(caseId){
 if(modern){const h=root.querySelector('.gtnc-game-header');if(!h)return null;const p=root.querySelector('.gtnc-prologue-controls'),puzzle=root.querySelector('.gtnc-puzzle'),run=read('gintoks-quest-new-dossier-v28:'+caseId);
 if(p){const title=p.closest('.gtnc-card')?.querySelector('h1,h2')||root.querySelector('.gtnc-title');return{kind:'prologue',key:'prologue:'+String(run?.introIndex??html.dataset.gtncPrologueStep??0),frame:p.closest('.gtnc-card'),title}}
 if(puzzle){const title=root.querySelector('.gtnc-title'),frame=title?.closest('.gtnc-card')||title?.parentElement;let kind='stage';if(root.querySelector('.gtnc-history-back')||/архив \/ повторный осмотр|archive \/ revisit/i.test(h.textContent))kind='review';return{kind,key:kind+':'+String(run?.index??0)+':'+clean(title?.textContent),frame,title}}
 const title=root.querySelector('.gtnc-title'),frame=title?.closest('.gtnc-card')||title?.parentElement;
 if(run?.phase==='finished')return{kind:'finish',key:'finish',frame,title};if(run?.phase==='passed')return{kind:'passed',key:'passed:'+run.index,frame,title};return null}
 const opening=root.querySelector('.q24-opening'),game=root.querySelector('.q24-game');if(opening)return{kind:'prologue',key:'prologue:'+opening.dataset.gtPrologueStep,frame:opening.querySelector('.q24-opening-content'),title:opening.querySelector('.q24-opening-title')};if(!game)return null;const r=read('gintoks-quest-official-v24:'+caseId),kind=r?.phase==='completed'?'finish':r?.phase==='passed'?'passed':'stage',title=game.querySelector('.q24-stage-head h1,.q24-stage-head h2,.q24-title,h1,h2'),frame=title?.closest('.q24-stage-head,.q24-section,.q24-panel')||title?.parentElement;return{kind,key:kind+':'+String(r?.index??0),frame,title}
}
function clear(){for(const e of root.querySelectorAll('.gtx-scene-sweep,.gtx-art-lens'))e.remove();for(const e of root.querySelectorAll('.gtx-title-reveal,.gtx-evidence-mark'))e.classList.remove('gtx-title-reveal','gtx-evidence-mark')}
function sceneEffect(scene){
 if(scene.title){scene.title.classList.add('gtx-title-reveal');scene.title.dataset.gtxBeat=scene.kind;const t=scene.title;setTimeout(()=>{if(t.isConnected)t.classList.remove('gtx-title-reveal')},900)}
 const frame=scene.frame;if(!frame)return;
 const layer=document.createElement('span');layer.className='gtx-scene-sweep';layer.dataset.gtxBeat=scene.kind;layer.setAttribute('aria-hidden','true');layer.inert=true;layer.append(...Array.from({length:5},()=>document.createElement('i')));
 frame.classList.add('gtx-scene-frame');frame.append(layer);setTimeout(()=>layer.remove(),950);
}
function shotEffect(sceneKey,scene,m){if(m==='off'||lastShot===sceneKey||!['prologue','stage'].includes(scene.kind))return;const visual=root.querySelector(scene.kind==='prologue'?'.hq-intro-shot .hq-shot-visual':'.hq-stage-shot .hq-shot-visual');if(!visual||!visual.getClientRects().length)return;lastShot=sceneKey;const lens=document.createElement('span');lens.className='gtx-art-lens';lens.dataset.gtxBeat=scene.kind;lens.setAttribute('aria-hidden','true');lens.inert=true;visual.append(lens);setTimeout(()=>lens.remove(),1050)}
function evidence(caseId,scene){
 if(!modern){const doc=root.querySelector('.q24-document[data-document-id]');if(!doc||doc.querySelector('.q24-doc-cover')||!doc.querySelector('.q24-document-body h3'))return;
 const key=caseId+':'+scene.key+':'+doc.dataset.documentId;if(lastEvidence===key)return;lastEvidence=key;return doc}
 const run=read('gintoks-quest-new-dossier-v28:'+caseId);const f=run?.findings?.at(-1);if(!f||f.stage!==run.index)return;const key=caseId+':'+scene.key+':'+f.id;if(lastEvidence===key)return;lastEvidence=key;const title=clean(f.title),body=clean(f.body);if(!title||!body)return;
 const puzzle=root.querySelector('.gtnc-puzzle');if(!puzzle)return;let candidates=[...puzzle.querySelectorAll('article,section,[role=region],.dcr-source,.zp-card,.gtq-evidence-card')].filter(e=>e.getBoundingClientRect().width>0&&clean(e.textContent).includes(title)&&clean(e.textContent).includes(body));
 candidates.sort((a,b)=>a.textContent.length-b.textContent.length);return candidates[0]||null
}
function pulse(e){if(!e)return;e.classList.add('gtx-evidence-mark');setTimeout(()=>{if(e.isConnected)e.classList.remove('gtx-evidence-mark')},760)}
function update(){
 scheduled=false;const caseId=id(),scene=caseId?visibleScene(caseId):null,m=scene?mode():'off';
 if(contextId!==caseId){contextId=caseId;lastScene='';lastEvidence='';lastShot='';clear()}
 if(!scene){lastScene='';lastEvidence='';lastShot='';if(root.dataset.gtxCinema!=='off'){root.dataset.gtxCinema='off';clear()}delete root.dataset.gtxGenre;return}
 const sceneKey=caseId+':'+scene.key,g=genre(caseId);if(root.dataset.gtxCinema!==m)root.dataset.gtxCinema=m;if(root.dataset.gtxGenre!==g)root.dataset.gtxGenre=g;const a=arc(caseId);if(root.dataset.gtxArc!==a)root.dataset.gtxArc=a;
 const sceneChanged=sceneKey!==lastScene,modeChanged=m!==lastMode;lastMode=m;
 if(sceneChanged){lastScene=sceneKey;lastEvidence='';if(m!=='off')sceneEffect(scene)}
 if(modeChanged&&m==='off')clear();shotEffect(sceneKey,scene,m);
 if(scene.kind==='stage'&&!sceneChanged){const el=evidence(caseId,scene);if(m!=='off')pulse(el)}
 else if(sceneChanged&&modern){const run=read('gintoks-quest-new-dossier-v28:'+caseId),f=run?.findings?.at(-1);if(f&&f.stage===run.index)lastEvidence=caseId+':'+scene.key+':'+f.id}
}
const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}};
observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true});new MutationObserver(schedule).observe(html,{attributes:true,attributeFilter:['data-gtnc-fx','data-quest-immersive','data-quest-playing','data-case','data-quest-theme']});document.addEventListener('gtnc:render',schedule);window.addEventListener('hashchange',schedule);document.addEventListener('change',schedule);reduced.addEventListener?.('change',schedule);schedule();
})();
