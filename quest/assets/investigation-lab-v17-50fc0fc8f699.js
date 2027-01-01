(()=>{'use strict';
const data=window.GTCaseInteractiveData;if(!data)return;
const lang=document.documentElement.lang==='en'?'en':'ru',ru=lang==='ru',tr=(r,e)=>ru?r:e,pick=a=>a[ru?0:1];
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const B=(text,action,cls='qil-button')=>{let b=E('button',text,cls);b.type='button';b.addEventListener('click',action);return b};
const row=(...children)=>{const a=E('div','','qil-row');a.append(...children);return a};
const label=(name,element)=>{const a=E('label',name,'qil-label');a.append(element);return a};
const select=(options)=>{const e=E('select');for(const o of options){const a=E('option',o[1]);a.value=o[0];e.append(a)}return e};
const number=(min,max,val)=>{const e=E('input');e.type='number';e.inputMode='decimal';e.min=min;e.max=max;e.step='1';e.value=val;return e};
const status=()=>{const e=E('p','','qil-status');e.setAttribute('role','status');return e};
const trim=xs=>xs.filter(x=>x.trim());
const norm=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
const safeStore={read(k,fallback){try{let x=JSON.parse(localStorage.getItem(k));return x&&typeof x==='object'?x:fallback}catch{return fallback}},write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},delete(k){try{localStorage.removeItem(k)}catch{}}};
const pad=x=>String(x).padStart(2,'0');
function minutes(s){if(!/^\d{2}:\d{2}$/.test(s))return null;const [h,m]=s.split(':').map(Number);return h<24&&m<60?h*60+m:null}
function hhmm(n){n=(n%1440+1440)%1440;return pad(Math.floor(n/60))+':'+pad(n%60)}
function int(input){if(!input.value.trim())return null;const n=Number(input.value);return Number.isSafeInteger(n)&&n>=+input.min&&n<=+input.max?n:null}
const make=(name,subtitle)=>{let b=E('section','','qil-tool');b.dataset.qilTool=name;b.append(E('p',tr('РАБОЧИЙ ИНСТРУМЕНТ','WORKING TOOL'),'qil-kicker'),E('h2',name),E('p',subtitle,'qil-help'));return b};
function extract(c){
 const b=make(tr('Лаборатория букв','Letter lab'),tr('Выбирай строки вручную по инструкции из записки, затем позицию буквы. Результат — твоя рабочая версия, не автоматический ответ.','Select rows manually using the note, then the letter position. The result is your working hypothesis, not an automatic answer.'));
 let lines=trim(c.body.split('\n'));const selected=new Set();
 const pos=select([['1',tr('Первая','First')],['2',tr('Вторая','Second')],['3',tr('Третья','Third')],['4',tr('Четвёртая','Fourth')]]);
 const result=E('output','—','qil-output');result.id='qil-extract-output';
 const rows=E('div','','qil-list');
 const update=()=>{let n=+pos.value;const chars=[...selected].sort((a,b)=>a-b).map(i=>{let letters=lines[i].replace(/^\s*(?:\d+\s*\|\s*|[◆○■+−]\s*|(?:ЗЕЛЁНЫЙ|КРАСНЫЙ|GREEN|RED)\s*:\s*)/iu,'').replace(/[^\p{L}]/gu,'');return Array.from(letters)[n-1]||'·'});result.textContent=chars.join('')||'—'};
 for(const [i,s] of lines.entries()){const x=E('input');x.type='checkbox';x.dataset.qilRow=String(i);x.addEventListener('change',()=>{x.checked?selected.add(i):selected.delete(i);update()});rows.append(label(s,x))}
 pos.addEventListener('change',update);b.append(label(tr('Буква по счёту','Letter position'),pos),rows,row(B(tr('Сбросить выбор','Clear selection'),()=>{selected.clear();rows.querySelectorAll('input').forEach(x=>x.checked=false);update()})),result);return b
}
function searchable(c){
 const b=make(tr('Поиск по реестру','Search the register'),tr('Введи одно или несколько значений через пробел. Все слова должны находиться в одной строке. Это фильтр исходного журнала, не подсказка.','Enter one or more values separated by spaces. All words must be present in one row. This filters the original register, not a hint.'));
 const input=E('input');input.type='search';input.maxLength=120;input.id='qil-query';input.placeholder=tr('Номер, время, место…','Number, time, place…');const list=E('div','','qil-list'),s=status(),lines=trim(c.body.split('\n'));
 function update(){const terms=norm(input.value).split(/\s+/).filter(Boolean);list.replaceChildren();let matches=lines.filter(x=>terms.every(t=>norm(x).includes(t)));for(const l of matches)list.append(E('pre',l,'qil-record'));s.textContent=tr('Найдено: ','Matches: ')+matches.length+' / '+lines.length;if(!matches.length)list.append(E('p',tr('Нет строк, совпадающих со всеми условиями.','No rows match all conditions.'),'qil-help'))}
 input.addEventListener('input',update);b.append(label(tr('Запрос','Query'),input),row(B(tr('Очистить','Clear'),()=>{input.value='';update();input.focus()})),s,list);update();return b
}
function mapView(c){
 const b=make(tr('Схема мест','Location schematic'),tr('Это схема упомянутых в документе мест, не настоящий план здания. Открой каждую зону для просмотра связанных строк.','This is a schematic of places mentioned in the document, not a real floor plan. Open any space to inspect linked records.'));
 const map=E('div','','qil-map'),view=E('div','','qil-map-content'),s=status(),lines=trim(c.body.split('\n'));
 c.rooms[ru?0:1].forEach((room,i)=>{const item=B(room,()=>{Array.from(map.children).forEach(x=>x.setAttribute('aria-pressed','false'));item.setAttribute('aria-pressed','true');s.textContent=room;view.replaceChildren(...c.groups[i].map(n=>E('pre',lines[n],'qil-record')))},'qil-room');item.dataset.qilRoom=String(i);item.setAttribute('aria-pressed','false');map.append(item)});
 b.append(map,s,view);s.textContent=tr('Выбери зону.','Choose a location.');return b
}
function clockView(c){
 const b=make(tr('Синхронизация часов','Clock synchronization'),tr('Введи время из записи и самостоятельно задай поправку. Положительное число прибавляется, отрицательное вычитается.','Enter a timestamp from the record and manually set its correction. Positive minutes are added, negative minutes subtracted.'));
 const t=E('input');t.type='time';t.value=c.time;t.id='qil-time';const off=number(-120,120,0);off.id='qil-offset';const out=E('output','—','qil-output');out.id='qil-time-result';
 const go=()=>{const m=minutes(t.value),o=int(off);out.textContent=m===null||o===null?tr('Проверь время и поправку.','Check time and correction.'):hhmm(m+o)};b.append(row(label(tr('Запись','Recorded'),t),label(tr('Поправка (мин)','Correction (min)'),off)),B(tr('Синхронизировать','Synchronize'),go),out);return b
}
function chronology(c){
 const b=make(tr('Хронология событий','Event timeline'),tr('Восстанови порядок записей по их временным отметкам: выбери карточки от первой к последней.','Rebuild the order of records by timestamps: choose the cards from earliest to latest.'));
 const lines=trim(c.body.split('\n')),expected=c.indices||lines.map((_,i)=>i),shuffle=[...expected].sort((a,b)=>a%2===b%2?b-a:a%2-b%2),reordered=[];
 const source=E('div','','qil-list'),placed=E('ol','','qil-timeline'),s=status();
 const render=()=>{source.replaceChildren();placed.replaceChildren();for(const i of shuffle){let x=B(lines[i],()=>{reordered.push(i);s.textContent='';render()},'qil-record qil-choice');x.dataset.qilEvent=String(i);x.disabled=reordered.includes(i);source.append(x)}
 reordered.forEach(i=>placed.append(E('li',lines[i],'qil-record')))};
 const reset=()=>{reordered.length=0;s.textContent='';render()};const undo=()=>{reordered.pop();s.textContent='';render()};
 const verify=B(tr('Проверить порядок','Check order'),()=>{if(reordered.length!==expected.length){s.textContent=tr('Выбери все записи.','Select every record.');return}s.textContent=JSON.stringify(expected)===JSON.stringify(reordered)?tr('✓ Порядок совпадает с отметками журнала.','✓ Order agrees with the recorded timestamps.'):tr('Есть несоответствие времени. Вернись к записям.','The chronology is inconsistent. Revisit the timestamps.')});verify.id='qil-timeline-check';
 b.append(source,placed,row(B(tr('Убрать последнюю','Undo last'),undo),B(tr('Сбросить','Reset'),reset)),verify,s);render();return b
}
function fiberCompare(){
 const block=E('section','','qil-fiber-lab');block.append(E('h3',tr('Сравнительная лаборатория','Comparison laboratory')),E('p',tr('В журнале проходной описаны вещи посетителей. Сравни найденную красную нить с указанным цветом — это лишь совпадение признака, не идентификация человека.','The entrance ledger describes visitors’ belongings. Compare the red thread with each recorded colour — this is a shared characteristic, not an identification.'),'qil-help'));
 const evidence=E('div','','qil-sample');evidence.append(E('span','','qil-swatch red'),E('span',tr('Найденная красная нить','Recovered red thread')));
 const samples=ru?[['Зелёная папка Марка','green'],['Красный шарф Нины','red'],['Синие перчатки Лены','blue'],['Старый пакет Даниила (цвет не указан)','unknown']]:[['Mark’s green folder','green'],['Nina’s red scarf','red'],['Lena’s blue gloves','blue'],['Daniel’s old package (colour unspecified)','unknown']];
 const list=E('div','','qil-samples'),s=status(),buttons=[];
 samples.forEach(([name,colour],i)=>{const a=B(name,()=>{buttons.forEach((v,n)=>v.setAttribute('aria-pressed',String(n===i)));s.textContent=colour==='red'?tr('✓ Цвет совпадает. Это не доказывает перенос или разрешение; нужны другие улики.','✓ Colour matches. This does not establish movement or authorization; further evidence is needed.'):colour==='unknown'?tr('Цвет не записан. Сравнить невозможно.','Colour unrecorded; comparison impossible.'):tr('Записанный цвет отличается. Это не исключает другие объяснения.','The recorded colour differs. This does not rule out other explanations.')},'qil-button qil-sample-button');a.prepend(E('span','','qil-swatch '+colour));a.setAttribute('aria-pressed','false');a.dataset.qilSample=String(i);buttons.push(a);list.append(a)});
 block.append(evidence,list,s);return block
}
function interview(c){
 const b=make(tr('Телефон: протокол опроса','Phone: interview transcript'),tr('Выбери вопрос, чтобы открыть соответствующий фрагмент существующего протокола. Это реконструкция записи, не разговор с реальным человеком.','Select a question to reveal the corresponding fragment of the existing transcript. This reconstructs a record, not a conversation with a real person.'));
 const phone=E('div','','qil-phone'),tabs=E('div','','qil-phone-tabs'),screen=E('div','','qil-screen'),viewed=new Set(),s=status(),buttons=[];
 function show(i){viewed.add(i);buttons.forEach((v,n)=>v.setAttribute('aria-pressed',String(n===i)));screen.replaceChildren(E('p',pick(c.fragments[i][0]),'qil-bubble qil-question'),E('p',pick(c.fragments[i][1]),'qil-bubble qil-response'));s.textContent=tr('Открыто фрагментов: ','Fragments opened: ')+viewed.size+' / '+c.fragments.length}
 for(let i=0;i<c.fragments.length;i++){let x=B(pick(c.fragments[i][0]),()=>show(i),'qil-button qil-phone-tab');x.dataset.qilQuestion=String(i);x.setAttribute('aria-pressed','false');buttons.push(x);tabs.append(x)}
 screen.append(E('p',tr('Выбери вопрос в протоколе.','Choose a question from the transcript.'),'qil-help'));phone.append(E('p',tr('ЛОКАЛЬНАЯ ЗАПИСЬ','LOCAL RECORD'),'qil-phone-head'),tabs,screen,s);b.append(phone);
 if(c.exhibit){const cross=E('section','','qil-cross');cross.append(E('h3',tr('Предъяви улику','Present an exhibit')),E('p',tr('Какой документ лучше всего проверить, чтобы подтвердить это показание?','Which record is most relevant for checking this testimony?'),'qil-help'));const choice=select([['',tr('Выбери документ','Choose a document')],...c.exhibit.options]);choice.id='qil-exhibit';const feedback=status();cross.append(label(tr('Документ','Document'),choice),B(tr('Предъявить','Present'),()=>{feedback.textContent=!choice.value?tr('Сначала выбери документ.','Choose a document first.'):choice.value===c.exhibit.correct?'✓ '+c.exhibit.feedback:tr('Этот документ может дать контекст, но не подтверждает данное показание напрямую.','This record may provide context, but does not directly corroborate this testimony.')}),feedback);b.append(cross)}
 if(c.compare)b.append(fiberCompare());return b
}
function camera(c){
 const b=make(tr('Просмотр кадров','Frame review'),tr('Иллюстрированная реконструкция только по текстовым метаданным. Люди, личности и новые детали не добавлены. Перемещайся между отметками.','Illustrated reconstruction from textual metadata only. No people, identities or new details are added. Scrub between timestamps.'));
 const lines=trim(c.body.split('\n')),frames=c.frames.map(i=>lines[i]),screen=E('div','','qil-camera'),time=E('div','','qil-camera-stamp'),visual=E('div','','qil-camera-visual'),caption=E('p','','qil-camera-caption'),slider=E('input');slider.type='range';slider.min='0';slider.max=String(frames.length-1);slider.value='0';slider.id='qil-frame';slider.setAttribute('aria-label',tr('Выбор кадра','Frame selector'));const count=status();
 function render(){let i=+slider.value,l=frames[i];time.textContent='CAM / '+(l.match(/\d{2}:\d{2}/)?.[0]||pad(i+1));caption.textContent=l;count.textContent=tr('Кадр ','Frame ')+(i+1)+' / '+frames.length;visual.replaceChildren();const obj=E('div','','qil-camera-object');
 if(c.mode==='gallery'){visual.className='qil-camera-visual gallery';const present=i<2;obj.className='qil-table';if(present)obj.append(E('span','▧','qil-postcard'));visual.append(obj);visual.append(E('small',present?tr('Открытка на столе','Postcard on table'):tr('Стол пуст','Table empty'),'qil-cam-label'))}
 else if(c.mode==='fund'){visual.className='qil-camera-visual fund';obj.className='qil-fund-object';obj.textContent=i===0?'P-12':i===1?'R17':'R23';visual.append(obj)}
 else{visual.className='qil-camera-visual clock';obj.className='qil-clock-object';obj.textContent='19:25';visual.append(obj,E('div','CAM 19:18','qil-clock-object qil-clock-cam'))}
 }
 slider.addEventListener('input',render);screen.append(time,visual,caption);b.append(screen,slider,row(B('◀',()=>{slider.value=Math.max(0,+slider.value-1);render()}),B('▶',()=>{slider.value=Math.min(frames.length-1,+slider.value+1);render()})),count);render();return b
}
function calculator(c){
 const weighted=c.formula==='weighted',b=make(tr('Криминалистический расчёт','Forensic calculation'),weighted?tr('Введи три цифры шифра и две последние цифры кассеты. Расчёт воспроизводит исходную формулу.','Enter three cipher digits and the cassette’s last two digits. This runs the original formula.'):tr('Перенеси числа из справок самостоятельно, выбери канал и проверь формулу.','Transfer the numbers from references yourself, choose the channel and check the formula.'));
 const fields=weighted?[number(0,9,''),number(0,9,''),number(0,9,''),number(0,99,'')]:[number(0,9999,''),number(0,9999,''),number(1,99,'')];
 const labels=weighted?[tr('Цифра 1 ×3','Digit 1 ×3'),tr('Цифра 2 ×5','Digit 2 ×5'),tr('Цифра 3 ×7','Digit 3 ×7'),tr('ID кассеты, последние 2','Cassette last two')]:[tr('Изображения','Images'),tr('Языки','Languages'),tr('Номер канала','Channel number')];
 fields.forEach((f,i)=>f.dataset.qilNumber=String(i));const output=E('output','—','qil-output');output.id='qil-calculation';b.append(row(...fields.map((f,i)=>label(labels[i],f))),B(tr('Рассчитать','Calculate'),()=>{const v=fields.map(int);output.textContent=v.includes(null)?tr('Заполни все допустимые значения.','Fill in all valid values.'):(weighted?v[0]*3+v[1]*5+v[2]*7+v[3]:(v[0]-v[1])*v[2])}),output);return b
}
function cipher(c){
 const b=make(tr('Сборка шифра','Cipher assembly'),tr('Выбери таблицу исходного документа, затем три символа в нужном порядке. Код формируется из твоего выбора.','Choose a table from the original document, then three symbols in the intended order. The code is assembled from your choices.'));
 const groups=Object.keys(c.maps),group=select(groups.map(x=>[x,x])),symbols=E('div','','qil-row'),out=E('output','—','qil-output');out.id='qil-cipher-result';let parts=[];
 const render=()=>{symbols.replaceChildren();for(const x of Object.keys(c.maps[group.value])){const btn=B(x,()=>{if(parts.length<3){parts.push(x);update()}},'qil-button qil-symbol');btn.dataset.qilSymbol=x;symbols.append(btn)}update()};
 const update=()=>{out.textContent=parts.length?parts.join(' ')+' → '+parts.map(x=>c.maps[group.value][x]).join(''):'—'};
 group.addEventListener('change',()=>{parts=[];render()});b.append(label(tr('Таблица','Table'),group),symbols,row(B(tr('Назад','Undo'),()=>{parts.pop();update()}),B(tr('Очистить','Clear'),()=>{parts=[];update()})),out);render();return b
}
function windows(c){
 const b=make(tr('Окна связи','Contact windows'),tr('Выбери канал, перепиши время окончания и длительность из таблицы, затем вычисли начало.','Choose a channel and enter its cutoff time and duration from the table, then compute the start.'));
 const lines=trim(c.body.split('\n')),channel=select(lines.map(x=>[x.split('|')[0].trim(),x.split('|')[0].trim()])),detail=E('pre',lines[0],'qil-record'),end=E('input');end.type='time';end.id='qil-window-end';const duration=number(0,180,'');duration.id='qil-window-duration';const out=E('output','—','qil-output');out.id='qil-window-start';
 channel.addEventListener('change',()=>{detail.textContent=lines[channel.selectedIndex];end.value='';duration.value='';out.textContent='—'});b.append(label(tr('Канал','Channel'),channel),detail,row(label(tr('Окончание','Cutoff'),end),label(tr('Минут','Minutes'),duration)),B(tr('Начало окна','Compute start'),()=>{const m=minutes(end.value),n=int(duration);out.textContent=m===null||n===null?tr('Заполни оба поля.','Complete both fields.'):hhmm(m-n)}),out);return b
}
const makers={letters:extract,search:searchable,map:mapView,clock:clockView,timeline:chronology,phone:interview,camera,calculator,cipher,windows};
const cfg=data.tools[document.documentElement.dataset.questPath];
if(cfg&&makers[cfg.kind]){const raw=document.querySelector('.d-doc-text');if(raw){const tool=makers[cfg.kind](cfg);raw.parentElement.append(tool)}}
// Main-app tools. Extra records use isolated keys; legacy run state is read only.
const reportKey=k=>'gintoks-quest-reconstruction-v1-'+k,notesKey=k=>'gintoks-quest-checkpoint-v1-'+k,reportMemory=new Map();
const reportRead=k=>reportMemory.has(k)?reportMemory.get(k):safeStore.read(k,{});
function reportReady(q,key){const spec=data.reports[q.id];if(!spec||!key.includes('builtin-v1-'))return true;const v=reportRead(reportKey(key));return v.verified===true&&v.motive===spec.correct&&Array.isArray(v.sequence)&&v.sequence.length===spec.sequence.length&&v.sequence.every((x,i)=>x===i)}
function notebook(q,locale,state,key,config){
 if(!data.reports[q.id]||!key.includes('builtin-v1-'))return null;
 const n=q.stages.length,block=E('details','','qil-notebook');const open=E('summary',tr('Главы и сохранённая пауза','Chapters & saved checkpoint'));block.append(open);
 const stored=safeStore.read(notesKey(key),{}),list=E('div','','qil-chapters');
 const width=Math.max(1,Math.ceil(n/3)),chunks=[];for(let i=0;i<n;i+=width)chunks.push([i,Math.min(n,i+width)]);
 chunks.forEach(([start,end],i)=>{const current=state.view>=start&&state.view<end,done=state.solved>=end,available=state.solved>=start;
  const item=E('div','','qil-chapter');item.dataset.qilChapter=String(i);item.append(E('strong',tr('Глава ','Chapter ')+(i+1)+' · '+(done?'✓':current?tr('Сейчас','Now'):available?tr('Доступна','Available'):tr('Позже','Later'))),E('p',q.stages.slice(start,end).map(s=>s.title).join(' → ')),E('small',Math.max(0,Math.min(end,state.solved)-start)+' / '+(end-start)));list.append(item)});
 const area=E('textarea');area.value=typeof stored.note==='string'?stored.note.slice(0,600):'';area.maxLength=600;area.rows=4;area.id='qil-checkpoint-note';area.placeholder=tr('На чём остановился? Что проверить завтра?','Where did you stop? What should you check tomorrow?');const s=status();
 const save=()=>{const obj={note:area.value,stage:state.view,solved:state.solved,at:Date.now()};s.textContent=safeStore.write(notesKey(key),obj)?tr('Заметка сохранена на устройстве.','Checkpoint saved on this device.'):tr('Не удалось сохранить заметку.','Unable to save checkpoint.')};
 area.addEventListener('change',save);
 block.append(list,E('p',tr('Прогресс дела сохраняется после каждого этапа. Можно закончить главу сегодня, вернуться завтра и продолжить с того же места.','Progress is saved after every stage. Finish a chapter today, return tomorrow and resume in the same place.'),'qil-help'),label(tr('Заметка о паузе (необязательно)','Checkpoint note (optional)'),area),row(B(tr('Сохранить заметку','Save note'),save),B(tr('Пауза · к списку дел','Pause · case list'),()=>{save();config.exit?.()})),s);
 if(Number.isFinite(stored.at)&&stored.at>0)block.append(E('small',tr('Последняя пауза: ','Last checkpoint: ')+new Date(stored.at).toLocaleString(ru?'ru-RU':'en-GB')));
 return block
}
function report(q,locale,state,key,onChange=()=>{}){
 const spec=data.reports[q.id];if(!spec||!key.includes('builtin-v1-'))return null;
 const k=reportKey(key),stored=reportRead(k),sequence=Array.isArray(stored.sequence)?stored.sequence.filter((i,p,a)=>Number.isInteger(i)&&i>=0&&i<spec.sequence.length&&a.indexOf(i)===p):[];let motive=Number.isInteger(stored.motive)&&stored.motive>=0&&stored.motive<spec.motives.length?stored.motive:-1;
 let verified=reportReady(q,key);
 const b=E('details','','qil-report');b.id='qil-final-report';b.open=!state.completed||verified;b.append(E('summary',tr('Расширенное заключение: мотив и реконструкция','Extended report: motive & reconstruction')),E('p',state.completed?tr('Дело уже закрыто. Реконструкция здесь необязательна; она поможет оформить подробный отчёт.','This case is already closed. Reconstruction is optional here; it helps prepare a detailed report.'):tr('Для финала собери цепочку доказательств, укажи причину события и проверь реконструкцию. Затем подтверди официальный вывод и материалы. Уже закрытые дела остаются закрытыми.','For the final report, assemble the evidence chain, identify the reason and verify your reconstruction. Then submit the official conclusion and evidence. Previously completed cases remain complete.'),'qil-help'));
 const sources=E('div','','qil-list'),events=E('ol','','qil-timeline'),s=status(),reason=E('fieldset','','qil-motives');reason.append(E('legend',tr('Причина события / мотив','Reason / motive')));
 const notes=E('textarea');notes.maxLength=1000;notes.rows=3;notes.value=typeof stored.notes==='string'?stored.notes.slice(0,1000):'';notes.id='qil-report-notes';
 const persist=()=>{const v={sequence:[...sequence],motive,notes:notes.value,verified};reportMemory.set(k,v);safeStore.write(k,v);onChange()};
 const reset=()=>{sequence.length=0;motive=-1;verified=false;reason.querySelectorAll('input').forEach(x=>x.checked=false);notes.value='';s.textContent='';persist();render()};
 const render=()=>{sources.replaceChildren();events.replaceChildren();const shuffled=spec.sequence.length===4?[2,0,3,1]:((q.id.length%2)===0?[1,2,0]:[2,0,1]);for(const i of shuffled){const x=B(pick(spec.sequence[i]),()=>{sequence.push(i);verified=false;persist();s.textContent='';render()},'qil-choice qil-record');x.dataset.qilReportEvent=String(i);x.disabled=sequence.includes(i);sources.append(x)}for(const i of sequence)events.append(E('li',pick(spec.sequence[i]),'qil-record'))};
 spec.motives.forEach((v,i)=>{const x=E('input');x.type='radio';x.name='qil-report-motive';x.value=String(i);x.checked=motive===i;x.addEventListener('change',()=>{motive=i;verified=false;persist();s.textContent=''});reason.append(label(pick(v),x))});
 const verify=()=>{if(sequence.length!==spec.sequence.length||motive<0){verified=false;persist();s.textContent=tr('Заполни порядок и мотив.','Complete the sequence and motive.');return false}const seq=sequence.every((x,i)=>x===i),mot=motive===spec.correct;s.textContent=(seq?tr('✓ Цепочка доказательств верна. ','✓ Evidence chain is correct. '):tr('Порядок доказательства требует сверки. ','The evidence sequence needs checking. '))+(mot?tr('✓ Причина согласуется с делом.','✓ The reason agrees with the case.'):tr('Причина не подтверждается материалами.','The reason is unsupported by the records.'));verified=seq&&mot;persist();return verified};
 const check=B(tr('Проверить реконструкцию','Check reconstruction'),verify);check.id='qil-report-check';
 notes.addEventListener('input',persist);
 b.append(E('h3',tr('1 / Собери цепочку доказательства','1 / Assemble the evidence chain')),sources,events,row(B(tr('Убрать последнюю','Undo last'),()=>{sequence.pop();verified=false;persist();render();s.textContent=''}),B(tr('Сбросить реконструкцию','Reset reconstruction'),reset)),reason,label(tr('2 / Твои наблюдения (необязательно)','2 / Your observations (optional)'),notes),check,s);
 const proved=state.completed&&state.choice===q.final.correct&&q.final.proof.every(x=>state.proof.includes(x));
 if(proved){const d=B(tr('Скачать заключение TXT','Download report TXT'),()=>{if(!verify())return;const theory=q.final.options.find(x=>x.id===state.choice)?.label??'';const proof=state.proof.map(id=>q.documents.find(x=>x.id===id)?.title||id);const text=[q.title,theory,tr('Причина: ','Reason: ')+pick(spec.motives[motive]),tr('Цепочка доказательства:','Evidence chain:'),...sequence.map((i,n)=>String(n+1)+'. '+pick(spec.sequence[i])),tr('Материалы:','Documents:'),...proof,'',notes.value].join('\n');const href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=E('a');a.href=href;a.download='quest-'+q.id+'-report.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000)});d.id='qil-report-download';b.append(d)}else b.append(E('p',tr('Экспорт полного отчёта доступен после подтверждения основного заключения.','The full report can be exported after the original conclusion is verified.'),'qil-help'));
 render();if(verified)s.textContent=tr('✓ Реконструкция подтверждена.','✓ Reconstruction verified.');return b
}
window.GTCaseLab={notebook,report,reportReady,reset(key){reportMemory.delete(reportKey(key));safeStore.delete(reportKey(key));safeStore.delete(notesKey(key))}};
})();
