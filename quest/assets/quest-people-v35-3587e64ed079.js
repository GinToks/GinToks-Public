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
 const scoped=window.GTScopedCast?.resolved(ctx.id,[...ctx.sources.values()]),candidates=scoped||[...new Set([...ctx.candidates,...Object.keys(people).filter(x=>!['b24','c09'].includes(x))])].map(id=>people[id]).filter(Boolean);
 for(const person of candidates){const id=person.id;if(!person)continue;const mentions=[];
  for(const source of ctx.sources.values()){
   const found=[lang,lang==='ru'?'en':'ru'].find(l=>match(source.bodies[l],person));
   if(found){let body=source.bodies[found];const fragments=body.split(/(?<=[.!?;])\s+(?=[\p{Lu}\d«“])/u).filter(x=>match(x,person));for(const quote of fragments.length?fragments:[body])if(!mentions.some(m=>m.quote===quote))mentions.push({source,quote,quoteLang:found});}
   else if(match(source.title,person)&&source.text&&!mentions.some(m=>m.quote===source.text))mentions.push({source,quote:source.text,quoteLang:lang});
  }
  if(mentions.length)profiles.push({id:'auto:'+id,name:scoped?window.GTScopedCast.name(person,lang,mentions.map(m=>m.source)):person[lang],mentions,manual:false,...(scoped?{portraitKey:person.portraitKey,gender:person.gender}:{})});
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
/* Fictional editorial portraits: never derived from real photographs or unrevealed clues. */
const portraitNames={
 lev:[0,1,1,2,2,0,1],mira:[3,2,0,1,3,1,0],nika:[5,0,3,0,1,2,0],
 lina:[2,1,2,0,1,0,0],daniil:[0,3,1,2,2,2,1],mark:[1,0,3,1,3,1,1],
 nina:[4,3,1,1,2,0,0],lena:[2,2,2,0,0,1,0],ilya:[1,1,0,2,1,0,0],
 sam:[0,4,2,2,3,2,1],vera:[3,1,1,1,0,2,0],stella:[5,2,3,1,2,0,0],
 boris:[0,3,0,2,0,0,1],oleg:[1,2,2,0,3,2,1],rita:[4,1,2,2,1,1,0],
 sonya:[2,3,3,1,2,2,0],lyonya:[1,0,1,0,0,2,0],
};
const faceColors=['#e7b99b','#bc8b67','#d9a77d','#9e715b','#edcbb2','#b77a61'];
const hairColors=['#a24e35','#48322d','#202b30','#8c7764','#d0b287'];
const coatColors=['#6c7375','#315c61','#4c4542','#78483e','#35455c','#7b7655'];
const portraitHash=x=>{let h=2166136261;for(const c of x)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const photoModels=(profile,caseId)=>{
 const id=profile.id.split(':').pop(),h=portraitHash(profile.portraitKey||caseId+':'+id);
 if(caseId==='newyear'&&portraitNames[id])return {p:portraitNames[id],h};
 const p=portraitNames[id]||[h%6,(h>>>3)%5,(h>>>7)%4,(h>>>11)%3,(h>>>15)%6,(h>>>19)%3,profile.gender==='f'?0:(h>>>23)%2];
 return {p:[p[0],p[1],p[2],p[3],(p[4]+h%6)%6,p[5],p[6]],h};
};
function portrait(profile,variant='registry'){
 const {p,h}=photoModels(profile,ctx.id),[hairStyle,hairColor,skinTone,shape,coat,accessory,beard]=p;
 const skin=faceColors[skinTone%faceColors.length],hair=hairColors[hairColor],jacket=coatColors[coat];
 const bg=['#30484a','#4d3e42','#394553','#4d5148','#4c4539'][h%5],face=shape===0?'M43 40Q44 24 61 24Q80 25 80 43L77 61Q72 77 61 79Q49 77 45 63Z':shape===1?'M40 43Q40 24 61 24Q83 24 82 43L79 59Q76 74 61 79Q46 74 43 59Z':'M42 42Q43 24 61 24Q80 24 80 42L77 65L67 77H55L45 65Z';
 const styles=[
 'M42 46L39 35Q40 19 61 18Q82 20 83 35L79 47L76 32Q65 26 47 35Z',
 'M39 46Q32 26 49 19Q76 10 84 36L79 47L75 31L65 32L49 38L45 48Z',
 'M38 43Q33 20 58 16Q84 16 84 41L80 50L74 28Q57 37 40 49Z',
 'M37 39Q36 17 61 15Q86 17 86 41L83 82L74 73L79 45Q64 38 55 27Q48 42 43 47L42 77L34 82Z',
 'M36 40Q34 16 60 15Q88 16 87 42L84 77Q76 83 73 72L79 43Q64 24 55 28L42 47L48 74Q42 85 34 78Z',
 'M37 40Q32 19 52 16Q69 8 85 25L83 48L78 45L75 29Q59 23 43 45Z'
 ];
 const el=E('span','','gtp-portrait'+(variant==='comparison'?' gtp-portrait-comparison':''));el.setAttribute('role','img');
 const cuts=[t('короткая стрижка','cropped hair'),t('волнистая стрижка','wavy hair'),t('зачёсанные волосы','swept hair'),t('длинные прямые волосы','long straight hair'),t('длинные волнистые волосы','long wavy hair'),t('короткая объёмная стрижка','short voluminous hair')],hairLabels=[t('медные','copper'),t('каштановые','brown'),t('тёмные','dark'),t('пепельные','ash'),t('светлые','light')],coatLabels=[t('серый жакет','gray jacket'),t('бирюзовый жакет','teal jacket'),t('коричневый жакет','brown jacket'),t('бордовый жакет','burgundy jacket'),t('синий жакет','blue jacket'),t('оливковый жакет','olive jacket')];
 el.setAttribute('aria-label',[cuts[hairStyle],hairLabels[hairColor],coatLabels[coat],accessory===1?t('очки','glasses'):accessory===2?t('шарф','scarf'):t('без очков и шарфа','no glasses or scarf'),beard?t('борода','beard'):''].filter(Boolean).join(', '));
 const frame=variant==='comparison'?'translate(-7 -6) scale(1.11) rotate(-3 61 68)':'';
 const glasses=accessory===1?'<g fill="none" stroke="#313238" stroke-width="2.1"><rect x="44" y="46" width="14" height="9" rx="3"/><rect x="64" y="46" width="14" height="9" rx="3"/><path d="M58 50h6"/></g>':'';
 const scarf=accessory===2?'<path d="M45 87L76 86L80 95L56 105L43 95Z" fill="#cfa465"/><path d="M67 98L62 119H73L80 95" fill="#a58251"/>':'';
 const facial=beard?'<path d="M44 57Q45 73 61 79Q77 73 78 57L72 66Q62 71 50 65Z" fill="'+hair+'" opacity=".65"/>':'';
 // All SVG markup uses fixed paths and finite editorial palettes, never untrusted source text.
 el.innerHTML='<svg viewBox="0 0 122 128" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="122" height="128" fill="'+bg+'"/><path d="M0 25H122M0 51H122M0 77H122M0 103H122M29 0V128M61 0V128M93 0V128" stroke="#e4dac3" opacity=".09" fill="none"/><circle cx="61" cy="50" r="44" fill="#dacfa6" opacity=".12"/><g transform="'+frame+'"><path d="M2 128V119Q15 95 47 88L51 75H72L76 88Q107 96 120 119V128Z" fill="'+jacket+'" stroke="#151e23" stroke-width="1"/><path d="M51 74L49 90L61 100L73 90L71 74Z" fill="'+skin+'"/><path d="M40 46Q32 45 37 56L44 59M80 46Q90 44 85 56L78 59" fill="'+skin+'" stroke="#49382a" stroke-width=".7"/><path d="'+face+'" fill="'+skin+'" stroke="#503b32" stroke-width=".7"/><path d="M45 42Q54 19 71 28L79 40" fill="'+hair+'" opacity=".45"/><path d="'+styles[hairStyle]+'" fill="'+hair+'" stroke="#221e21" stroke-width=".6"/><path d="M47 46l10 -1M65 45l10 1" stroke="'+hair+'" stroke-width="2" stroke-linecap="round"/><ellipse cx="52" cy="50" rx="2.1" ry="1.7" fill="#25252a"/><ellipse cx="70" cy="50" rx="2.1" ry="1.7" fill="#25252a"/><path d="M61 50L58 60L63 61M54 68Q60 70 68 67" stroke="#69493c" stroke-width="1.15" fill="none" stroke-linecap="round"/>'+facial+glasses+'<path d="M45 89L61 100L76 89L87 99L79 119L61 104L43 119L35 99Z" fill="#e1d5bc" opacity=".13"/>'+scarf+'<path d="M14 128L24 106M98 106L108 128" stroke="#0a1416" opacity=".45" stroke-width="2"/></g><path d="M6 17V6H17M105 6H116V17M6 111V122H17M105 122H116V111" stroke="#ebdfc6" stroke-width="1" opacity=".65" fill="none"/></svg>';
 return el;
}
const comparisonCases=new Set(['newyear','tram17','cinema-signal','field-academy','practice-lab-alibi','deduction-borrowed-voice']);
function comparison(list){
 if(!comparisonCases.has(ctx.id)||list.length<3)return null;
 const choices=list.filter(x=>!x.manual&&!x.id.startsWith('role:')&&!['auto:b24','auto:c09'].includes(x.id)).slice(0,6);if(choices.length<3)return null;
 // Target is selected only among already revealed profiles. This is supplementary,
 // independent image matching, never a hidden clue or a statement of guilt.
 const index=portraitHash(ctx.id+':'+choices.map(x=>x.id).join('|'))%choices.length,target=choices[index],storage=ctx.key+':portrait-compare:'+choices.map(x=>x.id).join(',');
 const box=E('section','','gtp-panel gtp-comparison'),heading=E('h3',t('Сверка фотографий','Photo comparison')),caption=E('p',t('Дополнительная задача · найди совпадение среди уже известных персонажей. Это учебная сверка, не доказательство вины.','Optional task · match the image to a known character. This is a practice comparison, not proof of guilt.'),'gtp-sub');
 const sample=A(E('div','','gtp-comparison-target'),portrait(target,'comparison'),E('span',t('Фрагмент карточки · B','Card fragment · B'),'gtp-photo-label'));
 const grid=E('div','','gtp-photo-options'),feedback=E('p','','gtp-sub gtp-photo-feedback');feedback.setAttribute('role','status');let completed=false;try{completed=localStorage.getItem(storage)==='done'}catch{}
 const answer=p=>{if(completed)return;if(p.id===target.id){completed=true;try{localStorage.setItem(storage,'done')}catch{};feedback.textContent=t('Совпадение! Черты лица и детали совпали.','Match! Facial features and details agree.');grid.querySelectorAll('button').forEach(b=>b.disabled=true);box.dataset.comparisonDone='1';}else feedback.textContent=t('Не совпадает. Сравни причёску, очертания лица и детали внимательнее.','Not a match. Compare hair, facial outline and details more closely.')};
 for(const p of choices){const b=B('',()=>answer(p),'gtp-btn gtp-photo-option');b.append(portrait(p),E('span',p.name));b.disabled=completed;grid.append(b)}
 if(completed){box.dataset.comparisonDone='1';feedback.textContent=t('Сверка завершена.','Comparison completed.')}
 box.append(heading,caption,sample,grid,feedback);return box;
}

/* V9 — supplementary fictional questioning. Every authored response is gated by
   an actually reviewed source; no new statements enter the puzzle state. */
const authoredResponses={
 'newyear/auto:mira':{
  'clue:dispatch/chat': ['Я просила перенос из-за конденсата. Просьба в 23:08 сама по себе не разрешение на передачу.','I requested a transfer because of condensation. The request at 23:08 is not itself a handover authorization.'],
  'clue:dispatch/roster': ['Право попросить о переносе и право разрешить передачу — разные полномочия.','Requesting transfer and authorizing handover are different powers.'],
  'clue:interview/mira':['Я видела капли под стеклом. Мои слова не означают, что я разрешала передачу.','I saw droplets under the glass. My words do not mean I authorized handover.']
 },
 'newyear/auto:lev':{
  'clue:dispatch/chat':['В переписке моё сообщение о получении футляра в 23:16. Это запись получения, не полномочия на передачу.','The chat records my receipt of the case at 23:16. That is a receipt, not handover authority.'],
  'clue:dispatch/roster':['По карточке моя печать относится только к получению. Не путай её с разрешительной печатью.','According to the roster, my seal is for receipt only. Do not mix it up with the authorization seal.'],
  'clue:interview/lev':['В показании есть три отдельные отметки времени. Сверяй их по отдельности, а не как одну.','My statement contains three distinct time marks. Check them individually, not as one.']
 },
 'newyear/auto:nika':{
  'clue:dispatch/roster':['Карточка указывает мои полномочия и номер рабочей печати. Она не устанавливает, что я сделала в каждый момент.','The roster establishes my authority and seal number. It does not establish what I did at every moment.'],
  'clue:interview/nika':['Я разделяю подпись D-31 и своё присутствие у круга. Одно не доказывает другое.','I distinguish signing D-31 from being near the dial. One does not prove the other.']
 },
 'newyear/role:dispatcher':{
  'clue:dispatch/chat':['Подтверждение приёма сообщения не заменяет подпись ответственного лица.','Acknowledging a message does not replace the authorized signature.'],
  'clue:dispatch/roster':['По карточке мои полномочия ограничены приёмом сообщения.','According to the roster, my powers are limited to acknowledging messages.']
 },
 'tram17/auto:mira':{
  'clue:messages/handover-chat':['В переписке у влаги и подписания разные времена: 20:58 и 21:05. Не объединяй их в одно событие.','The chat has separate times for moisture and signing: 20:58 and 21:05. Do not treat them as one event.'],
  'clue:chronology/keeper-interview':['Моё показание различает подпись разрешения и посещение стойки.','My statement distinguishes signing the permit from visiting the checkpoint.']
 },
 'tram17/auto:ilya':{
  'clue:messages/handover-chat':['Снятие крепежа и доставка ящика с инструментами — две записи, с разным временем.','Removing the mount and delivering the tool box are two entries with different times.'],
  'clue:chronology/keeper-interview':['В показании я описал, что видел; склад я не проверял.','My statement describes what I saw; I did not inspect storage.']
 },
 'cinema-signal/auto:stella':{
  'clue:identity/stella-chat':['Пустая D-2 и бирка Q-8 — два отдельных пункта моего сообщения.','The empty D-2 and tag Q-8 are two distinct points in my message.'],
  'clue:rooms/stella-route':['В маршруте я перечисляю места, в которых была, и оговариваю места, куда не заходила.','My route lists places I visited and specifies places I did not enter.'],
  'clue:audit-record/witnesses':['В моей части показаний отмечено время установки Q-8. О шкафе я не свидетельствую.','My part of the testimony records when Q-8 was installed. I do not testify about the cabinet.']
 },
 'cinema-signal/auto:boris':{
  'clue:identity/stella-chat':['В моём сообщении речь о тренировочном предмете. Оно не подтверждает любой другой предмет.','My message refers to the practice item. It does not establish any other item.'],
  'clue:audit-record/witnesses':['В показании я отдельно называю момент сигнала и момент оформления отчёта.','In the statement I distinguish the signal time and the report time.']
 },
 'cinema-signal/auto:oleg':{'clue:audit-record/witnesses':['В моём показании важно сверять идентификатор R-9, место K-09 и время панели вместе.','In my statement, check the R-9 identifier, K-09 location and panel time together.']},
 'field-academy/auto:ilya':{
  'clue:first-brief/dispatch':['Моё сообщение сообщает о шаткой подставке и просьбе переместить эмблему. Оно не описывает саму передачу.','My message reports a wobbling stand and a request to move the badge. It does not describe the actual handover.'],
  'clue:chat-crosscheck/chat':['В моём сообщении подтверждена бирка L-3. Не добавляй к нему сведения из утраченной строки.','My message confirms the L-3 tag. Do not add information from the missing line.']
 },
 'field-academy/auto:lyonya':{'clue:first-brief/dispatch':['В сообщении я подтверждаю получение и направление в мастерскую. Это не независимая запись о прибытии.','The message confirms receipt and destination. It is not an independent arrival record.']},
 'field-academy/auto:sonya':{'clue:chat-crosscheck/chat':['Я указала синий файл для «Луны»; чужой вопрос о красном не превращает его в мой ответ.','I mentioned a blue sleeve for MOON; another person’s question about red is not my reply.']},
 'field-academy/auto:rita':{'clue:moon-verdict/mentor':['В моём сообщении требуется утверждённая карточка. Черновики в него не входят.','My message requires the approved card. It does not include drafts.']}
};
const crosschecks=[
 ['newyear','auto:mira','clue:dispatch/chat','clue:interview/mira','Обе открытые записи упоминают 23:08 и влагу под стеклом. Это совпадение в описании, не самостоятельное разрешение.','Both opened records refer to 23:08 and moisture under the glass. This is a match in the accounts, not an authorization.'],
 ['newyear','auto:lev','clue:dispatch/chat','clue:interview/lev','Переписка и показание совпадают по 23:16 — получению футляра. Дальнейшие отметки нужно сверять отдельно.','The chat and statement agree on 23:16 as receipt of the case. Check later timestamps separately.'],
 ['tram17','auto:mira','clue:messages/handover-chat','clue:chronology/keeper-interview','Обе записи содержат 20:58 (влага) и 21:05 (подпись). Совпадают две отметки, а не полный маршрут.','Both records contain 20:58 (moisture) and 21:05 (signature). Two times agree, not a complete route.'],
 ['tram17','auto:ilya','clue:messages/handover-chat','clue:chronology/keeper-interview','Обе записи называют 21:12 и снятие таблички/крепежа. Это не доказывает последующее прибытие на склад.','Both records name 21:12 and removal of the plate/mount. This does not establish later arrival at storage.'],
 ['cinema-signal','auto:stella','clue:identity/stella-chat','clue:rooms/stella-route','Два уже открытых материала называют 02:03 с D-2 и 02:10 с Q-8. Это совпадение по двум событиям.','Two opened materials name 02:03 with D-2 and 02:10 with Q-8. They agree on two events.'],
 ['cinema-signal','auto:stella','clue:rooms/stella-route','clue:audit-record/witnesses','В обоих материалах звучит Q-8 в 02:10. Ни один из этих двух фрагментов не означает, что Стелла видела шкаф.','Both materials refer to Q-8 at 02:10. Neither implies Stella saw the cabinet.']
];
function sourceChoice(profile){
 const panel=E('section','','gtp-panel gtp-questioning');panel.append(E('h4',t('Предъявить улику','Present a clue')),E('p',t('Выбери уже изученный материал. Ответ — художественная реакция на него; запись расследования не меняется.','Choose a reviewed source. The response is a fictional reaction to it; the investigation record is unchanged.'),'gtp-sub'));
 const sources=[...ctx.sources.values()].filter(s=>s.title&&s.text).slice(0,160);
 if(!sources.length){panel.append(E('p',t('Сначала изучи материал дела.','Review a case source first.'),'gtp-sub'));return panel;}
 const select=E('select');select.setAttribute('aria-label',t('Найденная улика для предъявления','Discovered clue to present'));select.append(E('option',t('Выбрать материал','Choose source')));select.firstChild.value='';
 for(const s of sources){const o=E('option',s.title+(s.stage?' · '+s.stage:''));o.value=s.key;select.append(o)}
 const response=E('div','','gtp-question-response');response.setAttribute('role','status');response.setAttribute('aria-live','polite');response.hidden=true;
 const present=B(t('Показать персонажу','Show to character'),()=>{
  // Recheck the current run's evidence at click time; stale dialog cannot disclose closed materials.
  const actual=context();if(!actual||actual.key!==ctx.key){say(t('Прохождение изменилось. Открой досье заново.','The run changed. Reopen character profiles.'));return;}
  const actualProfiles=autoProfiles(actual),actualProfile=actualProfiles.find(p=>p.id===profile.id),source=actual.sources.get(select.value);if(!source||!actualProfile)return;
  ctx=actual;const direct=actualProfile.mentions.filter(m=>m.source.key===source.key);
  const authored=direct.length?authoredResponses[ctx.id+'/'+profile.id]?.[source.key]:null;
  const general=direct.length?t('Моё имя встречается в этом материале. Проверяй точную цитату и другие открытые источники. Само упоминание не подтверждает вывод.','My name appears in this material. Check the exact quotation and other reviewed sources. A mention alone does not establish the conclusion.'):t('В этом материале нет моего установленного показания. Я не могу подтвердить его содержание по нему одному.','This material contains no established statement from me. I cannot confirm its content from this alone.');
  response.hidden=false;response.replaceChildren(A(E('div','','gtp-question-label'),E('span',profile.name+' · '+t('игровая реакция','fictional reaction')),E('strong',source.title)),E('p',authored?t(...authored):general,'gtp-reaction-dialogue'));
  if(direct.length){response.append(E('p',t('Фрагмент исходного материала:','Excerpt from the original source:'),'gtp-sub'),E('blockquote',direct[0].quote,'gtp-quote'));}
  for(const [caseId,person,a,b,ru,en] of crosschecks){
   if(ctx.id!==caseId||profile.id!==person||![a,b].includes(source.key)||!ctx.sources.has(a)||!ctx.sources.has(b))continue;
   response.append(A(E('article','','gtp-crosscheck'),E('strong',t('Сопоставление открытых источников','Cross-check of opened sources')),E('p',t(ru,en)),E('small',ctx.sources.get(a).title+' ↔ '+ctx.sources.get(b).title)));
  }
  response.append(E('small',t('Дополнительная интерпретация, не новое показание и не доказательство.','Supplementary interpretation, not a new statement or proof.'),'gtp-sub'));
 },'gtp-btn gtp-present');present.disabled=true;
 select.addEventListener('change',()=>{present.disabled=!select.value;response.hidden=true;response.replaceChildren();});
 panel.append(field(t('Выбрать изученную улику','Choose reviewed clue'),select),present,response);return panel;
}
function timeline(profile){
 // Only clock labels visible in exact quotations, not inferred dates or hidden timestamps.
 const marks=s=>[...new Set((s.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g)||[]))];
 const minute=s=>{const [h,m]=s.split(':').map(Number);return h*60+m+(ctx.id==='newyear'&&h<6?1440:0)};
 const rows=profile.mentions.map((m,i)=>({m,i,times:marks(m.quote)}));rows.sort((a,b)=>(a.times.length?minute(a.times[0]):Infinity)-(b.times.length?minute(b.times[0]):Infinity)||a.i-b.i);
 const panel=E('details','','gtp-panel gtp-timeline');panel.append(E('summary',t('Хронология показаний и упоминаний','Timeline of statements and mentions')+' · '+rows.length),E('p',t('Явное время из цитат: по первой отметке; записи без времени — в порядке изученных источников. Часы в разных свидетельствах могут расходиться.','Explicit clock times from quoted material, sorted by the first mark; undated items follow reviewed source order. Different sources may use different clocks.'),'gtp-sub'));
 const list=E('ol','','gtp-timeline-list');
 for(const {m,i,times} of rows){const row=E('li','','gtp-timeline-row');row.append(A(E('div','','gtp-timeline-mark'),E('strong',times.length?times.join(' · '):t('Время не указано','Time not stated')),E('small',m.source.kind)),A(E('div','','gtp-timeline-body'),E('strong',m.source.title),E('small',m.source.stage||t('Изученный материал','Reviewed material')),E('blockquote',m.quote,'gtp-quote')));list.append(row);}
 panel.append(list);return panel;
}

function details(profile){
 const box=E('section','','gtp-panel gtp-details');if(!profile){box.append(E('p',t('Персонажи появятся автоматически, когда встретишь их в сюжете или уликах.','Characters appear automatically as you encounter them in the story or clues.'),'gtp-sub gt-polish-empty'));return box}
 box.append(A(E('div','','gtp-profile-head'),portrait(profile),A(E('div'),E('h3',profile.name),E('span',t('Художественный портрет · не улика','Illustrative portrait · not evidence'),'gtp-photo-label'))),E('p',profile.manual?t('Личная запись пользователя · не проверенная идентификация','Personal user entry · not verified identification'):t('Имя встретилось в открытых материалах. Цитаты переданы дословно и могут содержать слухи или ошибочные версии. Упоминание не доказывает вину.','The name occurs in reviewed material. Quotations are exact and may contain rumours or mistaken theories. A mention does not establish guilt.'),'gtp-sub'));
 if(profile.manual&&profile.note)box.append(E('p',profile.note,'gtp-note'));
 if(!profile.manual&&profile.mentions.length)box.append(sourceChoice(profile),timeline(profile));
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
 for(const p of list){const b=B('',()=>{selected=p.id;drawDetail();const heading=detail.querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});if(matchMedia('(max-width:650px)').matches){const header=modal.querySelector('.gtp-head');modal.scrollTo({top:modal.scrollTop+detail.getBoundingClientRect().top-modal.getBoundingClientRect().top-(header?.offsetHeight||60)-8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}}});b.dataset.gtpPerson=p.id;b.setAttribute('aria-pressed',String(p.id===selected));b.append(portrait(p),A(E('div'),E('strong',p.name),E('small',p.manual?t('Личная запись','Personal note'):t('Источников: ','Sources: ')+p.mentions.length)));nav.append(b)}
 if(!list.length)nav.append(E('p',t('Пока пусто','Empty for now'),'gtp-sub gt-polish-empty'));layout.append(nav,detail);drawDetail();body.append(layout);const cmp=comparison(list);if(cmp){const fold=E('details','','gtp-photo-fold');fold.append(E('summary',t('Сверка фотографий · дополнительная задача','Photo comparison · optional task')),cmp);body.insertBefore(fold,layout);}if(personal?.manual.length){const archive=E('details');archive.append(E('summary',t('Прежние личные записи','Previous personal notes')));for(const m of personal.manual){const card=E('article','','gtp-source');card.append(E('h4',m.name),E('p',m.note,'gtp-note'));archive.append(card)}body.append(archive)}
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
