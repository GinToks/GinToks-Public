(()=>{'use strict';
const ru=document.documentElement.lang==='ru',t=(r,e)=>ru?r:e,key='gintoks-space-saved-cards-v22',list=document.querySelector('[data-space-saved]'),cards=[...document.querySelectorAll('[data-save-product]')];if(!list)return;
const allowed=['daily','action-vault','focus-blocks','prompt'],names={daily:'Daily Vault Lite','action-vault':'Action Vault','focus-blocks':'Focus Blocks',prompt:'Prompt Lab'};
let state=[];try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))state=[...new Set(a.filter(x=>allowed.includes(x)))]}catch{}
const update=()=>{list.replaceChildren();if(!state.length){const p=document.createElement('p');p.textContent=t('Пока ничего не сохранено.','Nothing saved yet.');list.append(p)}state.forEach(id=>{const a=document.createElement('a');a.className='sv-link';a.href='/space/'+(ru?'ru':'en')+'/products/'+id+'/';a.textContent=names[id];list.append(a)});cards.forEach(b=>{const active=state.includes(b.dataset.saveProduct);b.setAttribute('aria-pressed',String(active));b.textContent=active?t('Убрать из списка','Remove from list'):t('Сохранить на потом','Save for later')})};
cards.forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.saveProduct;if(!allowed.includes(id))return;state=state.includes(id)?state.filter(x=>x!==id):[...state,id];try{localStorage.setItem(key,JSON.stringify(state))}catch{}update()}));
document.querySelector('#sx-clear-saved').addEventListener('click',()=>{state=[];try{localStorage.removeItem(key)}catch{}update()});update();
})();
