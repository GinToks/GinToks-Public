/* Global download controls are useful in libraries, not while playing. */
(()=>{'use strict';const html=document.documentElement;
 const direct=/^\/quest\/(?:ru|en)\/(?:new-year|field-academy|short-cases|case-stories\/(?:tram17|cinema-signal)|classic\/(?:new-year|tram17|cinema-signal))\/?$/;
 const selected=()=>direct.test(location.pathname.replace(/index\.html$/,''))||
 !!document.querySelector('#quest-root .q24-briefing,#quest-root .q24-opening,#quest-root .q24-game,#campaign-app .cp-top button,#quest-player:not([hidden]),#qb-player:not([hidden]),#detective-play:not([hidden]),#session:not([hidden]),#is-player-host:not([hidden])');
 const playing=()=>!!document.querySelector('#quest-root .q24-opening,#quest-root .q24-game,#campaign-app .cp-top button,#quest-player:not([hidden]),#qb-player:not([hidden]),#session:not([hidden]),#is-player-host:not([hidden])');
 let pending=false;
 const update=()=>{pending=false;const next=selected()?'1':'0';if(html.dataset.questImmersive!==next)html.dataset.questImmersive=next;const active=playing()?'1':'0';if(html.dataset.questPlaying!==active)html.dataset.questPlaying=active;};
 const schedule=()=>{if(!pending){pending=true;queueMicrotask(update)}};
 update();
 if(document.body){const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
 window.addEventListener('hashchange',schedule);window.addEventListener('popstate',schedule);window.addEventListener('pageshow',schedule);
})();
