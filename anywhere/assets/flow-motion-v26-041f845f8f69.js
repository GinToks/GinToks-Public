(()=>{'use strict';
// UI-only Motion mini integration: no finance state, storage or network access.
const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let lastView, navMotion, statusMotion;
const stop=motion=>{try{motion?.cancel()}catch{}};
preference?.addEventListener?.('change',()=>{if(preference.matches){stop(navMotion);stop(statusMotion)}});
function play(element,keyframes,duration){
 if(!element||preference?.matches||typeof element.animate!=='function'||typeof window.GTMotion?.animate!=='function')return;
 try{return window.GTMotion.animate(element,keyframes,{duration,ease:[.2,.8,.2,1]})}catch{}
}
window.GTFlowMotion=Object.freeze({
 navigate(view){
  if(view===lastView)return;
  const initial=lastView===undefined;
  lastView=view;stop(navMotion);
  if(!initial)navMotion=play(document.querySelector('.tool-nav a[aria-current="true"] svg'),{transform:['translateY(3px) scale(.93)','translateY(0px) scale(1)']},.18);
 },
 confirm(element){
  stop(statusMotion);
  statusMotion=play(element,{transform:['translateY(2px)','translateY(0px)']},.14);
 }
});
})();
