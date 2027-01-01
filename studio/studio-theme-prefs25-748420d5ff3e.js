(()=>{'use strict';
const key='gintoks-studio-appearance-v1',root=document.documentElement,prefs=['system','light','dark'],mq=matchMedia('(prefers-color-scheme: dark)');let pref='system';
function read(){try{const p=localStorage.getItem(key);return window.GTEcosystemPrefs?(window.GTEcosystemPrefs.effective('studio','theme',p)||'system'):(prefs.includes(p)?p:'system')}catch{return 'system'}}
function apply(){const theme=pref==='system'?(mq.matches?'dark':'light'):pref;root.dataset.studioTheme=theme;root.dataset.studioPreference=pref;const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=theme==='dark'?'#161719':'#f4f0e7';document.querySelectorAll('[data-studio-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.studioChoice===pref)))}
function choose(p){if(!prefs.includes(p))return;pref=p;try{localStorage.setItem(key,p);window.GTEcosystemPrefs?.setOverride('studio','theme',p)}catch{}apply()}
pref=read();apply();document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-studio-choice]').forEach(x=>x.addEventListener('click',()=>choose(x.dataset.studioChoice)));apply()});
mq.addEventListener?.('change',()=>{if(pref==='system')apply()});window.addEventListener('storage',e=>{if(e.key===key||e.key===window.GTEcosystemPrefs?.key||e.key===null){pref=read();apply()}});
window.addEventListener('gintoks:preferences',()=>{pref=read();apply()});
})();
