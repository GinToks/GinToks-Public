(()=>{'use strict';
const oldRoot=document.getElementById('quest-root'),newRoot=document.getElementById('gtnc-root'),root=oldRoot||newRoot;if(!root||typeof HTMLDialogElement==='undefined')return;
const lang=document.documentElement.lang==='ru'?'ru':'en',t=(ru,en)=>lang==='ru'?ru:en,txt=x=>typeof x?.[lang]==='string'?x[lang]:'';
const oldPrefix='gintoks-quest-official-v24:',newPrefix='gintoks-quest-new-dossier-v28:',prefix='gintoks-quest-people-v28.2:';
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const B=(text,fn,cls='gtp-btn')=>{const b=E('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
const A=(e,...nodes)=>{e.append(...nodes);return e},field=(label,control)=>A(E('label',label,'gtp-field'),control);
/* Editorial name index: aliases ONLY. No prewritten facts, relationships,
   secret titles, culprit flags or other answers are encoded in this index. */
const P=(id,ru,en,ruForms=[],enForms=[])=>({id,ru,en,forms:[...new Set([ru,en,en.toUpperCase(),...ruForms,...enForms])]});
const people={
 mira:P('mira','Мира','Mira',['Миры','Мире','Миру','Мирой','Мирою']),
 nika:P('nika','Ника','Nika',['Ники','Нике','Нику','Никой']),
 lev:P('lev','Лев','Lev',['Льва','Льву','Львом','Льве']),
 lina:P('lina','Лина','Lina',['Лины','Лине','Лину','Линой']),
 daniil:P('daniil','Даниил','Daniil',['Даниила','Даниилу','Даниилом','Данииле']),
 mark:P('mark','Марк','Mark',['Марка','Марку','Марком','Марке']),
 nina:P('nina','Нина','Nina',['Нины','Нине','Нину','Ниной']),
 lena:P('lena','Лена','Lena',['Лены','Лене','Лену','Леной']),
 ilya:P('ilya','Илья','Ilya',['Ильи','Илье','Илью','Ильёй','Ильей'],['Ilia']),
 sam:P('sam','Сэм','Sam',['Сэма','Сэму','Сэмом','Сэме']),
 vera:P('vera','Вера','Vera',['Веры','Вере','Веру','Верой']),
 stella:P('stella','Стелла','Stella',['Стеллы','Стелле','Стеллу','Стеллой']),
 boris:P('boris','Борис','Boris',['Бориса','Борису','Борисом','Борисе']),
 oleg:P('oleg','Олег','Oleg',['Олега','Олегу','Олегом','Олеге']),
 rita:P('rita','Рита','Rita',['Риты','Рите','Риту','Ритой']),
 sonya:P('sonya','Соня','Sonya',['Сони','Соне','Соню','Соней'],['Sonia']),
 lyonya:P('lyonya','Лёня','Lyonya',['Лёни','Лёне','Лёню','Лёней','Леня','Лени','Лене','Леню','Леней'],['Lenya','Leonya']),
 pavel:P('pavel','Павел','Pavel',['Павла','Павлу','Павлом','Павле']),
 anton:P('anton','Антон','Anton',['Антона','Антону','Антоном','Антоне']),
 lida:P('lida','Лида','Lida',['Лиды','Лиде','Лиду','Лидой']),
 lera:P('lera','Лера','Lera',['Леры','Лере','Леру','Лерой']),
 anna:P('anna','Анна','Anna',['Анны','Анне','Анну','Анной']),
 marina:P('marina','Марина','Marina',['Марины','Марине','Марину','Мариной']),
 roman:P('roman','Роман','Roman',['Романа','Роману','Романом','Романе']),
 sasha:P('sasha','Саша','Sasha',['Саши','Саше','Сашу','Сашей']),
 mila:P('mila','Мила','Mila',['Милы','Миле','Милу','Милой']),
 kirill:P('kirill','Кирилл','Kirill',['Кирилла','Кириллу','Кириллом','Кирилле']),
 renat:P('renat','Ренат','Renat',['Рената','Ренату','Ренатом','Ренате']),
 gleb:P('gleb','Глеб','Gleb',['Глеба','Глебу','Глебом','Глебе']),
 irina:P('irina','Ирина','Irina',['Ирины','Ирине','Ирину','Ириной']),
 sofia:P('sofia','София','Sofia',['Софии','Софию','Софией','Софье'],['Sophia']),
 b24:P('b24','B24','B24',['В24']),
 c09:P('c09','C09','C09',['С09'])
};
const official={
 newyear:['mira','nika','lev'],lantern:['lina'],hotel:['b24','c09'],atlas:[],blackarchive:[],
 'postcard-case':['daniil','mark','nina','lena'],'night-fund':['lena','nina','mark'],'night-clock':['lena','nina'],'night-letter':['lena','mark','nina'],
 tram17:['mira','ilya','sam'],'cinema-signal':['vera','stella','boris','oleg'],'field-academy':['rita','sonya','ilya','lyonya']
};
const modern={
 'archive-lunar-map':['pavel','vera','lida','anton'],'panorama-night-relief':[],
 'deduction-borrowed-voice':['mark','anna','lera','ilya'],'digital-museum-archive':[],
 'living-watercolor':['vera','ilya','marina','oleg'],'team-greenhouse':[],
 'choices-two-notices':['nina','roman','oleg','sasha'],'city-silent-bell':['pavel','vera','mira','lida'],
 'city-empty-platform':['pavel','vera','mira','lida','anton'],'corrupt-double-shadow':[],'forensics-glass-mark':[],
 'practice-lab-alibi':['vera','lev','mira']
};
const flagship=['pavel','vera','lina','oleg','mark','anton'];
// Exact Unicode token match, never a case-insensitive substring. English
// "Mark the ..." as an imperative is not a person. Possessive forms are OK.
const quoteEscape=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function match(text,p){
 if(!text)return false;
 const re=new RegExp('(^|[^\\p{L}\\p{N}_])('+p.forms.map(quoteEscape).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\p{N}_])','gu');
 for(const hit of text.matchAll(re)){
  const token=hit[2],end=hit.index+hit[0].length;
  if(token==='Mark'&&/^\s+(?:the|this|that|all|both|each|a|an|two|one|your)\b/i.test(text.slice(end)))continue;
  // C09 in a generic code list is not an inferred character. The nearby
  // document itself must describe a person/staff/reception context.
  if(p.id==='c09'&&!/(?:person|staff|reception|сотрудник|человек|администратор|стойк)/i.test(text))continue;
  if(p.id==='b24'&&!/(?:person|staff|archivist|recipient|архивист|сотрудник|принима|человек)/i.test(text))continue;
  return true;
 }
 return false;
}
function context(){
 try{
  if(oldRoot){
   const game=root.querySelector('.q24-game[data-case-id]');if(!game)return null;
   const id=game.dataset.caseId,c=window.GTCaseData24?.find(x=>x.id===id);if(!c)return null;
   const raw=localStorage.getItem(oldPrefix+id);if(!raw||raw.length>1000000)return null;
   const run=window.GTCaseCore24.validateRun(c,JSON.parse(raw));if(game.dataset.phase!==run.phase)return null;
   const sources=new Map();
   const scan=(stage,ids)=>{for(const eid of ids){const e=stage?.evidence.find(x=>x.id===eid);if(!e)continue;const key='clue:'+stage.id+'/'+eid;const bodies={ru:typeof e.body?.ru==='string'?e.body.ru:'',en:typeof e.body?.en==='string'?e.body.en:''};sources.set(key,{key,title:txt(e.title),text:bodies[lang],bodies,kind:t('Открытая улика','Opened clue'),stage:txt(stage.title)});}};
   for(const r of run.results)scan(c.stages.find(s=>s.id===r.stageId),r.opened);if(run.phase==='playing')scan(c.stages[run.index],run.opened);
   return {id,key:prefix+'official:'+id+':'+run.runId,sourceKey:oldPrefix+id,raw,sources,title:txt(c.title),candidates:official[id]||[],modern:false};
  }
  if(!root.querySelector('.gtnc-game-header'))return null;
  const id=new URLSearchParams(location.search).get('case'),c=window.GTNewCaseModules?.find(x=>x.id===id);if(!c)return null;
  const raw=localStorage.getItem(newPrefix+id);if(!raw||raw.length>250000)return null;
  const r=JSON.parse(raw);
  if(!r||r.v!==1||r.id!==id||!Number.isSafeInteger(r.started)||r.started<0||!Number.isInteger(r.index)||r.index<0||r.index>c.stages.length||!['stage','passed','finished'].includes(r.phase)||!Array.isArray(r.results)||r.results.length>c.stages.length||r.results.length!==(r.phase==='passed'?r.index+1:r.index)||(r.phase==='finished')!==(r.index===c.stages.length)||!r.results.every(x=>typeof x==='string'&&x.length<1500)||!Array.isArray(r.events)||r.events.length>80||!r.events.every(x=>typeof x==='string'&&x.length<1500))return null;
  const sources=new Map();
  for(let i=0;i<r.results.length;i++){const key='result:'+i;const result=r.results[i];if(result)sources.set(key,{key,title:txt(c.stages[i].title),text:result,bodies:{[lang]:result},kind:t('Подтверждённый итог этапа','Verified stage result'),stage:''});}
  for(const event of r.events){if(!event)continue;const key='event:'+event;sources.set(key,{key,title:t('Запись журнала','Log entry'),text:event,bodies:{[lang]:event},kind:t('Записанное событие (не доказательство)','Recorded event (not proof)'),stage:''});}
  // Exact engine discovery contract: stageIndex:item.id, title, body, stage.
  // Validate all explicit fields; never read unknown fields or raw stage memory.
  if(Array.isArray(r.findings)&&r.findings.length<=120)for(const f of r.findings){
   if(!f||typeof f!=='object'||Array.isArray(f)||!Number.isInteger(f.stage)||f.stage<0||f.stage>=c.stages.length||f.stage>r.index||typeof f.id!=='string'||!new RegExp('^'+f.stage+':[a-z0-9-]{1,60}$','i').test(f.id)||typeof f.title!=='string'||f.title.length>=1500||typeof f.body!=='string'||!f.body||f.body.length>=1500)continue;
   const key='finding:'+f.id;sources.set(key,{key,title:f.title,text:f.body,bodies:{[lang]:f.body},kind:t('Открытый материал','Discovered material'),stage:txt(c.stages[f.stage].title)});
  }
  return {id,key:prefix+'dossier:'+id+':'+r.started,sourceKey:newPrefix+id,raw,sources,title:txt(c.title),candidates:modern[id]??(id.startsWith('practice-dialogue-')?['mila','nina','sasha','kirill']:id.startsWith('practice-deduction-')?['mila','renat','sofia']:id.startsWith('flagship-')?flagship:[]),modern:true};
 }catch{return null;}
}
function autoProfiles(ctx){
 for(const f of window.GTInvestigationJournal?.sources()||[]){if(!f.body||!f.title)continue;const key='journal:'+f.id;if(!ctx.sources.has(key)&&![...ctx.sources.values()].some(s=>s.bodies?.[f.lang]===f.body))ctx.sources.set(key,{key,title:f.title,text:f.body,bodies:{[f.lang]:f.body},kind:t('Изученный материал','Reviewed material'),stage:''});}
 const profiles=[];
 const candidates=[...new Set([...ctx.candidates,...Object.keys(people).filter(x=>!['b24','c09'].includes(x))])];
 for(const id of candidates){const person=people[id];if(!person)continue;const mentions=[];
  for(const source of ctx.sources.values()){
   const found=[lang,lang==='ru'?'en':'ru'].find(l=>match(source.bodies[l],person));
   if(found){let body=source.bodies[found];const fragments=body.split(/(?<=[.!?;])\s+(?=[\p{Lu}\d«“])/u).filter(x=>match(x,person));for(const quote of fragments.length?fragments:[body])if(!mentions.some(m=>m.quote===quote))mentions.push({source,quote,quoteLang:found});}
   else if(match(source.title,person)&&source.text&&!mentions.some(m=>m.quote===source.text))mentions.push({source,quote:source.text,quoteLang:lang});
  }
  if(mentions.length)profiles.push({id:'auto:'+id,name:person[lang],mentions,manual:false});
 }
 // The user may meet a witness who is identified by role rather than
 // by name. Register only explicit speakers or titled witness documents.
 const roles={
  newyear:[['dispatcher','Диспетчер','Dispatcher',/(?:диспетчер|dispatcher)\s*:/iu],['musician','Музыкант','Musician',/(?:случайный свидетель: музыкант|chance witness: musician|witness: musician|musician:)/iu]],
  lantern:[['volunteer','Волонтёр','Volunteer',/(?:сообщение волонтёра|volunteer.?s message|volunteer message|волонтёр\s*:)/iu],['attendant','Дежурный','Attendant',/(?:показание дежурного|attendant.?s statement|attendant statement|дежурный\s*:)/iu],['cleaner','Уборщик','Cleaner',/(?:разговора уборщика|cleaner.?s conversation|cleaner conversation)/iu]],
  hotel:[['laundry','Сотрудник прачечной','Laundry staff member',/(?:память сотрудника прачечной|laundry staff|laundry worker)/iu]],
  atlas:[['operator','Оператор','Operator',/(?:показание оператора|operator.?s statement|operator statement)/iu],['trainee','Стажёр','Trainee',/(?:рекомендация стажёра|trainee.?s recommendation|trainee recommendation)/iu]],
  blackarchive:[['auditor','Аудитор','Auditor',/(?:правка аудитора|auditor.?s edit|auditor.?s revision)/iu],['keeper','Хранитель','Keeper',/(?:свидетельство хранителя|keeper.?s testimony|keeper.?s statement)/iu]],
  'field-academy':[['volunteer','Волонтёр','Volunteer',/(?:записка волонтёра|наблюдение волонтёра|что говорил волонтёр|volunteer.?s note|volunteer.?s observation|volunteer said)/iu],['mentor','Наставница','Mentor',/(?:сообщение наставницы|mentor.?s message|mentor message)/iu]]
 };
 for(const [id,ru,en,re] of roles[ctx.id]||[]){const mentions=[];for(const source of ctx.sources.values()){if(!re.test(source.title)&&!re.test(source.text))continue;const quote=source.text;if(quote&&!mentions.some(m=>m.quote===quote))mentions.push({source,quote,quoteLang:lang})}if(mentions.length)profiles.push({id:'role:'+id,name:t(ru,en),mentions,manual:false})}
 return profiles;
}
const empty=()=>({version:1,manual:[]});
function parse(raw){
 if(raw===null)return empty();if(raw.length>150000)throw Error('size');
 const o=JSON.parse(raw);if(!o||o.version!==1||!Array.isArray(o.manual)||o.manual.length>100||!o.manual.every(m=>m&&typeof m.id==='string'&&m.id.length<100&&typeof m.name==='string'&&m.name.length>0&&m.name.length<=100&&typeof m.source==='string'&&m.source.length<1600&&typeof m.note==='string'&&m.note.length<=1200)||new Set(o.manual.map(m=>m.id)).size!==o.manual.length)throw Error('shape');return o;
}
let modal=null,body=null,status=null,ctx=null,rawPersonal=null,personal=null,selected='',editing='',returnFocus=null;
const uuid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
function save(next){
 const now=context();if(!now||now.key!==ctx?.key){say(t('Прохождение изменилось. Открой досье заново.','The run changed. Reopen character profiles.'));return false;}
 try{if(localStorage.getItem(ctx.key)!==rawPersonal){say(t('Записи изменились в другой вкладке. Открой досье заново.','Notes changed in another tab. Reopen character profiles.'));return false;}
  const raw=JSON.stringify(next);parse(raw);localStorage.setItem(ctx.key,raw);ctx=now;rawPersonal=raw;personal=JSON.parse(raw);return true;
 }catch{say(t('Не удалось сохранить личную запись.','Could not save your personal entry.'));return false}
}
function say(s){if(status)status.textContent=s}
function profiles(){return autoProfiles(ctx).sort((a,b)=>a.name.localeCompare(b.name,lang))}
function details(profile){
 const box=E('section','','gtp-panel gtp-details');if(!profile){box.append(E('p',t('Персонажи появятся автоматически, когда встретишь их в сюжете или уликах.','Characters appear automatically as you encounter them in the story or clues.'),'gtp-sub gt-polish-empty'));return box}
 box.append(E('h3',profile.name),E('p',profile.manual?t('Личная запись пользователя · не проверенная идентификация','Personal user entry · not verified identification'):t('Имя встретилось в открытых материалах. Цитаты переданы дословно и могут содержать слухи или ошибочные версии. Упоминание не доказывает вину.','The name occurs in reviewed material. Quotations are exact and may contain rumours or mistaken theories. A mention does not establish guilt.'),'gtp-sub'));
 if(profile.manual&&profile.note)box.append(E('p',profile.note,'gtp-note'));
 for(const m of profile.mentions){const card=E('article','','gtp-source');card.append(E('p',m.source.kind,'gtp-sub'),E('h4',m.source.title));if(m.source.stage)card.append(E('small',m.source.stage));if(m.quoteLang!==lang)card.append(E('small',t('Цитата на языке источника','Quote in the source language')));card.append(E('blockquote',m.quote,'gtp-quote'));box.append(card);}
 if(!profile.mentions.length)box.append(E('p',t('Источник больше недоступен в текущем журнале. Личная запись сохранена.','Source is no longer available in the current log. Personal note is retained.'),'gtp-sub'));
 if(profile.manual)box.append(A(E('div','','gtp-actions'),B(t('Править','Edit'),()=>{editing=profile.id;render();body.querySelector('.gtp-form input')?.focus();}),B(t('Удалить','Delete'),()=>{if(confirm(t('Удалить личную запись?','Delete this personal entry?'))&&save({version:1,manual:personal.manual.filter(x=>x.id!==profile.id)})){selected='';editing='';render();say(t('Удалено.','Deleted.'));}})));
 return box;
}
function render(){
 body.replaceChildren();const list=profiles();if(!list.some(p=>p.id===selected))selected=list[0]?.id||'';
 body.append(E('p',ctx.modern?t('Персонажи и новые сведения появляются сами по ходу расследования. Только уже изученные материалы.','Characters and new facts appear automatically as the investigation unfolds. Only reviewed materials are used.'):t('Персонажи и сведения о них появляются сами по ходу расследования. Ничего добавлять вручную не нужно.','Characters and their facts appear automatically during the investigation. No manual entries needed.'),'gtp-sub'));
 const layout=E('div','','gtp-layout'),nav=E('nav','','gtp-panel gtp-list');nav.setAttribute('aria-label',t('Персонажи','Characters'));nav.append(E('h3',t('Персонажи','Characters')+' · '+list.length));
 const detail=E('div','','gtp-detail-area');const drawDetail=()=>{detail.replaceChildren(details(list.find(x=>x.id===selected)));for(const b of nav.querySelectorAll('button[data-gtp-person]'))b.setAttribute('aria-pressed',String(b.dataset.gtpPerson===selected));};
 for(const p of list){const b=B('',()=>{selected=p.id;drawDetail();const heading=detail.querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}});b.dataset.gtpPerson=p.id;b.setAttribute('aria-pressed',String(p.id===selected));b.append(E('strong',p.name),E('small',p.manual?t('Личная запись','Personal note'):t('Источников: ','Sources: ')+p.mentions.length));nav.append(b)}
 if(!list.length)nav.append(E('p',t('Пока пусто','Empty for now'),'gtp-sub gt-polish-empty'));layout.append(nav,detail);drawDetail();body.append(layout);if(personal?.manual.length){const archive=E('details');archive.append(E('summary',t('Прежние личные записи','Previous personal notes')));for(const m of personal.manual){const card=E('article','','gtp-source');card.append(E('h4',m.name),E('p',m.note,'gtp-note'));archive.append(card)}body.append(archive)}
}
function open(){
 ctx=context();if(!ctx)return;
 try{rawPersonal=localStorage.getItem(ctx.key);personal=parse(rawPersonal)}catch{personal=null}
 selected='';editing='';returnFocus=document.activeElement;
 if(!modal){modal=E('dialog','','gtp-dialog');modal.setAttribute('aria-labelledby','gtp-title');const title=E('h2',t('Досье персонажей','Character profiles'));title.id='gtp-title';const close=B('×',()=>modal.close());close.setAttribute('aria-label',t('Закрыть досье','Close profiles'));status=E('div','','gtp-status');status.setAttribute('role','status');body=E('div','','gtp-body');modal.append(A(E('header','','gtp-head'),title,close),status,body);document.body.append(modal);modal.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else root.querySelector('.gt-people-open')?.focus({preventScroll:true})})}
 modal.querySelector('#gtp-title').textContent=t('Досье персонажей','Character profiles')+' · '+ctx.title;say('');
 render();if(!modal.open)modal.showModal();
}
function mount(){
 const header=root.querySelector(oldRoot?'.q24-game[data-case-id] .q24-game-header':'.gtnc-game-header');
 if(!header){if(modal?.open)modal.close();return;}
 if(header.querySelector('.gt-people-open'))return;
 if(newRoot&&!context())return;header.append(B(t('Персонажи','Characters'),open,(oldRoot?'q24-btn':'gtnc-btn')+' gt-people-open'));
}
new MutationObserver(mount).observe(root,{childList:true,subtree:true});mount();
window.addEventListener('storage',e=>{if(!modal?.open||!ctx)return;if(e.key===ctx.key)say(t('Личные записи изменились в другой вкладке. Открой заново.','Personal entries changed in another tab. Reopen.'));if(e.key===ctx.sourceKey){const actual=context();if(!actual||actual.key!==ctx.key)modal.close();else{ctx=actual;render();say(t('Новые материалы учтены.','New material included.'));}}});
window.GTQuestPeopleFacts=()=>{const c=context();if(!c)return {people:0,facts:0};const list=autoProfiles(c);return {people:list.length,facts:list.reduce((n,p)=>n+p.mentions.length,0)}};
document.addEventListener('gtj:discovery',()=>{if(!modal?.open||!ctx)return;const now=context();if(!now||now.key!==ctx.key)return;ctx=now;render();});
})();
