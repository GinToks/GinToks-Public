(()=>{
'use strict';
const validSaved=/^(guides|prompts):[a-z0-9-]+$/;
function aggregate(){
 try{
  const a=JSON.parse(localStorage.getItem('gintoks-material-saved-v1')||'[]');
  if(!Array.isArray(a))return;
  const saved=new Set(a.filter(x=>typeof x==='string'&&validSaved.test(x))).size;
  if(saved<=10000)localStorage.setItem('gintoks-space-usage-v25',JSON.stringify({version:25,saved}));
 }catch{}
}
if(document.querySelector('[data-library-tools]')){
 aggregate();
 document.addEventListener('click',e=>{if(e.target.closest('.ct-save-material'))queueMicrotask(aggregate)});
 window.addEventListener('storage',e=>{if(e.key==='gintoks-material-saved-v1')aggregate()});
}
const input=document.querySelector('#s25-search');
if(!input)return;
const ru=document.documentElement.lang==='ru';
const cards=[...document.querySelectorAll('[data-s25-result]')];
const count=document.querySelector('#s25-count'),empty=document.querySelector('#s25-empty');
const chips=[...document.querySelectorAll('[data-s25-chip]')];
const clean=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е');
const stop=new Set('я хочу как мне мой мои мне бы для чтобы и в из не на по что с это где можно надо найти нужен нужно могу могу ли очень of a an the my i to and for is in on from how need can do want with by help'.split(' '));
const words=s=>clean(s).match(/[\p{L}\p{N}]+/gu)||[];
const groups=[
 'срок сроки дедлайн дедлайны просрочка deadline deadlines due missed forget забываю пропускаю',
 'учеба учиться учебы изучение учить повторять повторение темы экзамен экзамены study studying learn learning exams topic topics review revision',
 'разбросаны хаос порядок папка папки заметки заметок найти потерял organize organizing mess messy folders notes vault',
 'концентрация фокус отвлекаюсь отвлекает прокрастинация focus distractions distracted procrastination',
 'ии ai chatgpt факт факты проверить проверка verify verification hallucinations',
 'посты пост контент блог соцсети публикации публикация план posts post content blog social schedule',
 'встреча встречи протокол решение решения журнал meetings meeting journal decisions record',
 'книги книга чтение статьи books book reading articles library',
 'новичок начать начало установка старт setup beginner new install',
 'автоматизация автоматизировать automation automated plugin плагины плагин'
].map(g=>g.split(' '));
function getTerms(q){
 return words(q).filter(w=>!stop.has(w)).map(w=>new Set([w,...groups.filter(g=>g.includes(w)).flat()]));
}
function matches(c,term){
 const hay=words(c.dataset.s25Text);
 return hay.some(h=>[...term].some(t=>h===t||(t.length>=4&&h.startsWith(t))));
}
function update(){
 const term=getTerms(input.value);
 const rank=cards.map((c,i)=>({c,i,score:term.reduce((s,t)=>s+(matches(c,t)?1:0),0)}));
 const max=Math.max(0,...rank.map(r=>r.score));
 rank.sort((a,b)=>b.score-a.score||a.i-b.i).forEach(({c,score})=>{
 c.hidden=term.length>0&&(max===0||score<max);
 c.parentNode.append(c);
 });
 const n=cards.filter(c=>!c.hidden).length;
 count.textContent=ru?'Найдено: '+n:'Found: '+n;
 empty.hidden=n>0;
 chips.forEach(b=>b.setAttribute('aria-pressed',String(clean(b.dataset.s25Chip)===clean(input.value))));
 const url=new URL(location.href);if(input.value.trim())url.searchParams.set('q',input.value.trim());else url.searchParams.delete('q');
 history.replaceState(null,'',url);
}
input.value=(new URL(location.href).searchParams.get('q')||'').slice(0,200);
input.maxLength=200;input.addEventListener('input',update);
chips.forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.s25Chip;update()}));
document.querySelector('[data-s25-clear]').addEventListener('click',()=>{input.value='';update();input.focus()});
update();
})();
