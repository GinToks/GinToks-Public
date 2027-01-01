/* Authoritative runtime/route state, never infer play from a hidden legacy subtree. */
(()=>{'use strict';const html=document.documentElement;
 const direct=/^\/quest\/(?:ru|en)\/(?:new-year|field-academy|short-cases|case-stories\/(?:tram17|cinema-signal)|classic\/(?:new-year|tram17|cinema-signal))\/?$/;
 const visible=s=>{const el=document.querySelector(s);return !!el&&!el.closest('[hidden]')};
 function runtime(){
  const modern=document.querySelector('#gtgames[data-gg-playing="1"]');
  const classic=document.querySelector('#legacy-games[open] #session:not([hidden])');
  const legacyPhase=classic?.dataset.legacyPhase;
  const campaign=document.querySelector('#campaign-app')?.dataset.cpPhase;
  const linear=visible('#quest-player')?document.querySelector('#q-player-mount')?.dataset.storyPhase:null;
  const branch=visible('#qb-player')?document.querySelector('#qb-play-body')?.dataset.storyPhase:null;
  const official=!!document.querySelector('#quest-root .q24-opening,#quest-root .q24-game');
  const author=visible('#is-player-host')&&!!document.querySelector('#is-player-host .is-player');
  const legacyPlaying=legacyPhase==='playing'||legacyPhase==='finished';
  const play=official||!!modern||legacyPlaying||campaign==='playing'||['playing','finished'].includes(linear)||['playing','finished'].includes(branch)||author;
  const chosen=play||!!classic||direct.test(location.pathname.replace(/index\.html$/,''))||!!document.querySelector('#quest-root .q24-briefing')||campaign==='briefing'||!!linear||!!branch||visible('#detective-play');
  return{play,chosen,layer:modern?'modern':legacyPlaying?'legacy':'none'};
 }
 let pending=false;
 const update=()=>{pending=false;const {play,chosen,layer}=runtime();const i=chosen?'1':'0',p=play?'1':'0';if(html.dataset.questImmersive!==i)html.dataset.questImmersive=i;if(html.dataset.questPlaying!==p)html.dataset.questPlaying=p;if(html.dataset.questGameLayer!==layer)html.dataset.questGameLayer=layer;};
 const schedule=()=>{if(!pending){pending=true;queueMicrotask(update)}};
 update();
 if(document.body){const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','data-gg-playing','data-cp-phase','data-story-phase','data-legacy-phase']})}
 window.addEventListener('hashchange',schedule);window.addEventListener('popstate',schedule);window.addEventListener('pageshow',schedule);
})();
