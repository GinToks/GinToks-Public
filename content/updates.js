(()=>{'use strict';
const key='gintoks-releases-v1',ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
const cards=[...document.querySelectorAll('[data-up-card]')],filterBar=document.querySelector('.up-toolbar'),summary=document.querySelector('[data-up-summary]'),storage=document.querySelector('[data-up-storage]'),empty=document.querySelector('[data-up-empty]');
let marks={},filter='all',available=true;
function read(){
 try{const raw=localStorage.getItem(key);if(!raw)return {};const parsed=JSON.parse(raw);if(!parsed||parsed.version!==1||!parsed.marks||typeof parsed.marks!=='object'||Array.isArray(parsed.marks))throw Error();
 const safe={};for(const card of cards){const id=card.dataset.id,v=parsed.marks[id];if(typeof v==='string'&&/^[a-z0-9-]{1,60}$/.test(v))safe[id]=v;}return safe;}
 catch{available=false;return {};}
}
marks=read();
function render(){
 let shown=0,current=0,older=0;
 for(const card of cards){
 const {id,revision,kind}=card.dataset,mark=marks[id],same=mark===revision,status=card.querySelector('[data-up-state]'),button=card.querySelector('[data-mark]');
 card.dataset.state=same?'current':mark?'older':'unmarked';
 if(same)current++;else if(mark)older++;
 status.textContent=same?tr('Отмечена текущая редакция','Current edition marked'):mark?tr('Отмечен более ранний выпуск','An older edition is marked'):tr('Версия не отмечена','Edition not marked');
 button.hidden=!available;button.setAttribute('aria-pressed',String(same));button.textContent=same?tr('Снять отметку','Remove marker'):mark?tr('Отметить новый выпуск','Mark new edition'):tr('Отметить установленной','Mark as installed');
 card.hidden=!(filter==='all'||filter===kind||(filter==='installed'&&mark));if(!card.hidden)shown++;
 }
 filterBar.hidden=false;
 for(const el of filterBar.querySelectorAll('[data-filter]'))el.setAttribute('aria-pressed',String(el.dataset.filter===filter));
 empty.hidden=shown!==0;
 summary.textContent=tr(`Показано: ${shown} · текущие отметки: ${current} · более ранние: ${older}`,`Shown: ${shown} · current markers: ${current} · older markers: ${older}`);
 storage.textContent=available?tr('Отметки сохраняются только в этом браузере и одинаковы в RU/EN.','Markers stay in this browser and are shared between RU/EN.'):tr('Хранилище браузера недоступно или повреждено. Отметки отключены; файлы и инструкции доступны.','Browser storage is unavailable or damaged. Markers are disabled; files and instructions remain available.');
}
filterBar.addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;filter=b.dataset.filter;render();});
for(const card of cards)card.querySelector('[data-mark]').addEventListener('click',()=>{
 if(!available)return;
 const fresh=read();if(!available){render();return;}
 const {id,revision}=card.dataset;if(fresh[id]===revision)delete fresh[id];else fresh[id]=revision;
 try{localStorage.setItem(key,JSON.stringify({version:1,marks:fresh}));marks=fresh;}catch{available=false;}render();
});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){available=true;marks=read();render();}});
render();
})();
