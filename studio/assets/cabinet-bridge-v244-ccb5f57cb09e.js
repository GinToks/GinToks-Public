/* Open an existing project through Studio's normal UI. Never modify storage outside the editor. */
(()=>{'use strict';const ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
function open(){const m=location.hash.match(/^#cabinet-project=([a-zA-Z0-9-]{8,80})$/);if(!m)return;
 const id=m[1];history.replaceState(null,'',location.pathname+location.search);
 const say=s=>{const el=document.querySelector('#live');if(el)el.textContent=s};
 try{const raw=localStorage.getItem('gintoks-studio-workbench-v1');if(!raw||raw.length>2500000)throw Error();const v=JSON.parse(raw);if(![1,2,3].includes(v?.version)||!Array.isArray(v.projects)||!v.projects.some(p=>p?.id===id))throw Error();
 const nav=document.querySelector('[data-view="projects"]');if(!nav)throw Error();nav.click();const b=[...document.querySelectorAll('[data-project-open]')].find(x=>x.dataset.projectOpen===id);if(!b)throw Error();b.click()
 }catch{say(tr('Этот проект не найден в локальном Studio. Сохранения не изменены.','This project was not found in local Studio. Saves are unchanged.'))}}
 document.addEventListener('DOMContentLoaded',open);window.addEventListener('hashchange',open)
})();
