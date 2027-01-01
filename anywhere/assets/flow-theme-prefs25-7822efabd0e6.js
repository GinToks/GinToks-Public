(()=>{'use strict';
const key='gintoks-flow-appearance-v1',root=document.documentElement,media=window.matchMedia('(prefers-color-scheme: dark)'),allowed=['system','light','dark'];
const read=()=>{try{const v=localStorage.getItem(key);return window.GTEcosystemPrefs?(window.GTEcosystemPrefs.effective('flow','theme',v)||'system'):(allowed.includes(v)?v:'system')}catch{return 'system'}};
let pref=read(),actual='';
const lang=()=>root.lang==='en'?'en':'ru',labels={ru:{system:'Системная',light:'Светлая',dark:'Тёмная',appearance:'Оформление'},en:{system:'System',light:'Light',dark:'Dark',appearance:'Appearance'}};
function sync(){const l=labels[lang()];document.querySelectorAll('[data-flow-choice]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.flowChoice===pref));const s=b.querySelector('span');if(s)s.textContent=l[b.dataset.flowChoice]});const select=document.querySelector('[data-flow-select]');if(select){select.value=pref;select.setAttribute('aria-label',l.appearance);Array.from(select.options).forEach(o=>{if(allowed.includes(o.value))o.textContent=l[o.value]})}}
function apply(){const next=pref==='system'?(media.matches?'dark':'light'):pref,changed=next!==actual;actual=next;root.dataset.flowTheme=next;root.dataset.flowPreference=pref;const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=next==='dark'?'#161719':'#f3efe6';sync();if(changed)window.dispatchEvent(new CustomEvent('flow:theme',{detail:{theme:next,preference:pref}}))}
function choose(v){if(!allowed.includes(v))return;pref=v;try{localStorage.setItem(key,v);window.GTEcosystemPrefs?.setOverride('flow','theme',v)}catch{}apply()}
if(media.addEventListener)media.addEventListener('change',()=>{if(pref==='system')apply()});else media.addListener(()=>{if(pref==='system')apply()});
window.addEventListener('storage',e=>{if(e.key===key||e.key===window.GTEcosystemPrefs?.key||e.key===null){pref=read();apply()}});
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-flow-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.flowChoice)));document.querySelector('[data-flow-select]')?.addEventListener('change',e=>choose(e.target.value));sync();new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']});const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=actual==='dark'?'#161719':'#f3efe6'});
window.addEventListener('gintoks:preferences',()=>{pref=read();apply()});
apply();
})();