(()=>{'use strict';const Core=window.GTDetectiveCore,Tools=window.GTInvestigation,lang=document.documentElement.lang==='en'?'en':'ru',tr=(r,e)=>lang==='en'?e:r,$=id=>document.getElementById(id);
const query=new URLSearchParams(location.search),id=query.get('case')||'',story=query.get('story')||'',wanted=query.get('doc')||'';let q=window.GTDetectiveCases.find(x=>x.id===id),custom=false;if(!q&&/^[a-z][a-z0-9-]{0,47}-[0-9a-f]{8}$/.test(story)){try{const saved=Core.valid(JSON.parse(localStorage.getItem('gintoks-detective-open-case-v1-'+story)),true);if(Core.tag(saved)===story){q=saved;custom=true}}catch{}}const special=custom?{}:window.GTDetectiveExtras?.[id]||{};
const el=(tag,txt='',cls='')=>{const x=document.createElement(tag);x.textContent=txt;if(cls)x.className=cls;return x};const btn=(txt,fn,cls='d-btn')=>{const b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
if(!q){$('archive-content').append(el('p',tr('Дело не найдено. Вернись в каталог.','Case not found. Return to the catalogue.')));return}
Core.valid(q,true);const key=custom?'gintoks-detective-run-v1-'+story:Tools.runKey(q.id),extraKey=Tools.toolKey(key),defaultRun=()=>({version:1,solved:0,view:0,opened:[],choice:'',proof:[],deadline:0,attempts:0,feedback:'',failure:'',failedOption:'',completed:false});
let run,extra,storage=true;
function readRun(){try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x?.version===1&&Number.isInteger(x.solved)&&x.solved>=0&&x.solved<=q.stages.length&&Array.isArray(x.opened))return x;return defaultRun()}catch{storage=false;return defaultRun()}}
function reload(){run=readRun();try{extra=Tools.parse(localStorage.getItem(extraKey),q,special)}catch{storage=false;extra=Tools.defaults()}}reload();
const title=$('archive-title');title.textContent=q.title;document.title=q.title+' · GinToks Archive';const back=$('archive-back');back.href='/quest/'+lang+'/detective/#'+(custom?'resume='+story:'case='+q.id);
$('archive-help').textContent=tr('Это вымышленный сайт архива. Введи слово первого задания, чтобы открыть запечатанные материалы и поиск по доступным досье. Поиск не раскрывает будущие этапы или альтернативный маршрут.','This is a fictional archive. Enter the first task keyword to unlock sealed documents and search reachable files. Search never reveals later stages or the unchosen route.');
const tryOpen=()=>{
 const answer=$('archive-code');if(Core.normal(answer.value)!==Core.normal(q.stages[0].answer)||!answer.value.trim()){$('archive-status').textContent=tr('Код не принят. Вернись к первой записке и объявлению.','Code rejected. Review the first note and notice.');answer.focus();return}
 reload();extra.archive=true;try{localStorage.setItem(extraKey,JSON.stringify(extra));$('archive-status').textContent=tr('Доступ подтверждён','Archive unlocked');render()}catch{$('archive-status').textContent=tr('Хранилище недоступно. Вернись к игре, материалы остаются локальными.','Storage unavailable. Return to the game; documents remain local.')}
};
$('archive-unlock').addEventListener('click',tryOpen);$('archive-code').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tryOpen()}});$('archive-search').addEventListener('input',render);
function markOpen(id){const x=readRun();if(!x.opened.includes(id))x.opened.push(id);try{localStorage.setItem(key,JSON.stringify(x))}catch{}}
function render(){
 reload();$('archive-gate').hidden=extra.archive;$('archive-state').textContent=extra.archive?tr('✓ АРХИВ ОТКРЫТ','✓ ARCHIVE UNLOCKED'):tr('○ ЗАКРЫТЫЙ АРХИВ','○ ARCHIVE SEALED');$('archive-search').disabled=!extra.archive;
 const list=$('archive-results');list.replaceChildren();let allowed=Tools.available(q,run,extra,special);if(!extra.archive)allowed=q.stages[0].files.filter(id=>!special.sealed?.includes(id));
 if(extra.seats>1){if(!extra.ready)allowed=[];else allowed=allowed.filter(id=>Tools.roleIndex(q,id,extra.seats)===extra.role)}
 const needle=$('archive-search').value.trim().toLocaleLowerCase();if(extra.archive&&needle)allowed=allowed.filter(id=>{const d=q.documents.find(d=>d.id===id);return (d?.title+' '+d?.body).toLocaleLowerCase().includes(needle)});
 for(const id of allowed){const d=q.documents.find(d=>d.id===id);if(!d)continue;const card=el('article','','iv-archive-file');card.dataset.archiveDoc=id;if(id===wanted)card.classList.add('iv-archive-target');card.append(el('small',d.kind.toUpperCase()+(special.sealed?.includes(id)?tr(' · ДОПУСК ✓',' · ACCESS ✓'):''),'d-kicker'),el('h3',d.title));const a=el('a',tr('Открыть архивный документ ↗','Open archive document ↗'),'d-btn d-primary');a.href=custom?'/quest/'+lang+'/cases/document/?story='+encodeURIComponent(story)+'&doc='+encodeURIComponent(d.id)+'#return='+encodeURIComponent('resume='+story):'/quest/'+lang+'/cases/'+q.id+'/'+d.id+'/';a.addEventListener('click',()=>markOpen(d.id));card.append(a);list.append(card)}
 $('archive-count').textContent=tr('Доступно документов: ','Available files: ')+allowed.length;
 if(!allowed.length)list.append(el('p',extra.seats>1&&!extra.ready?tr('Передай экран и активируй роль в игре.','Return to the game and confirm the active role.'):tr('Нет подходящих материалов. Сверь этап, роль и поисковый запрос.','No matching files. Check stage, role and search query.')));
 if(!storage)$('archive-status').textContent=tr('Хранилище недоступно.','Storage unavailable.')
}
render();
})();
