(() => {
 const root=document.querySelector('[data-library-tools]');
 if(root){
  root.hidden=false;
  const input=root.querySelector('input[type="search"]'),tabs=[...root.querySelectorAll('[data-library-filter]')],count=root.querySelector('[data-library-count]'),reset=root.querySelector('[data-library-reset]'),empty=root.querySelector('[data-library-empty]');
  const cards=[...document.querySelectorAll('[data-library-kind]')],groups=[...document.querySelectorAll('[data-library-section]')];let current='all';
  const ru=document.documentElement.lang==='ru', key='gintoks-material-saved-v1';let saved=new Set();
  try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))saved=new Set(parsed.filter(v=>typeof v==='string'&&/^(guides|prompts):[a-z0-9-]+$/.test(v)).slice(0,300))}catch{}
  const keyFor=card=>{const a=card.querySelector('a[href]');const m=a&&new URL(a.href,location.href).pathname.match(/\/(guides|prompts)\/([a-z0-9-]+)\/$/);return m?m[1]+':'+m[2]:''};
  const saveButton=card=>{const id=keyFor(card);if(!id)return;const b=document.createElement('button');b.type='button';b.className='ct-save-material';const refresh=()=>{const yes=saved.has(id);b.setAttribute('aria-pressed',String(yes));b.textContent=yes?(ru?'✓ Сохранено':'✓ Saved'):(ru?'＋ Сохранить':'＋ Save')};refresh();b.addEventListener('click',()=>{if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}refresh();update()});card.append(b)};cards.forEach(saveButton);

  const norm=s=>s.toLocaleLowerCase().replace(/ё/g,'е').normalize('NFKC').trim();
  const url=new URL(location.href),valid=kind=>['all','products','guides','prompts','notes','tools','new','saved'].includes(kind);
  if(valid(url.searchParams.get('kind')))current=url.searchParams.get('kind');
  
  function update(sync=true){
   const parts=norm(input.value).split(/\s+/).filter(Boolean);let n=0;
   cards.forEach(card=>{const show=(current==='all'||card.dataset.libraryKind===current||(current==='new'&&card.dataset.libraryNew==='true')||(current==='saved'&&saved.has(keyFor(card))))&&parts.every(word=>norm(card.dataset.librarySearch).includes(word));card.hidden=!show;if(show)n++});
   groups.forEach(group=>group.hidden=![...group.querySelectorAll('[data-library-kind]')].some(card=>!card.hidden));
   tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.libraryFilter===current)));
   count.textContent=n+' / '+cards.length;empty.hidden=n!==0;reset.hidden=current==='all'&&!input.value;
   if(sync){const u=new URL(location.href);u.searchParams.delete('q');if(current!=='all')u.searchParams.set('kind',current);else u.searchParams.delete('kind');history.replaceState(null,'',u)}
  }
  input.addEventListener('input',()=>update());tabs.forEach(b=>b.addEventListener('click',()=>{current=b.dataset.libraryFilter;const u=new URL(location.href);if(valid(u.hash.slice(1)))u.hash='';history.replaceState(null,'',u);update()}));
  reset.addEventListener('click',()=>{current='all';input.value='';const u=new URL(location.href);if(valid(u.hash.slice(1)))u.hash='';history.replaceState(null,'',u);update();input.focus()});
  document.querySelectorAll('a[href="#products"],a[href="#guides"],a[href="#prompts"],a[href$="/#products"],a[href$="/#guides"],a[href$="/#prompts"]').forEach(a=>a.addEventListener('click',()=>{const target=new URL(a.href,location.href);if(target.pathname===location.pathname){current=target.hash.slice(1);input.value='';update()}}));
  const hash=location.hash.slice(1);if(!valid(url.searchParams.get('kind'))&&valid(hash)&&hash!=='all'){current=hash;input.value='';update(false)}else update(false);
  addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(valid(k)){current=k;input.value='';update()}});
 }
 const progress=document.querySelector('[data-reading-progress]'),article=document.querySelector('.ct-prose');
 if(progress&&article){
  progress.hidden=false;let scheduled=false;
  const refresh=()=>{scheduled=false;const r=article.getBoundingClientRect();const distance=Math.max(1,r.height-innerHeight*.55);const amount=Math.max(0,Math.min(1,(innerHeight*.35-r.top)/distance));progress.firstElementChild.style.transform='scaleX('+amount+')'};
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
 }
 const share=document.querySelector('[data-content-share]');
 if(share){share.hidden=false;const status=share.querySelector('[data-share-status]'),button=share.querySelector('button');const canonical=document.querySelector('link[rel=canonical]')?.href;
 button.addEventListener('click',async()=>{const path=canonical?new URL(canonical).pathname:location.pathname;const link=new URL(path,location.origin).href;
  try{await navigator.clipboard.writeText(link);status.textContent=button.dataset.copied}catch{const field=share.querySelector('input');field.hidden=false;field.value=link;field.focus();field.select();status.textContent=button.dataset.manual}
 })}
})();
