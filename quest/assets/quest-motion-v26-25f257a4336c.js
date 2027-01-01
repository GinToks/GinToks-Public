/* Quest v26: optional movement on actual navigation; no state writes. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  function stopMotion(){ for(const a of animations) try{ a.stop?.(); a.cancel?.(); }catch{} animations.clear(); }
  reduced.addEventListener?.('change', () => { if(reduced.matches) stopMotion(); });
  document.addEventListener('visibilitychange', () => {if(document.hidden) stopMotion();});
  function reveal(target){
    if(!target||reduced.matches||document.hidden||!window.GTMotion?.animate) return;
    try{
      const a=window.GTMotion.animate(target,{opacity:[.88,1],transform:['translateY(5px)','translateY(0px)']},{duration:.18,ease:[.2,.7,.2,1]});
      animations.add(a);
      Promise.resolve(a.finished || a).then(()=>animations.delete(a),()=>animations.delete(a));
    }catch{/* Navigation is unchanged if animation is unavailable. */}
  }
  function observe(root, read){
    if(!root) return;
    let previous=read()?.key;
    let queued=false;
    const observer=new MutationObserver(()=>{
      if(queued)return;
      queued=true;
      queueMicrotask(()=>{
        queued=false;
        const next=read();
        if(!next){previous=undefined;return;}
        if(previous!==undefined && previous!==next.key) reveal(next.target);
        previous=next.key;
      });
    });
    observer.observe(root,{childList:true,subtree:root.id==='is-scene-list'});
    window.addEventListener('pagehide',()=>{observer.disconnect();stopMotion();},{once:true});
  }
  const game=document.getElementById('quest-root');
  observe(game,()=>{
    const active=game.querySelector('.q24-game');
    if(!active)return {key:'landing'};
    const phase=active.dataset.phase;
    const label=active.querySelector('.q24-stage-head h1')?.textContent || '';
    return {key:[active.dataset.caseId,phase,label].join('|'),
      target:active.querySelector(phase==='passed'?'.q24-next':phase==='completed'?'.q24-hero':'.q24-story')};
  });
  const sceneList=document.getElementById('is-scene-list');
  observe(sceneList,()=>{
    const current=sceneList.querySelector('[aria-current=true][data-scene-id]');
    return current?{key:current.dataset.sceneId,target:document.querySelector('#is-scene-editor > .is-panel')}:null;
  });
})();
