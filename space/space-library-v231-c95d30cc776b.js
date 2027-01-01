(()=>{
'use strict';
const root=document.querySelector('[data-library-tools]');if(!root)return;
const input=root.querySelector('input[type="search"]'),tabs=[...root.querySelectorAll('[data-library-filter]')],count=root.querySelector('[data-library-count]'),reset=root.querySelector('[data-library-reset]'),empty=root.querySelector('[data-library-empty]'),overview=document.querySelector('[data-space-overview]'),archive=document.querySelector('[data-space-archive]');
const cards=[...document.querySelectorAll('[data-library-kind]')],groups=[...document.querySelectorAll('[data-library-section]')],pillars=[...document.querySelectorAll('[data-pillar-group]')];
const ru=document.documentElement.lang==='ru',key='gintoks-material-saved-v1',valid=x=>['overview','all','templates','ai','knowledge','products','guides','prompts','notes','tools','new','saved','archive','ai-packs','ai-guides','learning'].includes(x),norm=s=>String(s||'').toLocaleLowerCase().replace(/ё/g,'е').normalize('NFKC').trim();
let saved=new Set(),current='overview',storage=true;
try{const p=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(p))saved=new Set(p.filter(v=>typeof v==='string'&&/^(guides|prompts):[a-z0-9-]+$/.test(v)).slice(0,300))}catch{storage=false}
function keyFor(card){
 for(const a of card.querySelectorAll('a[href]')){const m=new URL(a.href,location.href).pathname.match(/\/(guides|prompts)\/([a-z0-9-]+)\/$/);if(m)return m[1]+':'+m[2]}return ''
}
function saveButton(card){
 const id=keyFor(card);if(!id)return;
 const b=document.createElement('button');b.type='button';b.className='ct-save-material';
 const refresh=()=>{const yes=saved.has(id);b.setAttribute('aria-pressed',String(yes));b.textContent=yes?(ru?'✓ Сохранено':'✓ Saved'):(ru?'＋ Сохранить':'＋ Save')};
 refresh();b.addEventListener('click',()=>{if(saved.has(id))saved.delete(id);else saved.add(id);if(storage)try{localStorage.setItem(key,JSON.stringify([...saved].slice(0,300)))}catch{storage=false}refresh();update()});card.append(b)
}
cards.forEach(saveButton);
const primary=k=>['templates','ai','knowledge'].includes(k);
function parentTab(k){return ['products','notes'].includes(k)?'templates':['prompts','tools','ai-packs','ai-guides'].includes(k)?'ai':['guides','learning'].includes(k)?'knowledge':k}
function kindFromUrl(){
 const u=new URL(location.href),hash=u.hash.slice(1),query=u.searchParams.get('kind');
 if(valid(query))return query;
 return valid(hash)?hash:'overview'
}
function urlSync(hash){
 const u=new URL(location.href);
 if(current==='overview')u.searchParams.delete('kind');else u.searchParams.set('kind',current);
 if(input.value.trim())u.searchParams.set('q',input.value.trim());else u.searchParams.delete('q');
 if(hash!==undefined)u.hash=hash?('#'+hash):'';
 history.replaceState(null,'',u)
}
function update(sync=true){
 const parts=norm(input.value).split(/\s+/).filter(Boolean),active=current==='overview'&&parts.length?'all':current,showOverview=active==='overview';
 overview.hidden=!showOverview;
 let num=0,archived=0;
 for(const card of cards){
  const k=card.dataset.libraryKind,p=card.dataset.spacePillar,arch=p==='archive';
  let match=false;
  if(active==='all')match=!arch||parts.length>0;
  else if(active==='new')match=!arch&&card.dataset.libraryNew==='true';
  else if(active==='saved')match=saved.has(keyFor(card));
  else if(active==='archive')match=arch;
  else if(['templates','ai','knowledge'].includes(active))match=p===active;
  else if(['ai-packs','ai-guides','learning'].includes(active))match=card.closest('#'+active)!==null;
  else match=k===active&&active!=='overview';
  const textOK=parts.every(word=>norm(card.dataset.librarySearch).includes(word));
  if(arch){
   card.hidden=!(showOverview||active==='all'&&!parts.length||match&&textOK);
   if(match&&textOK)archived++;
  }else{
   card.hidden=showOverview||!match||!textOK;
   if(!card.hidden)num++
  }
 }
 for(const group of groups)group.hidden=![...group.querySelectorAll('[data-library-kind]')].some(card=>!card.hidden);
 for(const p of pillars)p.hidden=showOverview||![...p.querySelectorAll('[data-library-kind]')].some(card=>!card.hidden);
 archive.hidden=!(showOverview||active==='all'&&!parts.length||archived>0||active==='archive');
 if(archived>0&&!showOverview)archive.open=true;
 if(showOverview)archive.open=false;
 const selected=parentTab(active);tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.libraryFilter===selected)));
 for(const a of document.querySelectorAll('a[data-space-tab]')){if(a.dataset.spaceTab===selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 count.textContent=showOverview?(ru?'3 направления':'3 directions'):(num+archived)+' / '+cards.filter(c=>c.dataset.spacePillar!=='archive').length;
 empty.hidden=showOverview||num+archived!==0;reset.hidden=current==='overview'&&!input.value;
 if(sync)urlSync()
}
function toTop(){window.scrollTo({top:0,left:0,behavior:'instant'})}
function selectPrimary(k){current=k;input.value='';urlSync('');update(false);toTop()}
function scrollToKey(k){
 const dest=document.getElementById(k)||document.getElementById(parentTab(k))||document.getElementById('directions');
 if(dest&&!dest.hidden){requestAnimationFrame(()=>dest.scrollIntoView({block:'start',behavior:'instant'}))}
}
input.addEventListener('input',()=>{if(current==='overview'&&!input.value.trim())urlSync('');update()});
tabs.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.libraryFilter;if(primary(k)){selectPrimary(k);return}current=k;input.value='';urlSync(['overview','all','saved','new'].includes(current)?'':current);update(false)}));
reset.addEventListener('click',()=>{current='overview';input.value='';urlSync('');update(false);input.focus()});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a)return;
 const u=new URL(a.href,location.href),k=u.hash.slice(1),query=u.searchParams.get('kind');if(u.origin!==location.origin||u.pathname!==location.pathname||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target&&a.target!=='_self')return;
 if(primary(query)&&(!k||k===query)||!query&&primary(k)){e.preventDefault();selectPrimary(primary(query)?query:k);return}
 if(k==='directions'){e.preventDefault();current='overview';input.value='';urlSync(k);update(false);scrollToKey(k);return}
 if(!valid(k))return;
 e.preventDefault();current=valid(u.searchParams.get('kind'))?u.searchParams.get('kind'):k;input.value='';urlSync(k);update(false);scrollToKey(k)
});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(primary(k)){selectPrimary(k);return}if(valid(k)){current=k;input.value='';update();scrollToKey(k)}else if(k==='directions'){current='overview';input.value='';update();scrollToKey(k)}});
addEventListener('popstate',()=>{current=kindFromUrl();input.value=new URL(location.href).searchParams.get('q')||'';update(false)});
current=kindFromUrl();input.value=(new URL(location.href).searchParams.get('q')||'').slice(0,200);root.hidden=false;update(false);
if(location.hash){const k=location.hash.slice(1);if(primary(k)&&primary(current)){urlSync('');toTop();requestAnimationFrame(toTop);window.addEventListener('load',toTop,{once:true})}else if(valid(k))scrollToKey(k)}
})();
