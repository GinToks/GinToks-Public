(()=>{'use strict';
const root=document.querySelector('#gtnc-root,#quest-root');if(!root)return;
const lang=document.documentElement.lang==='en'?'en':'ru',ru=lang==='ru',tr=(a,b)=>ru?a:b,L=(x)=>x?.[lang]||'';
const P='gintoks-quest-new-dossier-v28:',O='gintoks-quest-official-v24:';
const bureau=['universe-silent-pier','universe-glass-room','universe-last-edition'],city=['city-silent-bell','city-empty-platform','city-lost-departure'],ward=['hidden-ward-night-shift','hidden-ward-impossible-route','hidden-ward-threshold','mystic-mist-bell','mystic-mirror-ward','mystic-missing-hour'];
const crime=['crime-shadow-ledger','crime-shadow-testimony'],cross=['cross-press-imprint','cross-third-bell'];
const night=['night-fund','night-clock','night-letter'];
const group=id=>night.includes(id)?'night':cross.includes(id)?'cross':crime.includes(id)?'crime':bureau.includes(id)?'bureau':city.includes(id)?'city':ward.includes(id)||id.startsWith('mystic-')?'ward':id;
const M=(id,kind,scope,ru,en,pattern)=>({id,kind,scope,ru,en,pattern:new RegExp('(^|[^\\p{L}\\p{N}])(?:'+pattern+')(?![\\p{L}\\p{N}])','iu')});
const rec=[
 M('bureau','org',['bureau','ward'],'Бюро «Северный Контур»','Northern Circuit Bureau','Северн(?:ый|ого|ому|ым|ом) Контур(?:а|у|ом|е)?|Northern Circuit(?: Bureau)?'),
 M('brass','place',['bureau','ward','crime','cross'],'Латунная гавань','Brass Harbor','Латунн(?:ая|ой|ую) гаван(?:ь|и)|Brass Harbor'),
 M('north-quay','place',['city','cross'],'Северная пристань','North Quay','Северн(?:ая|ой|ую) пристан(?:ь|и)|North Quay'),
 M('commission','org',['city'],'Муниципальная комиссия','Municipal commission','муниципальн(?:ая|ой|ую) комисси(?:я|и|ю)|municipal commission'),
 M('mira','person',['bureau','city','newyear','tram17'],'Мира','Mira','Мира|Миры|Мире|Миру|Мирой|Mira'),
 M('lev','person',['bureau','newyear'],'Лев','Lev','Лев|Льва|Льву|Львом|Льве|Lev'),
 M('anna','person',['bureau'],'Анна','Anna','Анна|Анны|Анне|Анну|Анной|Anna'),
 M('pavel','person',['bureau','city'],'Павел','Pavel','Павел|Павла|Павлу|Павлом|Павле|Pavel'),
 M('mark','person',['bureau','ward','night','postcard-case'],'Марк','Mark','Марк|Марка|Марку|Марком|Марке|Mark(?=\\s*(?:[’\u0027]s|:|from|of|has|requests?|sent|directs?|remains|provided|forwarded|attaches|received|asks|greets|wrote|says|said|confirmed))'),
 M('vera','person',['bureau','city','cross','cinema-signal'],'Вера','Vera','Вера|Веры|Вере|Веру|Верой|Vera'),
 M('anton','person',['city'],'Антон','Anton','Антон|Антона|Антону|Антоном|Антоне|Anton'),
 M('lida','person',['city'],'Лида','Lida','Лида|Лиды|Лиде|Лиду|Лидой|Lida'),
 M('irina','person',['ward'],'Ирина','Irina','Ирина|Ирины|Ирине|Ирину|Ириной|Irina'),
 M('lada','person',['ward'],'Лада','Lada','Лада|Лады|Ладе|Ладу|Ладой|Lada'),
 M('elena-lanskaya','person',['city'],'Елена Ланская','Elena Lanskaya','Елен(?:а|ы|е|у|ой) Ланск(?:ая|ой|ую)|Elena Lanskaya|Елена|Elena'),
 M('timur-belyaev','person',['city'],'Тимур Беляев','Timur Belyaev','Тимур(?:а|у|ом|е)? Беляев(?:а|у|ым|е)?|Timur Belyaev|Тимур|Timur'),
 M('nina-roshchina','person',['city'],'Нина Рощина','Nina Roshchina','Нин(?:а|ы|е|у|ой) Рощин(?:а|ой|у|е)|Nina Roshchina'),
 M('lost-property','place',['city'],'Бюро находок','Lost Property office','бюро находок|lost property'),
 M('nika','person',['newyear'],'Ника','Nika','Ника|Ники|Нике|Нику|Никой|Nika'),
 M('lina-old','person',['lantern'],'Лина','Lina','Лина|Лины|Лине|Лину|Линой|Lina'),
 M('daniil','person',['postcard-case'],'Даниил','Daniil','Даниил|Даниила|Даниилу|Даниилом|Daniil'),
 M('lena','person',['night','postcard-case'],'Лена','Lena','Лена|Лены|Лене|Лену|Леной|Lena'),
 M('nina-old','person',['night','postcard-case'],'Нина','Nina','Нина|Нины|Нине|Нину|Ниной|Nina'),
 M('ilya-old','person',['tram17','field-academy'],'Илья','Ilya','Илья|Ильи|Илье|Илью|Ильём|Ilya'),
 M('sam','person',['tram17'],'Сэм','Sam','Сэм|Сэма|Сэму|Сэмом|Sam'),
 M('stella','person',['cinema-signal'],'Стелла','Stella','Стелла|Стеллы|Стелле|Стеллу|Stella'),
 M('boris','person',['cinema-signal'],'Борис','Boris','Борис|Бориса|Борису|Борисом|Boris'),
 M('oleg','person',['cinema-signal'],'Олег','Oleg','Олег|Олега|Олегу|Олегом|Oleg'),
 M('rita','person',['field-academy'],'Рита','Rita','Рита|Риты|Рите|Риту|Ритой|Rita'),
 M('sonya','person',['field-academy'],'Соня','Sonya','Соня|Сони|Соне|Соню|Sonya'),
 M('lyonya','person',['field-academy'],'Лёня','Lyonya','Л[её]ня|Л[её]ни|Л[её]не|Л[её]ню|Lyonya|Lenya'),
 M('metel','org',['newyear'],'Архив «Метель»','METEL archive','МЕТЕЛЬ|METEL'),
 M('greenhouse','place',['newyear'],'Оранжерея','Greenhouse','оранжере(?:я|и|е|ю)|greenhouse'),
 M('vetrov','person',['crime'],'Илья Ветров','Ilya Vetrov','Ветров(?:а|у|ым|е)?|Vetrov'),
 M('anya','person',['crime'],'Аня','Anya','Аня|Ани|Ане|Аню|Аней|Anya'),
 M('roman','person',['crime'],'Роман','Roman','Роман|Романа|Роману|Романом|Романе|Roman'),
 M('nikita','person',['crime'],'Никита','Nikita','Никита|Никиты|Никите|Никиту|Никитой|Nikita'),
 M('lina','person',['crime'],'Лина','Lina','Лина|Лины|Лине|Лину|Линой|Lina'),
 M('library','place',['crime'],'Городская библиотека','City library','городск(?:ая|ой|ую) библиотек(?:а|и|у|е)|city library'),
 M('reading-room','place',['crime'],'Читальный зал','Reading room','читальн(?:ый|ого|ому|ом) зал(?:а|е)?|reading.room'),
 M('pier','place',['bureau'],'Причал C-3','Pier C-3','причал[аеу]?(?:\\s+C-3)|pier\\s+C-3|сектор C-3|Sector C-3'),
 M('dispatch','place',['bureau'],'Диспетчерская','Dispatch office','диспетчерск(?:ая|ой|ую)|dispatch office|dispatch desk|dispatch route pocket'),
 M('dry','place',['bureau'],'Сухая кладовая','Dry store','сух(?:ая|ой|ую) кладов(?:ая|ой|ую)|dry.store'),
 M('archive-b','place',['bureau'],'Архив бюро','Bureau archive','архив(?:е|а)? бюро|bureau archive'),
 M('museum','place',['bureau'],'Музей · витрина №7','Museum · display case No. 7','витрин(?:а|е|ы|у) №7|display case No\\. 7'),
 M('hall','place',['city'],'Ратуша','Town Hall','Ратуш(?:а|е|и|у)|Town Hall'),
 M('tower','place',['city'],'Часовая башня','Clock Tower','часов(?:ая|ой|ую) башн(?:я|и|ю)|Clock Tower'),
 M('station','place',['city','cross'],'Вокзал','Station','вокзал[аеу]?|station'),
 M('bridge','place',['city'],'Северный мост','North Bridge','Северн(?:ый|ого|ому|ым|ом) мост(?:а|у|ом|е)?|North Bridge'),
 M('quay','place',['city'],'Старая пристань','Old Quay','Стар(?:ая|ой|ую) пристан(?:ь|и)|Old Quay'),
 M('maple','place',['ward'],'Кленовая улица','Maple Street','Кленов(?:ая|ой|ую) улиц(?:а|е|ы|у)|Maple Street'),
 M('twilight','place',['ward'],'Сумеречный квартал','Twilight Ward','Сумеречн(?:ый|ого|ому|ым|ом) квартал(?:а|у|ом|е)?|Twilight Ward'),
 M('mist','place',['ward'],'Туманные ворота','Mist Gate','туманн(?:ые|ых|ым) ворот(?:а|ам)?|Mist Gate'),
 M('mirror','place',['ward'],'Зеркальная галерея','Mirror Gallery','зеркальн(?:ая|ой|ую) галере(?:я|и|ю)|mirror gallery')
];
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const B=(text,fn,cls='gcc-btn')=>{let e=E('button',text,cls);e.type='button';e.addEventListener('click',fn);return e};
const clean=x=>typeof x==='string'&&x.length>0&&x.length<1500;
const read=(key)=>{try{let x=localStorage.getItem(key);return x&&x.length<300000?JSON.parse(x):null}catch{return null}};
function current(){return root.querySelector('.gtnc-game-header')?new URLSearchParams(location.search).get('case'):root.querySelector('.q24-game[data-case-id] .q24-game-header')?.closest('.q24-game')?.dataset.caseId}
function collect(id){const c=window.GTNewCaseModules?.find(x=>x.id===id);if(!c)return null;const r=read(P+id),n=c.stages.length;
 if(!r||r.id!==id||r.v!==1||!Number.isSafeInteger(r.started)||!Number.isInteger(r.index)||r.index<0||r.index>n||!['stage','passed','finished'].includes(r.phase)||!Array.isArray(r.results)||r.results.length!==(r.phase==='passed'?r.index+1:r.index)||(r.phase==='finished')!==(r.index===n))return null;
 const sources=[],add=(title,body,stage,type,sourceId='')=>{if(clean(title)&&clean(body))sources.push({id,title,body,stage,type,sourceId,caseTitle:L(c.title)})};
 // Only explicitly discovered materials and verified stage outcomes. Never read hints, future scenes or arbitrary state.
 r.results.forEach((v,i)=>add(L(c.stages[i]?.title),v,i,'result'));
 if(Array.isArray(r.findings))for(const f of r.findings.slice(0,120)){if(!f||!Number.isInteger(f.stage)||f.stage<0||f.stage>r.index||f.stage>=n||typeof f.id!=='string'||!new RegExp('^'+f.stage+':[a-z0-9-]{1,60}$','i').test(f.id))continue;add(f.title,f.body,f.stage,'record',f.id)}
 // Role briefing is available from the prologue on entering this case, not from its future stages.
 const intro=c.prologue?.[0];if(intro&&clean(L(intro.text)))add(L(intro.title),L(intro.text),-1,'intro');else if(clean(L(c.intro)))add(tr('Событие','Incident'),L(c.intro),-1,'intro');
 if(clean(L(c.role)))add(tr('Твоя роль','Your role'),L(c.role),-1,'brief');
 else {const role=c.prologue?.find(x=>/(?:Твоя роль|Назначение|Your role|Assignment · Northern Circuit)/i.test(L(x.title)));if(role)add(L(role.title),L(role.text),-1,'brief')}
 return {id,sources,finished:r.phase==='finished',caseTitle:L(c.title)}}
function legacy(id){const c=window.GTCaseData24?.find(x=>x.id===id),r=read(O+id);if(!c||!r)return null;try{const run=window.GTCaseCore24.validateRun(c,r),sources=[];const scan=(s,ids)=>{for(const eid of ids||[]){const e=s?.evidence.find(x=>x.id===eid);if(!e)continue;if(clean(L(e.title))&&clean(L(e.body)))sources.push({id,title:L(e.title),body:L(e.body),stage:c.stages.indexOf(s),type:'record',caseTitle:L(c.title)})}};for(const x of run.results)scan(c.stages.find(s=>s.id===x.stageId),x.opened);if(run.phase==='playing')scan(c.stages[run.index],run.opened);return{id,sources,finished:run.phase==='completed',caseTitle:L(c.title)}}catch{return null}}
const visible=id=>{try{return !window.GTUniverseGate?.get(id).hidden}catch{return false}};
function inspect(){const id=current();if(!id||!visible(id))return null;const now=collect(id)||legacy(id);if(!now)return null;
 const scope=group(id),all=[now],gates=window.GTUniverseGate;
 // Only explicitly linked stories. Names alone across unrelated dossiers never establish identity.
 const scoped=window.GTScopedCast?.forCase(id),connected=scoped?(gates?.arcFor(id)?.cases||[]):scope==='city'?city:scope==='bureau'?bureau:scope==='ward'?ward:scope==='crime'?crime:scope==='cross'?cross:scope==='night'?night:[];
 const pos=connected.indexOf(id);
 for(const other of connected.slice(0,pos<0?0:pos)){if(other===id||!visible(other)||!gates?.get(other).completed)continue;const c=collect(other)||legacy(other);if(c?.finished)all.push(c)}
 const known=[],sources=all.flatMap(x=>x.sources);
 const unlocked=!!gates?.get('hidden-ward-threshold').completed;
 for(const x of rec){if(scoped&&x.kind==='person')continue;if(!x.scope.includes(scope)||(['twilight','mist','mirror'].includes(x.id)&&!unlocked))continue;
 const hits=sources.filter(s=>x.pattern.test(s.title+' '+s.body)||(x.id==='dispatch'&&s.id==='universe-silent-pier'&&['0:desk','0:tray'].includes(s.sourceId)));if(hits.length)known.push({...x,sources:hits})}
 // Non-canon names are already registered by the character panel. These are source-scoped reference cards.
 if(scoped){const allowed=window.GTScopedCast.resolved(id,sources)||scoped;for(const p of allowed){const hits=sources.filter(s=>(window.GTScopedCast.forCase(s.id)||[]).some(a=>a.id===p.id||p.displayPen&&a.id==='double-lia-maya')&&(window.GTScopedCast.match(s.title,p.forms)||window.GTScopedCast.match(s.body,p.forms)));if(hits.length)known.push({id:p.id,kind:'person',ru:window.GTScopedCast.name(p,'ru',hits),en:window.GTScopedCast.name(p,'en',hits),sources:hits})}}
 const roles=now.sources.filter(s=>s.type==='brief');return known.length||roles.length||now.sources.length||!!window.GTCaseData24?.find(x=>x.id===id)?{id,known,sources,roles,scope}:null
}
let dialog,anchor,selected='all';
function draw(){const data=inspect();if(!data){dialog?.close();return}const body=dialog.querySelector('.gcc-body');body.replaceChildren();
 const tabs=E('div','','gcc-tabs');for(const [id,title] of [['all',tr('Все','All')],['person',tr('Люди','People')],['org',tr('Организации','Organizations')],['place',tr('Локации','Places')],['role',tr('Моя роль','My role')],['records',tr('Источники','Sources')]]){const b=B(title,()=>{selected=id;draw()});b.dataset.gccFilter=id;b.setAttribute('aria-pressed',String(selected===id));tabs.append(b)}body.append(tabs,E('p',tr('Справочник пополняется только изученными материалами. Сведения из закрытых дел сюда не попадают. Совпадающие имена в разных сюжетах не означают одного человека.','This reference grows only from reviewed materials. Unavailable cases remain absent. A shared name across unrelated stories does not establish one identity.'),'gcc-muted'));
 if(selected==='all'||selected==='role')for(const s of data.roles){const a=E('section','','gcc-role');a.append(E('small',tr('ТЕКУЩЕЕ НАЗНАЧЕНИЕ','CURRENT ASSIGNMENT')),E('h3',s.title),E('p',s.body));body.append(a)}
 if(selected==='records'){for(const s of data.sources){const a=E('article','','gcc-card gcc-source');a.append(E('small',s.caseTitle+' · '+(['brief','intro'].includes(s.type)?tr('Вводная','Briefing'):tr('Изучено','Reviewed'))),E('h4',s.title),E('blockquote',s.body));body.append(a)}if(!data.sources.length)body.append(E('p',tr('Пока нет материалов','No materials yet'),'gcc-empty'));return}
 let shown=data.known.filter(x=>selected==='all'||x.kind===selected);if(!shown.length&&(selected!=='role'||!data.roles.length))body.append(E('p',tr('Пока нет изученных материалов для этого раздела.','No reviewed materials for this section yet.'),'gcc-empty'));
 for(const x of shown){const a=E('details','','gcc-card');a.dataset.gccEntity=x.id;const heading=E('summary','','gcc-summary'),icon=E('span',x.kind==='person'?x[lang][0]:x.kind==='org'?'▥':'⌖','gcc-icon');icon.style.setProperty('--gcc-hue',String([...x.id].reduce((n,c)=>n+c.charCodeAt(0),0)%360));const title=E('span',(['elena-lanskaya','timur-belyaev'].includes(x.id)&&!x.sources.some(s=>/(?:Ланск|Lanskaya|Беляев|Belyaev)/iu.test(s.title+' '+s.body)))?x[lang].split(' ')[0]:x[lang],'gcc-name');const count=E('span',String(x.sources.length),'gcc-count');heading.append(icon,title,count);a.append(heading);for(const s of x.sources){const source=E('article','','gcc-source');source.append(E('small',s.caseTitle+' · '+(['brief','intro'].includes(s.type)?tr('Вводная','Briefing'):tr('Изучено','Reviewed'))),E('h4',s.title),E('blockquote',s.body));a.append(source)}body.append(a)}
}
function open(){if(!inspect())return;anchor=document.activeElement;selected='all';if(!dialog){dialog=E('dialog','','gcc-dialog');dialog.setAttribute('aria-labelledby','gcc-title');const header=E('header','','gcc-head'),title=E('h2',tr('Городской справочник','City reference'));title.id='gcc-title';const close=B('×',()=>dialog.close());close.setAttribute('aria-label',tr('Закрыть','Close'));header.append(title,close);dialog.append(header,E('div','','gcc-body'));document.body.append(dialog);dialog.addEventListener('close',()=>anchor?.isConnected&&anchor.focus({preventScroll:true}))}draw();dialog.showModal()}
function mount(){const header=root.querySelector('.gtnc-game-header,.q24-game-header');if(!header){if(dialog?.open)dialog.close();return}const dock=header.querySelector('.gtj-dock');if(!dock||dock.querySelector('.gcc-open')||!inspect())return;const b=B('',open,'gtj-tool gcc-open');b.setAttribute('aria-label',tr('Городской справочник','City reference'));b.append(E('span','⌖','gtj-tool-icon'),E('span',tr('Город','City'),'gtj-tool-label'));dock.append(b);dock.style.setProperty('--gtj-tools',String(dock.children.length))}
new MutationObserver(mount).observe(root,{childList:true,subtree:true});mount();
document.addEventListener('gtj:discovery',()=>{if(dialog?.open)draw()});
window.addEventListener('storage',()=>{if(dialog?.open)draw()});
})();
