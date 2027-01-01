(()=>{'use strict';
const kinds=['memo','note','log','ledger'],ru=document.documentElement.lang==='ru';
const t=(a,b)=>ru?a:b;
function el(tag,cl,txt){let e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e}
function button(txt,fn,cl='qep-btn'){let b=el('button',cl,txt);b.type='button';b.addEventListener('click',fn);return b}
function chunks(text){
 const raw=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(ru?'ru':'en',{granularity:'sentence'}).segment(text)].map(x=>x.segment):text.match(/[^.!?]+[.!?]*\s*/gu)||[text];
 return raw.flatMap(x=>x.split(/(?<=;|\n)(?=\s*\S)/gu)).map(x=>x.trim()).filter(Boolean)
}
function render(frame){
 if(frame.dataset.qepReady||!kinds.includes(frame.dataset.qeKind))return;
 const src=frame.querySelector('.qe-source-text');if(!src||!src.textContent.trim())return;
 const content=frame.querySelector('.qe-frame-content');if(!content)return;
 const data=chunks(src.textContent),kind=frame.dataset.qeKind;
 if(!data.length)return;
 frame.dataset.qepReady='1';
 const desk=el('section','qep-desk qep-'+kind);desk.setAttribute('aria-label',t('Работа с уликой','Examine evidence'));
 const bar=el('header','qep-header');
 const title={memo:t('Экспертиза документа','Document examination'),note:t('Разворот блокнота','Notebook examination'),log:t('Консоль архива','Archive console'),ledger:t('Рабочий реестр','Working ledger')}[kind];
 bar.append(el('span','qep-kicker',title),el('span','qep-counter',t('Материал','Record')+' · '+data.length));desk.append(bar);
 const help=el('p','qep-hint',{memo:t('Разверни лист, увеличь фрагмент и отметь нужные строки.','Unfold the page, magnify a fragment and mark relevant lines.'),note:t('Листай фрагменты, отмечай карандашом важные детали.','Browse fragments and pencil-mark important details.'),log:t('Просматривай записи по порядку или ищи по времени, коду и словам.','Browse records in order or search by time, code or words.'),ledger:t('Найди нужные строки и выбери две для сопоставления.','Find relevant rows and select two to compare.')}[kind]);desk.append(help);
 const status=el('div','qep-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const filter=el('input','qep-search');filter.type='search';filter.placeholder=t('Поиск по тексту, коду, времени…','Search text, code, time…');filter.setAttribute('aria-label',filter.placeholder);
 const list=el('div','qep-records'),marks=new Set();
 const idx=(n)=>String(n+1).padStart(2,'0');
 function labelCount(n){return t('Показано: ','Shown: ')+n+'/'+data.length}
 if(kind==='memo'||kind==='note'){
  let cur=0,zoom=false,expanded=false,reverse=false;
  const tool=el('div','qep-toolbar'),paper=el('div','qep-sheet qep-folded'),lines=el('div','qep-lines'),nav=el('div','qep-toolbar'),stampPocket=el('div','qep-pocket');
  const fold=button(t('Развернуть лист','Unfold page'),()=>{expanded=!expanded;reverse=false;flip.setAttribute('aria-pressed','false');paper.classList.toggle('qep-folded',!expanded);paper.classList.remove('qep-reverse');fold.textContent=expanded?t('Свернуть лист','Fold page'):t('Развернуть лист','Unfold page');fold.setAttribute('aria-expanded',String(expanded));paint()});fold.setAttribute('aria-expanded','false');
  const mag=button(t('Лупа +','Magnify +'),()=>{zoom=!zoom;paper.classList.toggle('qep-magnified',zoom);mag.setAttribute('aria-pressed',String(zoom));mag.textContent=zoom?t('Лупа −','Magnify −'):t('Лупа +','Magnify +');lens.hidden=!zoom;lensSize.hidden=!zoom;if(zoom)updateLens();paint()});mag.setAttribute('aria-pressed','false');
  const marksPattern=/(?:оборот|обратн\p{L}* сторон|пометк|подпис|отметк|маркир|печать|штамп|пломб|ярлык|шрифт|примечани|reverse|back of|annotation|handwrit|signatur|stamp|seal|label|marking|note in|footnote|margin|marked)/iu;
  const markedEvidence=data.map((text,i)=>marksPattern.test(text)?i:-1).filter(i=>i>=0);
  const flip=button(t('Перевернуть копию','Turn over copy'),()=>{reverse=!reverse;flip.setAttribute('aria-pressed',String(reverse));flip.textContent=reverse?t('Лицевая сторона','Front side'):t('Перевернуть копию','Turn over copy');paper.classList.toggle('qep-reverse',reverse);paper.classList.toggle('qep-folded',!expanded&&!reverse);paint()});flip.setAttribute('aria-pressed','false');
  const lens=el('div','qep-lens-preview');lens.hidden=true;lens.setAttribute('aria-live','polite');const lensName=el('small','qep-lens-label'),lensContent=el('p','qep-lens-text');lens.append(lensName,lensContent);
  const lensSize=el('label','qep-lens-range',t('Увеличение фрагмента','Fragment magnification'));lensSize.hidden=true;let range=el('input');range.type='range';range.min='110';range.max='200';range.step='10';range.value='140';range.setAttribute('aria-label',lensSize.textContent);const magnification=el('output','',range.value+'%');lensSize.append(range,magnification);range.addEventListener('input',updateLens);
  const prev=button('←',()=>{cur=Math.max(0,cur-1);paint()}),next=button('→',()=>{cur=Math.min(data.length-1,cur+1);paint()});
  prev.setAttribute('aria-label',t('Предыдущий фрагмент','Previous fragment'));next.setAttribute('aria-label',t('Следующий фрагмент','Next fragment'));const loc=el('span','qep-loc');
  nav.append(prev,loc,next);tool.append(fold,mag,flip);paper.append(stampPocket,lines);desk.append(tool,paper,nav,lensSize,lens,status);
  function updateLens(){magnification.textContent=range.value+'%';lensContent.style.fontSize=range.value+'%';lensName.textContent=t('Лупа · фрагмент ','Lens · fragment ')+idx(cur);lensContent.textContent=data[cur];range.setAttribute('aria-valuetext',range.value+'%')}
  function paint(){lines.replaceChildren();stampPocket.replaceChildren();flip.textContent=reverse?t('Лицевая сторона','Front side'):t('Перевернуть копию','Turn over copy');let visible=reverse?markedEvidence:expanded?data.map((_,i)=>i):[cur];
   stampPocket.append(el('small','qep-sheet-side',reverse?t('Оборот учебной копии · пометки из текста','Reverse of study copy · marks from source'):expanded?t('Лист разложен','Page unfolded'):t('Сложенный лист · видимый фрагмент','Folded page · visible fragment')));
   if(reverse){stampPocket.append(el('p','qep-hint',t('Это рабочая копия для изучения: ниже только уже записанные в этой улике фразы о пометках, печатях и реквизитах. Их физическое расположение не реконструировано.','This is a working copy: only already documented phrases about notes, stamps and identifiers appear below. Their physical placement is not reconstructed.')));if(!visible.length)lines.append(el('p','qep-hint',t('Отдельные пометки в источнике не описаны.','No separate marks are described in the source.')))}
   for(const i of visible){
   const row=el('article','qep-line');const stamp=el('span','qep-index',idx(i)),p=el('p','qep-text',data[i]);
   const mb=button(marks.has(i)?t('✓ Отмечено','✓ Marked'):t('✎ Отметить','✎ Mark'),()=>{if(marks.has(i))marks.delete(i);else marks.add(i);row.classList.toggle('qep-marked',marks.has(i));mb.setAttribute('aria-pressed',String(marks.has(i)));mb.textContent=marks.has(i)?t('✓ Отмечено','✓ Marked'):t('✎ Отметить','✎ Mark');status.textContent=t('Отмечено фрагментов: ','Marked fragments: ')+marks.size});
   row.classList.toggle('qep-marked',marks.has(i));mb.setAttribute('aria-pressed',String(marks.has(i)));row.append(stamp,p,mb);
   if(zoom||expanded||reverse){const focus=button(t('Лупа здесь','Lens here'),()=>{cur=i;zoom=true;paper.classList.add('qep-magnified');mag.setAttribute('aria-pressed','true');mag.textContent=t('Лупа −','Magnify −');lens.hidden=false;lensSize.hidden=false;updateLens()});row.append(focus)}
   lines.append(row)
  }loc.textContent=reverse?t('Реквизиты','Identifiers'):expanded?t('Весь лист','Full page'):(cur+1)+' / '+data.length;prev.disabled=reverse||expanded||cur===0;next.disabled=reverse||expanded||cur===data.length-1;status.textContent=t('Отмечено фрагментов: ','Marked fragments: ')+marks.size;updateLens()}
  paint();
 }else if(kind==='log'){
  let current=0;const controls=el('div','qep-toolbar'),range=el('input','qep-range');range.type='range';range.min='0';range.max=String(data.length-1);range.value='0';range.step='1';range.setAttribute('aria-label',t('Позиция в журнале','Log position'));
  const prev=button('←',()=>move(current-1)),next=button('→',()=>move(current+1));prev.setAttribute('aria-label',t('Предыдущая запись','Previous entry'));next.setAttribute('aria-label',t('Следующая запись','Next entry'));const loc=el('span','qep-loc');controls.append(prev,range,next);const viewer=el('div','qep-log-view');const time=el('small','qep-log-time'),record=el('div','qep-log-record');viewer.append(time,record);desk.append(filter,controls,loc,viewer,list,status);
  function move(i){current=Math.max(0,Math.min(data.length-1,i));range.value=String(current);loc.textContent=(current+1)+' / '+data.length;prev.disabled=current===0;next.disabled=current===data.length-1;time.textContent=data[current].match(/\b\d{1,2}:\d{2}\b/u)?.[0]||t('Запись ','Entry ')+idx(current);record.textContent=data[current];list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.qepIndex)===current)))}
  function find(){const q=filter.value.trim().toLocaleLowerCase();list.replaceChildren();let n=0;data.forEach((f,i)=>{if(!f.toLocaleLowerCase().includes(q))return;n++;const b=button(idx(i)+' · '+f,()=>move(i),'qep-log-row');b.dataset.qepIndex=i;b.setAttribute('aria-pressed',String(i===current));list.append(b)});status.textContent=labelCount(n)}
  range.addEventListener('input',()=>move(Number(range.value)));filter.addEventListener('input',find);find();move(0);
 }else{
  const cmp=el('div','qep-compare'),clear=button(t('Сбросить выбор','Clear selection'),()=>{marks.clear();paint();compare()});const selected=el('div','qep-selected');cmp.append(el('h4','',t('Сопоставление строк','Compare rows')),selected,clear);desk.append(filter,list,cmp,status);
  function compare(){selected.replaceChildren();for(const i of marks){let a=el('article','qep-compare-item');a.append(el('small','qep-index',idx(i)),el('p','qep-text',data[i]));selected.append(a)}if(!marks.size)selected.append(el('p','qep-hint',t('Отметь до двух строк.','Mark up to two rows.')));status.textContent=t('Выбрано строк: ','Selected rows: ')+marks.size+'/2';clear.disabled=!marks.size}
  function paint(){let q=filter.value.trim().toLocaleLowerCase();list.replaceChildren();data.forEach((f,i)=>{if(!f.toLocaleLowerCase().includes(q))return;let row=el('label','qep-ledger-row'),box=el('input','');box.type='checkbox';box.checked=marks.has(i);box.disabled=marks.size>=2&&!marks.has(i);box.addEventListener('change',()=>{if(box.checked&&marks.size<2)marks.add(i);else marks.delete(i);paint();compare()});row.append(box,el('small','qep-index',idx(i)),el('span','qep-text',f));list.append(row)});list.setAttribute('aria-label',labelCount(list.children.length));if(!list.children.length)list.append(el('p','qep-hint',t('Ничего не найдено','No results')))}
  filter.addEventListener('input',paint);paint();compare();
 }
 const original=el('details','qep-original'),summary=el('summary','',t('Оригинал целиком','Full original'));original.append(summary);content.insertBefore(desk,src);src.before(original);original.append(src);
}
function scan(n){if(n.nodeType!==1)return;if(n.matches('.qe-frame'))render(n);for(const f of n.querySelectorAll('.qe-frame'))render(f)}
scan(document.body);
const root=document.getElementById('quest-root')||document.body;
new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)scan(n)}).observe(root,{childList:true,subtree:true});
})();
