/* Shared game runner. Self-contained function serializes into exported HTML. */
function mountDetective(root,q,locale,config){
'use strict';config=config||{};
const tr=(r,e)=>locale==='en'?e:r,normal=x=>String(x).normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase();
const docs=new Map(q.documents.map(d=>[d.id,d])),n=q.stages.length,allowedOptions=new Set(q.final.options.map(o=>o.id));
const story=config.story&&Array.isArray(config.story.stages)&&config.story.stages.length===n?config.story:null;
const polished=!!story,kindTitle={note:tr('Записка','Note'),web:tr('Сайт / архив','Website / archive'),ledger:tr('Журнал данных','Records'),report:tr('Отчёт / письмо','Report / letter'),source:tr('Справочник','Reference')},kindIcon={note:'✎',web:'↗',ledger:'▤',report:'▧',source:'⌘'};
const caseIcon={lantern:'✦',hotel:'◷',atlas:'⊕',blackarchive:'▣','postcard-case':'✉','night-fund':'▤','night-clock':'◴','night-letter':'✧'};
const currentLabel=i=>i<n?tr('Этап ','Stage ')+(i+1)+' · '+q.stages[i].title:tr('Финальный вывод','Final conclusion');

const defaultRun=()=>({version:1,solved:0,view:0,opened:[],choice:'',proof:[],deadline:0,attempts:0,feedback:'',failure:'',failedOption:'',completed:false,insights:[],insightSeen:[]});
let state=defaultRun(),storage=true,interval=null,destroyed=false;
const key=config.key||'gintoks-detective-local-'+q.id;
const uniqueIds=(x,max)=>Array.isArray(x)?[...new Set(x.filter(id=>typeof id==='string'&&docs.has(id)))].slice(0,max):[];
function read(){
 try{
  const raw=localStorage.getItem(key);if(!raw)return defaultRun();const x=JSON.parse(raw);
  if(!x||x.version!==1||!Number.isInteger(x.solved)||x.solved<0||x.solved>n)return defaultRun();
  const now=Date.now(),deadline=Number.isFinite(x.deadline)&&x.deadline>=0?Math.min(x.deadline,now+60000):0;
  return {version:1,solved:x.solved,view:Number.isInteger(x.view)&&x.view>=0&&x.view<=x.solved?x.view:x.solved,opened:uniqueIds(x.opened,16),choice:allowedOptions.has(x.choice)?x.choice:'',proof:uniqueIds(x.proof,5),deadline,attempts:Number.isInteger(x.attempts)&&x.attempts>=0?Math.min(x.attempts,99999):0,feedback:typeof x.feedback==='string'?x.feedback.slice(0,300):'',failure:['proof','theory'].includes(x.failure)?x.failure:'',failedOption:allowedOptions.has(x.failedOption)?x.failedOption:'',completed:x.completed===true&&x.solved===n,insights:Array.isArray(x.insights)?[...new Set(x.insights.filter(i=>Number.isInteger(i)&&i>=0&&i<n))]:[],insightSeen:Array.isArray(x.insightSeen)?[...new Set(x.insightSeen.filter(i=>Number.isInteger(i)&&i>=0&&i<n))]:[]}
 }catch{storage=false;return defaultRun()}
}
state=read();
function syncDeadline(){if(!storage)return;const x=read();if(x.deadline>state.deadline){state.deadline=x.deadline;state.attempts=Math.max(x.attempts,state.attempts);state.feedback=x.feedback||state.feedback;state.failure=x.failure;state.failedOption=x.failedOption}}
function save(){try{syncDeadline();localStorage.setItem(key,JSON.stringify(state))}catch{storage=false}}
const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(txt,fn,cls='d-btn')=>{const b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
function storyText(parent,paras,klass='d-story-copy'){if(!Array.isArray(paras))return;const b=el('div','',klass);for(const line of paras)b.append(el('p',line));parent.append(b)}
function storyIntro(){const det=el('details','','d-story-intro');det.open=state.view===0;det.append(el('summary',tr('Материалы дела · вступление','Case file · opening scene')));storyText(det,story.intro);return det}
function stageInsight(index,isSolved){
 const s=story.stages[index],box=el('section','','d-story-insight'),done=isSolved||state.insights.includes(index);
 box.append(el('p',tr('СВЕРКА ПОКАЗАНИЙ','CROSS-CHECK THE TESTIMONY'),'d-kicker'),el('h3',tr('Установи факт','Establish the fact')));
 if(storage&&s.page){const link=el('a',tr('Открыть новый материал ↗','Open additional evidence ↗'),'d-btn d-field-link');link.href=s.page;link.dataset.fieldEvidence=String(index);link.addEventListener('click',()=>{state.insightSeen=[...new Set([...state.insightSeen,index])];save()});box.append(link,el('p',state.insightSeen.includes(index)?tr('Материал открыт. Сопоставь его с предыдущими уликами.','Evidence opened. Compare it with the other clues.'):tr('Посети отдельную страницу расследования и вернись к вопросу.','Visit the separate evidence site and return to the question.'),'d-help'))}else box.append(el('p',s.evidence,'d-story-evidence'));
 box.append(el('p',s.question,'d-story-question'));
 if(done){box.append(el('p',isSolved&&!state.insights.includes(index)?tr('Этап уже был завершён в прежней версии.','This stage was completed in the previous version.'):tr('✓ Факт подтверждён. ','✓ Fact established. ')+s.feedback[s.correct],'d-success'));return box}
 let choice=-1;
 const fields=el('fieldset','','d-story-options'),legend=el('legend',tr('Выбери наиболее обоснованный вывод','Choose the best-supported conclusion'));fields.append(legend);
 const result=el('p','','d-feedback');result.id='detective-insight-feedback';result.setAttribute('role','status');
 const check=btn(tr('Сверить факт','Check the fact')+' →',()=>{if(choice<0)return;if(storage&&s.page&&!state.insightSeen.includes(index)){result.textContent=tr('Сначала открой новый материал.','Open the additional evidence first.');return}if(choice!==s.correct){result.textContent=s.feedback[choice];return}state.insights=[...new Set([...state.insights,index])];save();render(false);const next=root.querySelector('#detective-answer');if(next&&!next.disabled)next.focus({preventScroll:true});else root.querySelector('.d-story-insight')?.scrollIntoView({block:'nearest'});},'d-btn d-primary');check.id='detective-insight-submit';check.disabled=true;
 for(let i=0;i<s.options.length;i++){const label=el('label','','d-final-option'),radio=el('input');radio.type='radio';radio.name='detective-insight';radio.value=String(i);radio.addEventListener('change',()=>{choice=i;check.disabled=false;result.textContent=''});label.append(radio,el('span',s.options[i]));fields.append(label)}
 box.append(fields,check,result);return box
}

const feedbackText=()=>state.failure==='proof'?q.final.evidenceHint:state.failure==='theory'?(q.final.options.find(x=>x.id===state.failedOption)?.feedback||state.feedback):state.feedback;
const normTime=()=>Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
const safeHref=url=>{try{const u=new URL(url);return u.protocol==='https:'&&u.username===''&&u.password===''?u.href:null}catch{return null}};
const stageFiles=s=>tools?tools.stageFiles(s):s.files;
const openedFor=()=>new Set(q.stages.slice(0,Math.min(n,state.solved+1)).flatMap(stageFiles));
function opened(id){if(!state.opened.includes(id)){state.opened.push(id);save()}}
function docView(d){
 opened(d.id);
 const modal=el('dialog','','d-doc-dialog'),head=el('div','','d-doc-head'),title=el('h2',d.title),close=btn(tr('Закрыть','Close'),()=>modal.close());head.append(title,close);modal.append(head,el('p',tr('Материал вымышленного дела','Fictional case document'),'d-kicker'),el('pre',d.body,'d-doc-text'));
 if(d.source&&safeHref(d.source)){const a=el('a',tr('Открыть внешний источник ↗','Open external source ↗'),'d-btn');a.href=safeHref(d.source);a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';modal.append(a)}
 modal.addEventListener('close',()=>{modal.remove();if(!destroyed)render(false)});root.append(modal);modal.showModal();close.focus();
}
function documentControl(d){
 const row=el('article','','d-file');row.dataset.docId=d.id;row.dataset.kind=d.kind;row.dataset.opened=String(state.opened.includes(d.id));
 if(polished){const top=el('div','','d18-file-top'),symbol=el('span',kindIcon[d.kind]||'▧','d18-file-symbol');symbol.setAttribute('aria-hidden','true');top.append(symbol,el('small',state.opened.includes(d.id)?tr('✓ Изучено','✓ Reviewed'):tr('Не изучено','Unread'),'d18-file-status'));row.append(top,el('small',kindTitle[d.kind]||d.kind,'d-kicker'),el('strong',d.title))}else{const tag=el('small',d.kind.toUpperCase()+(state.opened.includes(d.id)?tr(' · ПРОСМОТРЕНО',' · OPENED'):''),'d-kicker');row.append(tag,el('strong',d.title))}if(tools&&tools.state().seats>1)row.append(el('small',tools.roleOf(d.id),'iv-role-note'));
 // Online builtin/custom documents have separate same-origin pages; offline
 // exports (or localStorage denial) show an equally complete modal file.
 const gate=tools?.archiveGate(d.id),url=gate?tools.archiveHref(d.id):config.docs&&config.docs[d.id];if(url&&storage){
  const a=el('a',gate?tr('Открыть в закрытом архиве ↗','Open sealed archive ↗'):tr('Открыть документ ↗','Open document ↗'),'d-btn d-file-open');a.href=url;a.dataset.docLink=d.id;if(!gate)a.addEventListener('click',()=>opened(d.id));row.append(a)
 }else row.append(btn(tr('Открыть документ','Open document'),()=>docView(d),'d-btn d-file-open'));
 return row
}
function filesBox(ids,label,prior=false){
 const box=el(prior?'details':'section','','d-evidence');if(prior){box.append(el('summary',label+' · '+ids.length))}else box.append(el('h3',label));
 const allIds=ids;ids=tools?tools.filter(ids):ids;if(polished&&!prior)box.append(el('p',tr('Открой документы, сопоставь детали и возвращайся к разгадке. ','Open the files, compare details, then return to the deduction. ')+ids.filter(id=>state.opened.includes(id)).length+' / '+ids.length,'d-help d18-file-count'));const notice=tools?.roleNotice(allIds,ids);if(notice)box.append(notice);
 if(!ids.length)return box;
 const list=el('div','','d-files');for(const id of ids){const d=docs.get(id);if(d)list.append(documentControl(d))}
 if(ids.length>1){const label=el('label',tr('Поиск документов','Find documents'),'d-field'),i=el('input');i.type='search';i.placeholder=tr('Название или слово…','Title or keyword…');i.maxLength=80;
 i.addEventListener('input',()=>{const needle=i.value.trim().toLocaleLowerCase();for(const child of list.children){const d=docs.get(child.dataset.docId);child.hidden=!!needle&&!((d.title+' '+d.body).toLocaleLowerCase().includes(needle))}});label.append(i);box.append(label)}
 box.append(list);return box
}
function goto(i){state.view=i;save();render(true)}
function reconstructionReady(){return !story||typeof window==='undefined'||!window.GTCaseLab||window.GTCaseLab.reportReady(q,key)}
function updateTimer(){
 if(destroyed)return;syncDeadline();const timer=root.querySelector('#detective-cooldown'),submit=root.querySelector('#detective-final-submit'),seconds=normTime();
 const feedback=root.querySelector('#detective-final-feedback');if(feedback&&feedbackText()&&state.attempts)feedback.textContent=tr('Версия пока не подтверждена. ','Theory not confirmed. ')+feedbackText();
 if(timer){timer.hidden=seconds===0;if(seconds)timer.textContent=tr('Повторная попытка через ','Try again in ')+seconds+tr(' с. Улики и прошлые этапы доступны.','s. Evidence and earlier stages remain available.')+(feedbackText()?' · '+feedbackText():'')}
 const proofCount=root.querySelector('#detective-proof-count');if(proofCount)proofCount.textContent=tr('Выбрано: ','Selected: ')+state.proof.length+' / '+q.final.proof.length
 if(submit)submit.disabled=seconds>0||state.completed||!state.choice||state.proof.length!==q.final.proof.length||!reconstructionReady();
}
function render(focus=true){
 if(destroyed)return;clearInterval(interval);root.replaceChildren();root.classList.add('d-game');if(polished){root.classList.add('d18-game');root.dataset.caseId=q.id}else{root.classList.remove('d18-game');delete root.dataset.caseId;}
 const head=el('div','','d-game-head');const level=({easy:tr('ЛЁГКИЙ','EASY'),medium:tr('СРЕДНИЙ','MEDIUM'),hard:tr('СЛОЖНЫЙ','HARD'),impossible:tr('НЕВОЗМОЖНЫЙ','IMPOSSIBLE')})[q.level];
 if(polished){
  const hero=el('div','','d18-hero'),icon=el('span',caseIcon[q.id]||'▧','d18-case-art');icon.setAttribute('aria-hidden','true');
  hero.append(icon,el('p','CASE / '+level+' · '+String(n).padStart(2,'0')+' '+tr(((n,a,b,c)=>{n=Math.abs(Number(n));return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c})(n,"ЭТАП","ЭТАПА","ЭТАПОВ"),n===1?'STAGE':'STAGES'),'d-kicker'),el('h1',q.title),el('p',q.intro,'d-intro'));
  const progress=el('div','','d18-progress'),p=el('progress');p.max=n;p.value=state.solved;p.setAttribute('aria-label',tr('Прогресс расследования','Investigation progress'));
  progress.append(el('strong',state.completed?tr('✓ Дело закрыто','✓ Case closed'):tr('Решено ','Solved ')+state.solved+' / '+n),el('small',currentLabel(state.view)),p);hero.append(progress);
  if(config.exit)hero.append(btn(tr('← Все дела','← All cases'),config.exit,'d-btn d18-back'));head.append(hero,storyIntro());
  const tray=el('div','','d18-tool-tray');if(tools){tray.append(tools.panel(),tools.host())}if(typeof window!=='undefined'&&window.GTCaseLab){const notebook=window.GTCaseLab.notebook(q,locale,state,key,config);if(notebook)tray.append(notebook)}head.append(tray)
 }else{head.append(el('p','CASE / '+level+' · '+state.solved+' / '+n,'d-kicker'),el('h1',q.title),el('p',q.intro,'d-intro'));if(config.exit)head.append(btn(tr('← Все дела','← All cases'),config.exit));if(tools)head.append(tools.panel(),tools.host())}
 root.append(head);
 if(!storage)root.append(el('p',tr('Хранилище недоступно. Эта сессия не восстановится после перезагрузки.','Storage is unavailable. This session cannot resume on reload.'),'d-warning'));
 const layout=el('div','','d-run-grid'),rail=el('aside','','d-side'),main=el('section','','d-main');layout.append(rail,main);root.append(layout);
 let railBody=rail;
 if(polished){const d=el('details','','d18-route');d.open=typeof matchMedia!=='function'||matchMedia('(min-width: 751px)').matches;d.append(el('summary',tr('Маршрут дела','Case route')+' · '+state.solved+'/'+n));railBody=el('div','','d18-stage-list');d.append(railBody);rail.append(d)}else rail.append(el('h2',tr('Маршрут дела','Case route')));
 for(let i=0;i<n;i++){const b=btn(polished?'':String(i+1).padStart(2,'0')+' · '+q.stages[i].title+(i<state.solved?' ✓':''),()=>goto(i),'d-btn d-stage');b.disabled=i>state.solved;b.setAttribute('aria-current',state.view===i?'step':'false');b.dataset.stageIndex=String(i);if(polished){b.dataset.status=i<state.solved?'done':i===state.solved?'open':'locked';const copy=el('span','','d18-stage-copy');copy.append(el('strong',q.stages[i].title),el('small',i<state.solved?tr('✓ Пройдено','✓ Complete'):i===state.solved?tr('Доступно','Available'):tr('Закрыто','Locked')));b.append(el('span',String(i+1).padStart(2,'0'),'d18-step-no'),copy)}railBody.append(b)}
 const fb=btn(tr('Финальный вывод','Final conclusion')+(state.completed?' ✓':''),()=>goto(n),'d-btn d-stage');fb.disabled=state.solved<n;fb.setAttribute('aria-current',state.view===n?'step':'false');fb.dataset.stageIndex='final';if(polished)fb.dataset.status=state.completed?'done':state.solved===n?'open':'locked';railBody.append(fb);
 railBody.append(el('p',tr('Решённые этапы доступны в любое время. Документы можно открывать во время ожидания.','Solved stages are always reviewable. Documents remain available during the cooldown.'),'d-help'));
 const countdown=el('p','','d-cooldown');countdown.id='detective-cooldown';countdown.setAttribute('aria-live','off');countdown.hidden=true;main.append(countdown);
 let heading;
 if(state.view<n){
  const stage=q.stages[state.view],isSolved=state.view<state.solved;
  main.append(el('p',tr('ЗАДАНИЕ ','TASK ')+String(state.view+1).padStart(2,'0')+(polished?' / '+String(n).padStart(2,'0'):''),'d-kicker'));heading=el('h2',stage.title);main.append(heading,el('p',stage.prompt,'d-prompt'));
  if(polished&&isSolved){const done=el('section','','d18-stage-success');done.setAttribute('role','status');done.append(el('p',tr('✓ ЭТАП ПРОЙДЕН','✓ STAGE COMPLETE'),'d-kicker'),el('h3',tr('Разгадка подтверждена','Solution verified')),el('p',tr('Ответ: ','Answer: ')+stage.answer),btn(state.view+1===n?tr('К финальному выводу →','To final conclusion →'):tr('Продолжить расследование →','Continue investigation →'),()=>goto(Math.min(n,state.view+1)),'d-btn d-primary'));done.querySelector('button').id='detective-next-stage';main.append(done)}
  if(story)storyText(main,story.stages[state.view].scene,'d-story-scene');
  const route=tools?.routePanel(stage);if(route)main.append(route);
  const files=stageFiles(stage);main.append(filesBox(files,tr('Документы к заданию','Task documents')));
  const earlier=[...openedFor()].filter(x=>!files.includes(x));if(earlier.length)main.append(filesBox(earlier,tr('Журнал открытых этапов','Evidence notebook'),true));
  if(story)main.append(stageInsight(state.view,isSolved));
  const insightMissing=!!story&&!isSolved&&!state.insights.includes(state.view);
  const checkbox=el('section','','d-answer');if(isSolved){if(!polished)checkbox.append(el('p',tr('✓ Разгадка уже подтверждена. Ответ: ','✓ Solution already verified. Answer: ')+stage.answer,'d-success'),btn(tr('Дальше →','Continue →'),()=>goto(Math.min(n,state.view+1)),'d-btn d-primary'))}
  else{
   const lab=el('label',tr('Твой ответ','Your answer'),'d-field'),input=el('input');input.type='text';input.id='detective-answer';input.autocomplete='off';input.spellcheck=false;input.maxLength=120;lab.append(input);
   const feedback=el('p','','d-feedback');feedback.setAttribute('role','status');
   const verify=()=>{if(insightMissing||(tools&&!tools.canAnswer(stage)))return;if(normal(input.value)&&normal(input.value)===normal(stage.answer)){state.solved=Math.max(state.solved,state.view+1);if(!polished)state.view=state.solved;save();render(true);if(polished){const next=root.querySelector('#detective-next-stage');next?.focus({preventScroll:true});next?.scrollIntoView({block:'center',behavior:'auto'})}}else{feedback.textContent=tr('Ответ не совпал. Проверь документы и попробуй снова.','Answer did not match. Compare documents and try again.');input.focus()}};
   input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();verify()}});const verifyBtn=btn(tr('Проверить разгадку','Verify solution')+' →',verify,'d-btn d-primary');if(tools&&!tools.canAnswer(stage)){verifyBtn.disabled=true;input.disabled=true;checkbox.append(el('p',tr('Сначала выбери маршрут, передай экран нужной роли или открой закрытое досье.','Choose a route, hand off the screen to the active role, or open the sealed file first.'),'iv-help'))}if(insightMissing){verifyBtn.disabled=true;input.disabled=true;checkbox.append(el('p',tr('Сначала сверь дополнительный факт выше.','Establish the additional fact above first.'),'iv-help'))}checkbox.append(lab,verifyBtn,feedback);
   if(tools)checkbox.append(tools.hints(stage));else{const hint=el('details','','d-hint');hint.append(el('summary',tr('Нужна подсказка?','Need a hint?')),el('p',stage.hint));checkbox.append(hint)}
  }if(!isSolved||!polished)main.append(checkbox)
 }else{
  heading=el('h2',tr('Финальный вывод','Final conclusion'));main.append(heading,el('p',q.final.prompt,'d-prompt'));
  if(story&&typeof window!=='undefined'&&window.GTCaseLab){const report=window.GTCaseLab.report(q,locale,state,key,updateTimer);if(report)main.append(report)}
  if(state.completed){main.append(el('div',q.ending,'d-ending'),btn(tr('Начать заново','Start again'),()=>{const deadline=state.deadline;state=defaultRun();state.deadline=deadline;if(tools)tools.reset();window.GTCaseLab?.reset?.(key);save();render(true)}));if(story){const epilogue=el('section','','d-story-epilogue');epilogue.append(el('h3',tr('После расследования','After the investigation')));storyText(epilogue,story.ending);main.append(epilogue)}const next=tools?.ending();if(next)main.append(next);main.append(filesBox([...openedFor()],tr('Все материалы','All evidence'),true))}
  else{
   const options=el('fieldset','','d-final-options');options.append(el('legend',tr('1 / Выбери версию','1 / Choose a theory')));
   for(const [optionIndex,option] of q.final.options.entries()){const label=el('label','','d-final-option'),radio=el('input');radio.type='radio';radio.name='detective-conclusion';radio.value=option.id;radio.checked=state.choice===option.id;radio.addEventListener('change',()=>{state.choice=option.id;save();updateTimer()});label.append(radio);if(polished){const letter=el('span',tr('АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ','ABCDEFGHIJKLMNOPQRSTUVWXYZ')[optionIndex]||String(optionIndex+1),'d18-option-letter');letter.setAttribute('aria-hidden','true');label.append(letter)}label.append(el('span',option.label));options.append(label)}main.append(options);
   const evidence=el('fieldset','','d-final-proof');evidence.append(el('legend',tr('2 / Подтверди версию уликами: ','2 / Justify with evidence: ')+q.final.proof.length));
   const proofCount=el('small','','d-help');proofCount.id='detective-proof-count';evidence.append(proofCount);
   for(const id of openedFor()){const d=docs.get(id),label=el('label','','d-final-option'),check=el('input');check.type='checkbox';check.name='detective-proof';check.value=id;check.checked=state.proof.includes(id);check.addEventListener('change',()=>{if(check.checked){if(state.proof.length>=q.final.proof.length){check.checked=false;return}state.proof.push(id)}else state.proof=state.proof.filter(x=>x!==id);save();updateTimer()});label.append(check);if(polished){const icon=el('span',kindIcon[d.kind]||'▧','d18-proof-symbol');icon.setAttribute('aria-hidden','true');const copy=el('span','','d18-proof-copy');copy.append(el('small',kindTitle[d.kind]||d.kind,'d18-proof-kind'),el('strong',d.title));label.append(icon,copy)}else label.append(el('span',d.title));evidence.append(label)}main.append(evidence);
   const msg=el('p',feedbackText(),'d-feedback');msg.id='detective-final-feedback';msg.setAttribute('role','status');
   const submit=btn(tr('Отправить заключение','Submit conclusion')+' →',()=>{
    syncDeadline();if(normTime()||state.completed||!state.choice||state.proof.length!==q.final.proof.length||!reconstructionReady())return;
    const goodChoice=state.choice===q.final.correct,matchProof=state.proof.length===q.final.proof.length&&q.final.proof.every(x=>state.proof.includes(x));
    if(goodChoice&&matchProof){state.completed=true;state.feedback='';state.failure='';state.failedOption='';save();render(true);return}
    const selected=q.final.options.find(x=>x.id===state.choice);
    state.attempts++;state.deadline=Date.now()+60000;state.failure=goodChoice?'proof':'theory';state.failedOption=state.choice;state.feedback=goodChoice?q.final.evidenceHint:selected.feedback;save();msg.textContent=tr('Версия пока не подтверждена. ','Theory not confirmed. ')+feedbackText();updateTimer()
   },'d-btn d-primary');submit.id='detective-final-submit';main.append(submit,msg,filesBox([...openedFor()],tr('Журнал всех улик','All evidence notebook'),true));
   if(feedbackText()&&state.attempts)msg.textContent=tr('Версия пока не подтверждена. ','Theory not confirmed. ')+feedbackText();
  }
 }
 if(tools)main.append(tools.board());
 if(heading){heading.tabIndex=-1;if(focus)heading.focus({preventScroll:true})}
 updateTimer();interval=setInterval(updateTimer,250)
}
const tools=config.toolsFactory?config.toolsFactory({root,q,locale,config:{...config,archiveUrl:storage?config.archiveUrl:null},key,docs,getRun:()=>state,render,documentControl,opened,el,btn}):null;
const destroy=()=>{destroyed=true;clearInterval(interval);tools?.destroy?.();root.replaceChildren()};
render(false);return {destroy};
}
if(typeof window!=='undefined')window.GTMountDetective=mountDetective;
