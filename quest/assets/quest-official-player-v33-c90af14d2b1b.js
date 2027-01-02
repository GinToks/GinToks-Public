window.GTOfficialCatalogReady.then(GTEditorial=>{
/* GinToks Quest v24 / shared official local player. No network, no dynamic HTML. */
(()=>{'use strict';
const Core=globalThis.GTCaseCore24,rawCases=globalThis.GTCaseData24,root=document.getElementById('quest-root'),statusEl=document.getElementById('q24-status'),lang=document.documentElement.lang==='ru'?'ru':'en',t=(ru,en)=>lang==='ru'?ru:en;
const base='/quest/'+lang+'/',catalogURL=base+'detective/',prefix='gintoks-quest-official-v24:',LAST=prefix+'last';
const levels={easy:t('Лёгкое','Easy'),medium:t('Среднее','Medium'),hard:t('Сложное','Hard'),impossible:t('Запутанное','Expert')};
const types={choice:t('Логический выбор','Deduction'),sequence:t('Хронология','Sequence'),multiselect:t('Несколько фактов','Multiple facts'),match:t('Сопоставление','Matching'),map:t('Маршрут по карте','Map route'),dial:t('Кодовый замок','Keypad'),inspect:t('Осмотр места','Inspection')};
// Shared exact metadata taxonomy: the seven executable task types plus three
// actual evidence kinds. 'map' means a real map-route task, not a decorative map.
const mechanics={"assemble":t("Сборка фрагментов","Fragment assembly"),"logs":t("Журнал событий","Event log"),"uv":t("УФ-осмотр","UV inspection"),"microscope":t("Микроскоп","Microscope"),"redaction":t("Восстановление надписи","Recover inscription"),"samples":t("Сравнение образцов","Compare samples"),"file-recovery":t("Восстановление файла","File recovery"),"parallel-incidents":t("Параллельные происшествия","Parallel incidents"),"unreliable-witness":t("Противоречивые показания","Conflicting testimony"),"return-visit":t("Повторный осмотр","Revisit scene"),"branches":t("Развилки и последствия","Branches and consequences"),"budget":t("Бюджет расследования","Investigation budget"),"city-map":t("Карта города","City map"),"reverse":t("Обратное расследование","Reverse investigation"),"doccompare":t("Сравнение документов","Document comparison"),"photo":t("Восстановление фотографии","Photo reconstruction"),"mail":t("Почтовый архив","Mail archive"),"panorama":t("Панорама","Panorama"),"sync-camera":t("Синхронизация камер","Camera synchronization"),"deduction-board":t("Доска связей","Connection board"),"alibi":t("Проверка алиби","Alibi verification"),"experiment":t("Следственный эксперимент","Investigation experiment"),"hypothesis":t("Проверка гипотез","Hypothesis testing"),"metadata":t("Цифровые следы","Digital evidence"),"call":t("Звонки персонажам","Character calls"),"events":t("Новые события","Live events"),"secrets":t("Секреты и финалы","Secrets and endings"),"team":t("Командная лаборатория","Team laboratory"),"expert":t("Режим эксперта","Expert mode"),choice:t('Логический выбор','Deduction'),sequence:t('Хронология и мозаика','Timeline & mosaic'),multiselect:t('Несколько фактов','Multiple facts'),match:t('Сопоставление','Matching'),map:t('Маршрут по карте','Map route'),dial:t('Кодовый замок','Keypad'),inspect:t('Осмотр места','Inspection'),camera:t('Камеры','Cameras'),chat:t('Переписка','Messages'),interview:t('Допросы','Interviews')};
const mechanismKeys=Object.keys(mechanics);
const evidenceMechanisms=new Set(['camera','chat','interview']);
function caseMechanisms(c){if(c.expanded)return c.mechanicKeys;const found=new Set(["expert"]);for(const s of c.stages){if(Object.hasOwn(mechanics,s.task.type))found.add(s.task.type);for(const e of s.evidence)if(evidenceMechanisms.has(e.kind))found.add(e.kind)}return mechanismKeys.filter(k=>found.has(k))}
const mechanicsMatch=(c,selected)=>{const actual=caseMechanisms(c);return selected.every(k=>actual.includes(k))};
const kinds={chat:['▤',t('Переписка','Messages')],memo:['▧',t('Записка','Memo')],log:['≡',t('Журнал','Log')],camera:['◉',t('Камера','Camera')],map:['⌖',t('Карта','Map')],web:['▣',t('Веб-улика','Web clue')],interview:['❞',t('Допрос','Interview')],object:['◇',t('Предмет','Object')],ledger:['≋',t('Реестр','Ledger')],note:['✎',t('Заметка','Note')]};
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);if(cls)n.className=cls;return n};
const txt=v=>v&&typeof v==='object'&&typeof v[lang]==='string'?v[lang]:'';
const attr=(n,k,v)=>{n.setAttribute(k,String(v));return n};
const append=(p,...items)=>{for(const n of items)if(n)p.append(n);return p};
const action=(text,fn,cls='q24-btn',name=null,mutates=false)=>{const b=E('button',text,cls);b.type='button';if(name)b.dataset.action=name;if(mutates)b.dataset.mutates='1';b.addEventListener('click',fn);return b};
const link=(text,url,cls='q24-btn')=>{const a=E('a',text,cls);a.href=url;return a};
const note=text=>E('p',text,'q24-note');
const tag=(text,cls='')=>E('span',text,'q24-tag '+cls);
const eyebrow=text=>E('p',text,'q24-eyebrow');
const panel=(...nodes)=>append(E('section',null,'q24-card'),...nodes);
const actions=(...nodes)=>append(E('div',null,'q24-actions'),...nodes);
const status=text=>{statusEl.textContent=text||''};
const data=new Map();
let current=null,run=null,rawSnapshot=null,key=null,started=false,stale=false,storageBroken=false,writing=false,epoch=0,timer=null,draft=null,draftStage=null,sequencePick=null,shownEvidence=null,revealedEvidence=false,feedback='',feedbackKind='',catalogFilter='all',catalogMechanics=[],catalogDuration='all';
const staticCase=document.documentElement.dataset.case||'';
const academy=c=>c?.id==='field-academy';
function unsupported(){root.replaceChildren(panel(eyebrow('QUEST / UPDATE'),E('h1',t('Не удалось открыть дело','Could not open the case'),'q24-title'),E('p',t('Проверьте, что загружена полная версия Quest. Ваши сохранения не изменены.','Check that the complete Quest edition is loaded. Your saves have not been changed.')),link(t('К приключениям','Back to adventures'),base,'q24-primary')));}
try{if(!Core||typeof Core.validateCase!=='function'||!Array.isArray(rawCases)||!rawCases.length)throw Error('missing');for(const c of rawCases){const v=Core.validateCase(c);if(data.has(v.id))throw Error('duplicate');data.set(v.id,v)}}catch(e){unsupported();return}
function showLanguage(){
 const a=document.getElementById('q24-lang');if(!a)return;const other=lang==='ru'?'en':'ru',route='/quest/'+other+'/';
 a.textContent=other.toUpperCase();a.lang=other;a.setAttribute('hreflang',other);
 if(current){const direct={newyear:'new-year',tram17:'case-stories/tram17','cinema-signal':'case-stories/cinema-signal','field-academy':'field-academy'}[current.id];a.href=staticCase&&direct?route+direct+'/':route+'detective/#case='+encodeURIComponent(current.id)}else a.href=route+'detective/'+catalogQuery()
}
function legacyURL(c){const known={newyear:'new-year',tram17:'tram17','cinema-signal':'cinema-signal'};return known[c.id]?base+'classic/'+known[c.id]+'/':base+'classic/detective/#case='+encodeURIComponent(c.id)}
function catalogLink(){return link(t('← Все дела','← All cases'),catalogURL,'q24-back')}
function currentHash(){const h=location.hash;if(h==='#create')return 'create';try{const p=new URLSearchParams(h.slice(1));return p.get('case')||''}catch{return ''}}
function readFilter(){const x=new URLSearchParams(location.search).get('difficulty');return Object.hasOwn(levels,x)?x:'all'}
function readMechanics(){const raw=new URLSearchParams(location.search).get('mechanics')||'';if(raw.length>250)return [];const values=new Set(raw.split(','));return mechanismKeys.filter(k=>values.has(k))}
function catalogQuery(){const q=new URLSearchParams();if(catalogFilter!=='all')q.set('difficulty',catalogFilter);if(catalogDuration!=='all')q.set('duration',catalogDuration);if(catalogMechanics.length)q.set('mechanics',catalogMechanics.join(','));return q.size?'?'+q.toString():''}
function updateCatalog(focusKey=null){history.replaceState(null,'',location.pathname+catalogQuery());renderCatalog(false);if(focusKey){const el=[...root.querySelectorAll('[data-mechanic]')].find(x=>x.dataset.mechanic===focusKey);if(el)el.focus({preventScroll:true})}}
function toggleMechanic(k,on){if(!Object.hasOwn(mechanics,k))return;const set=new Set(catalogMechanics);if(on)set.add(k);else set.delete(k);catalogMechanics=mechanismKeys.filter(x=>set.has(x));updateCatalog(k)}
function resetFilters(){catalogFilter='all';catalogMechanics=[];catalogDuration='all';updateCatalog()}

function loadCase(c){
 const my=++epoch;clearInterval(timer);timer=null;current=c;document.documentElement.dataset.gtHiddenCase=GTEditorial.active(c.id)?'0':'1';key=prefix+c.id;started=false;run=null;rawSnapshot=null;stale=false;storageBroken=false;draft=null;draftStage=null;shownEvidence=null;revealedEvidence=false;feedback='';feedbackKind='';
 try{rawSnapshot=localStorage.getItem(key);if(rawSnapshot!==null){if(rawSnapshot.length>1000000)throw Error('oversize');run=Core.validateRun(c,JSON.parse(rawSnapshot))}}catch{storageBroken=true;run=null}
 if(my===epoch)renderLanding()
}
function route(){
 clearInterval(timer);timer=null;status('');
 const h=currentHash();
 if(h==='create'&&!staticCase){location.replace(base+'investigation-studio/');return}
 if(!staticCase&&/^#(?:resume=|draft(?:$|=)|discover-preview=|shared=)/.test(location.hash)){location.replace(base+'classic/detective/'+location.hash);return}
 const id=staticCase||h;
 if(data.has(id)){loadCase(data.get(id));return}if(!staticCase&&(window.GTNewDossierCatalog||[]).some(c=>c.id===id)){location.replace(base+'dossiers/?case='+encodeURIComponent(id));return}
 ++epoch;document.documentElement.dataset.gtHiddenCase='0';current=null;run=null;key=null;started=false;stale=false;storageBroken=false;draft=null;draftStage=null;catalogFilter=readFilter();catalogMechanics=readMechanics();catalogDuration=['practice','flagship','standard'].includes(new URLSearchParams(location.search).get('duration'))?new URLSearchParams(location.search).get('duration'):'all';renderCatalog(h&&h!=='create');
}
function setFilter(v){if(v!=='all'&&!Object.hasOwn(levels,v))return;catalogFilter=v;updateCatalog()}
const activeCases=()=>[...data.values(),...(window.GTNewDossierCatalog||[])].filter(c=>GTEditorial.active(c.id)&&!window.GTUniverseGate?.get(c.id).hidden);const caseNoun=n=>lang==='ru'?({one:'дело',few:'дела',many:'дел',other:'дел'}[new Intl.PluralRules('ru').select(n)]):(n===1?'case':'cases');
function renderCatalog(invalid=false){
 root.replaceChildren();showLanguage();
 const hero=append(E('section',null,'q24-hero'),append(E('div',null,'q24-hero-grid'),append(E('div'),eyebrow(t('АРХИВ / ДЕЛА 24','ARCHIVE / CASE FILES 24')),E('h1',t('Зацепка за зацепкой.','One clue at a time.'),'q24-title'),E('p',t('Открой досье. Изучи свидетельства, сопоставь факты и найди своё решение. Играй один или расследуй с друзьями на одном устройстве.','Open a dossier. Examine the evidence, connect facts and find the answer. Play solo or investigate together on one device.'),'q24-intro')),append(E('div',null,'q24-seal'),E('strong',String(activeCases().length)),E('span',caseNoun(activeCases().length).toUpperCase()+' / '+t('АРХИВ','ARCHIVE')))));
 root.append(hero);
 if(invalid)root.append(note(t('Это дело не найдено. Выбери другое в архиве.','That case was not found. Choose another from the archive.')));
 const filter=E('div',null,'q24-catalog-filters');filter.setAttribute('aria-label',t('Уровень сложности','Difficulty'));
 for(const f of ['all',...Object.keys(levels)]){const b=action(f==='all'?t('Все','All'):levels[f],()=>setFilter(f),'q24-btn','filter');b.dataset.level=f;b.setAttribute('aria-pressed',String(f===catalogFilter));filter.append(b)}root.append(filter);
 const duration=E('div',null,'q24-catalog-filters');duration.setAttribute('aria-label',t('Формат дела','Case format'));
 for(const [k,label] of [['all',t('Все форматы','All formats')],['practice',t('Короткие миссии','Short missions')],['standard',t('Основные досье','Main dossiers')],['flagship',t('Большие дела 60+ мин','Long cases 60+ min')]]){const b=action(label,()=>{catalogDuration=k;updateCatalog()},'q24-btn','duration-filter');b.dataset.duration=k;b.setAttribute('aria-pressed',String(k===catalogDuration));duration.append(b)}root.append(duration);
 const durationMatch=c=>catalogDuration==='all'||catalogDuration==='practice'&&c.minutes<=10||catalogDuration==='standard'&&c.minutes>10&&c.minutes<60||catalogDuration==='flagship'&&c.minutes>=60;

 const filterCard=E('fieldset',null,'q24-mechanics-filter');filterCard.id='q24-mechanics-filter';const leg=E('legend',t('Механики расследования','Investigation mechanics'));filterCard.append(leg,note(t('Можно выбрать несколько: показываются только дела, в которых есть все выбранные механики.','Choose multiple mechanics: only cases containing every selected mechanic are shown.')));
 const chips=E('div',null,'q24-mechanic-chips');for(const k of mechanismKeys){const label=E('label',null,'q24-mechanic-chip'),box=E('input');box.type='checkbox';box.dataset.mechanic=k;box.dataset.action='mechanic-filter';box.value=k;box.checked=catalogMechanics.includes(k);box.addEventListener('change',()=>toggleMechanic(k,box.checked));label.append(box,E('span',mechanics[k]));chips.append(label)}filterCard.append(chips);
 const found=activeCases().filter(c=>(catalogFilter==='all'||c.level===catalogFilter)&&mechanicsMatch(c,catalogMechanics)&&durationMatch(c)).length;
 const count=E('p',t('Найдено дел: ','Cases found: ')+found+' '+caseNoun(found)+' / '+activeCases().length+' '+caseNoun(activeCases().length)+' · '+t('Выбрано механик: ','Mechanics selected: ')+catalogMechanics.length,'q24-note');count.id='q24-filter-count';count.setAttribute('role','status');count.setAttribute('aria-live','polite');
 const reset=action(t('Сбросить все фильтры','Reset all filters'),resetFilters,'q24-btn','reset-filters');reset.disabled=catalogFilter==='all'&&!catalogMechanics.length&&catalogDuration==='all';
 filterCard.append(append(E('div',null,'q24-filter-footer'),count,reset));root.append(filterCard);

 const grid=E('div',null,'q24-grid');let idx=0;for(const c of activeCases().sort((a,b)=>GTEditorial.rank(a.id)-GTEditorial.rank(b.id)||Number(academy(b))-Number(academy(a)))){idx++;if(catalogFilter!=='all'&&c.level!==catalogFilter||!mechanicsMatch(c,catalogMechanics)||!durationMatch(c))continue;
 const display=append(E('article',null,'q24-card q24-case-card'+(academy(c)?' q24-academy-card':'')),eyebrow(academy(c)?t('ШКОЛА РАССЛЕДОВАНИЙ / БЕСПЛАТНО','INVESTIGATION ACADEMY / FREE'):c.format==='flagship'?t('ФЛАГМАН / 5 ГЛАВ','FLAGSHIP / 5 CHAPTERS'):c.format==='practice'?t('КОРОТКАЯ МИССИЯ','SHORT MISSION'):'CASE / '+String(idx).padStart(2,'0')),E('h2',txt(c.title)),E('p',txt(c.summary),'q24-note'),append(E('div',null,'q24-meta'),tag(levels[c.level],'level-'+c.level),tag('≈ '+c.minutes+' '+t('мин','min')),tag(c.stages.length+' '+t(((n,a,b,c)=>{n=Math.abs(Number(n));return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c})(c.stages.length,"этап","этапа","этапов"),'stages'))));
 display.dataset.caseId=c.id;const badges=E('div',null,'q24-case-mechanics');badges.setAttribute('aria-label',t('Механики этого дела','Mechanics in this case'));for(const k of caseMechanisms(c)){const b=E('span',mechanics[k],'q24-mechanic-badge'+(catalogMechanics.includes(k)?' is-selected':''));b.dataset.caseMechanic=k;badges.append(b)}display.append(badges);if(academy(c))display.append(tag(t('3 миссии × 5 заданий','3 missions × 5 tasks'),'solved'));const a=link(academy(c)?t('Начать обучение','Start training'):t('Открыть досье','Open dossier'),c.expanded?base+'dossiers/?case='+encodeURIComponent(c.id):'#case='+encodeURIComponent(c.id),'q24-primary');a.dataset.action='open-case';a.dataset.caseId=c.id;display.append(actions(a));grid.append(display)}
 if(!grid.childElementCount)grid.append(panel(E('h2',t('Нет дел с таким сочетанием','No cases match this combination')),E('p',t('Сними одну из механик или измени сложность.','Remove a mechanic or change difficulty.')),action(t('Сбросить фильтры','Reset filters'),resetFilters,'q24-primary','reset-empty')));
 root.append(grid,actions(link(t('К главной','Back to home'),base+'hub/'),link(t('Создать своё дело','Create your own case'),base+'investigation-studio/')));
}
function meta(c){return append(E('div',null,'q24-meta'),tag(levels[c.level],'level-'+c.level),tag('≈ '+c.minutes+' '+t('мин','min')),tag(c.stages.length+' '+t(((n,a,b,c)=>{n=Math.abs(Number(n));return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c})(c.stages.length,"этап","этапа","этапов"),'stages')),tag(t('Офлайн','Offline')))}
function briefingHero(c){
 const seq=[...data.keys()].indexOf(c.id)+1;
 const left=append(E('div'),eyebrow(academy(c)?'GINTOKS / '+t('ШКОЛА РАССЛЕДОВАНИЙ','INVESTIGATION ACADEMY'):'GINTOKS / '+t('ДОСЬЕ','DOSSIER')+' '+String(seq).padStart(2,'0')),E('h1',txt(c.title),'q24-title'),E('p',txt(c.summary),'q24-intro'),meta(c));if(academy(c))left.append(tag(t('Бесплатно · 3 миссии × 5 заданий','Free · 3 missions × 5 tasks'),'solved'));
 const seal=append(E('div',null,'q24-seal'),E('strong',String(seq).padStart(2,'0')),E('span',t('ОСОБЫЙ ОТДЕЛ','SPECIAL DIVISION')),E('span',t('ДОПУСК / ИГРОК','CLEARANCE / PLAYER')));
 const hero=append(E('section',null,'q24-hero'),append(E('div',null,'q24-hero-grid'),left,seal));window.GTCinematic?.decorateIntro(hero,c.id);return hero
}
function expertRun(r=run){try{return !!r?.runId&&localStorage.getItem("gintoks-quest-official-v28-expert:"+r.runId)==="1"}catch{return false}}
function makeRun(c,s){const r=Core.newRun(c,s.expert?"strict":s.mode,s.players);if(s.expert)localStorage.setItem("gintoks-quest-official-v28-expert:"+r.runId,"1");localStorage.setItem("gintoks-quest-official-v281-prologue:"+r.runId,"0");return r}
function rules(c, restarting=false){
 const block=E('section',null,'q24-rules q24-setup'),heading=E('h3',restarting?t('Настройки нового прохождения','New run settings'):t('Выбери режим игры','Choose how to play'));block.append(heading);
 const body=E('div',null,'q24-rules-body'),max=Math.min(4,c.roles.length),roleList=E('div',null,'q24-role-list');
 if(max<=1){body.append(note(t('Это дело рассчитано на одного игрока.','This case is designed for one player.')))}
 else{
 const pLabel=E('label',t('Игроки на одном устройстве','Players on one device')),select=E('select',null,'q24-select');select.id='q24-players';select.dataset.control='players';pLabel.htmlFor=select.id;
 for(let n=1;n<=max;n++){const o=E('option',n===1?t('1 · Соло','1 · Solo'):n+' '+t(n===2||n===3||n===4?'игрока':'игроков','players'));o.value=String(n);select.append(o)}
 select.value=String(restarting?run?.players||1:1);
 body.append(append(E('div',null,'q24-form-row'),pLabel,select));
 const renderRoles=()=>{roleList.replaceChildren();const n=Number(select.value);if(n===1){roleList.append(note(t('Соло: ты выполняешь все роли и видишь все улики.','Solo: you handle every role and see every clue.')));return}roleList.append(note(t('Передавай устройство игроку нужной роли. Это локальная игра, не сетевая комната.','Pass the device to the player with the assigned role. This is local play, not a network room.')));for(const [i,r] of c.roles.entries()){const box=append(E('div',null,'q24-role'),E('strong',txt(r.name)),E('p',txt(r.desc)));box.append(E('small',t('Игрок ','Player ')+((i%n)+1),'q24-note'));roleList.append(box)}};
 select.addEventListener('change',renderRoles);renderRoles();body.append(roleList);
 }
 const check=E('input');check.type='checkbox';check.id='q24-mode';check.dataset.control='strict';check.checked=restarting&&run?.mode==='strict';
 const checkLabel=E('label',t('Строгий режим: ответ + доказательства','Strict mode: answer + evidence'));checkLabel.htmlFor=check.id;
 const description=note('');const update=()=>{description.textContent=check.checked?t('Включён: после верного ответа выбери точные доказательства.','On: after a correct answer, select the exact supporting evidence.'):t('Выключен: верный ответ принят даже без полного комплекта улик.','Off: a correct answer is accepted even without all supporting clues.')};check.addEventListener('change',update);update();
 body.append(append(E('div',null,'q24-checkrow'),check,checkLabel),description);
 const ex=E('input');ex.type='checkbox';ex.id='q28-expert';ex.checked=restarting&&expertRun();const exl=E('label',t('Режим эксперта: без подсказок','Expert mode: no hints'));exl.htmlFor=ex.id;const exnote=note(t('Требует точный комплект доказательств, подсказки недоступны.','Requires exact supporting evidence, hints unavailable.'));exnote.hidden=!ex.checked;const exUpdate=()=>{if(ex.checked)check.checked=true;check.disabled=ex.checked;exnote.hidden=!ex.checked;update()};ex.addEventListener('change',exUpdate);exUpdate();body.append(append(E('div',null,'q24-checkrow'),ex,exl),exnote);block.append(body);return block
}
function savedSettings(){
 const block=E('section',null,'q24-rules q24-saved-setup');
 const count=run.players,players=count===1?t('Соло · 1 игрок','Solo · 1 player'):t(count+' игрока',count+' players');
 block.append(E('p',t('Режим сохранённой игры','Saved game settings'),'q24-eyebrow'),append(E('div',null,'q24-meta'),tag(players),tag(expertRun()?t('Эксперт','Expert'):run.mode==='strict'?t('Строгий режим','Strict mode'):t('Обычный режим','Relaxed mode'))),note(t('Чтобы изменить режим, начни новое прохождение.','To change these settings, start a new run.')));return block;
}
function renderLanding(restarting=false){root.dataset.cinematicCase=current.id;
 clearInterval(timer);timer=null;started=false;root.replaceChildren();showLanguage();root.append(catalogLink(),briefingHero(current));
 const left=panel(eyebrow(t('01 / СИТУАЦИЯ','01 / BRIEFING')),E('h2',t('Вводная','Briefing')),E('p',txt(current.intro),'q24-intro'));
 if(!GTEditorial.active(current.id)){left.append(E('p',t('Это дело временно скрыто редакцией. Новое прохождение недоступно; сохранения не удалены.','This case is currently hidden by the editors. New play is unavailable; your saves remain intact.'),'q24-hidden-message'));if(run)left.append(actions(action(run.phase==='completed'?t('Открыть итоги','View results'):t('Продолжить сохранённое расследование','Resume saved investigation'),()=>resume(),'q24-primary q24-big','resume',true)));root.append(left);if(!academy(current))root.append(link(t('Классическая версия и старое сохранение','Classic edition and old save'),legacyURL(current),'q24-legacy'));return}
 const storyGate=window.GTUniverseGate?.get(current.id);
 if(!run&&!storageBroken&&storyGate?.locked){left.append(E('p',t('🔒 Расследование закрыто','🔒 Investigation locked'),'q24-eyebrow'),E('p',storyGate.message,'q24-note'),actions(link(t('К доступным расследованиям ↗','Open available investigations ↗'),window.GTUniverseGate.guide(current.id),'q24-primary q24-btn')));root.append(left);return}
 if(!storageBroken){if(run&&!restarting)left.append(savedSettings());else left.append(rules(current,restarting));}
 if(storageBroken){left.append(append(E('div',null,'q24-stale'),E('p',t('Сохранение недоступно или повреждено. Оно не перезаписано. Сначала можно попробовать перезагрузить страницу.','The save is unavailable or damaged. It has not been overwritten. Try reloading first.')),actions(action(t('Перезагрузить','Reload'),()=>location.reload()),action(t('Начать заново с удалением этого сохранения','Restart by deleting this save'),()=>recoverCorrupt(),'q24-danger','reset-corrupt',true))));}
 else if(run&&restarting){left.append(note(t('Старое прохождение сохранено до подтверждения.','The old run stays saved until you confirm.')),actions(action(t('Начать новое прохождение','Begin a new run'),()=>confirmRestart(),'q24-danger q24-big','confirm-restart',true),action(t('Отмена','Cancel'),()=>renderLanding(),'q24-btn','cancel-restart')));}
 else if(run){const saved=Core.summary(current,run);left.append(note(run.phase==='completed'?t('Дело уже завершено. Можно открыть итоги или начать новое расследование.','Case already completed. Open the results or start a new investigation.'):t('Сохранено этапов: ','Saved stages: ')+saved.stagesPassed+'/'+saved.stagesTotal),actions(action(run.phase==='completed'?t('Открыть итоги','View results'):t('Продолжить расследование','Resume investigation'),()=>resume(),'q24-primary q24-big','resume',true),action(t('Начать заново','Start over'),()=>restart(),'q24-danger','restart',true)));}
 else left.append(actions(action(academy(current)?t('Начать первую миссию →','Start first mission →'):t('Начать расследование →','Start investigation →'),()=>begin(),'q24-primary q24-big','start',true)));
 const list=append(E('ol',null,'q24-numbered'),E('li',t('Открывай улики и сравнивай детали.','Open clues and compare details.')),E('li',t('Решай задания разного типа; можно пользоваться подсказками.','Solve different types of tasks; hints are available.')),E('li',t('Ошибка блокирует ответ на 60 секунд, просмотр улик остаётся доступен.','A wrong answer locks submissions for 60 seconds; clues remain available.')),E('li',t('После решения переходи к следующей главе прямо здесь.','After solving, continue to the next chapter right here.')));
 const side=panel(eyebrow('02 / PLAYBOOK'),E('h2',t('Как расследовать','How to investigate')),list,note(t('Прогресс записывается только в этом браузере. Офлайн-дела можно исследовать в исходных данных; это не защищённое соревнование.','Progress is saved in this browser only. Offline case data can be inspected; this is not a secure competition.')));
 root.append(append(E('div',null,'q24-briefing'),left,side));if(!academy(current))root.append(link(t('Классическая версия и старое сохранение','Classic edition and old save'),legacyURL(current),'q24-legacy'));if(stale)conflict();
}
function selection(){const p=document.querySelector('#q24-players'),s=document.querySelector('#q24-mode');return {players:Number(p?.value||1),mode:s?.checked?'strict':'relaxed',expert:!!document.querySelector('#q28-expert')?.checked}}
function announceFail(){status(t('Изменение не сохранено. Проверьте хранилище браузера.','The change was not saved. Check browser storage.'))}
function rememberLast(){try{if(current&&data.has(current.id))localStorage.setItem(LAST,current.id)}catch{}}
function conflict(){
 stale=true;feedback='';feedbackKind='';status(t('Это дело изменилось в другой вкладке. Перезагрузите сохранение, чтобы продолжить.','This case changed in another tab. Reload the save before continuing.'));
 let box=document.querySelector('.q24-stale[data-conflict]');if(!box){box=E('div',null,'q24-stale');box.dataset.conflict='1';box.append(E('p',statusEl.textContent),action(t('Загрузить актуальное сохранение','Reload latest save'),()=>location.reload(),'q24-primary','reload-conflict'));root.prepend(box)}
 root.querySelectorAll('[data-mutates],#q24-players,#q24-mode').forEach(b=>b.disabled=true);
}
async function mutate(fn,done){
 if(writing||stale||storageBroken||!current||!key)return;
 writing=true;const c=current,k=key,snap=rawSnapshot,my=epoch;
 try{
  const perform=()=>{
   if(my!==epoch||stale)return false;
   let before;try{before=localStorage.getItem(k)}catch{announceFail();return false}
   if(before!==snap){conflict();return false}
   const res=fn(c,run),next=Core.validateRun(c,res.run||res);
   const serialized=JSON.stringify(next);
   try{if(serialized!==snap){if(localStorage.getItem(k)!==snap){conflict();return false}localStorage.setItem(k,serialized)}if(localStorage.getItem(k)!==serialized){conflict();return false}}
   catch{announceFail();return false}
   if(my!==epoch)return false;rawSnapshot=serialized;run=next;return {next,res}
  };
  // Web Locks makes same-origin v24 changes atomic across supported tabs. Without
  // it compare/readback detects stale changes but cannot guarantee simultaneous CAS.
  const result=navigator.locks?.request?await navigator.locks.request('gintoks-quest-v24:'+k,{mode:'exclusive'},perform):perform();
  if(result&&my===epoch){rememberLast();done?.(result.res);return true}
 }catch{announceFail()}finally{writing=false}
 return false
}
function exitInvestigation(){clearInterval(timer);window.GTCinematic?.stop();location.assign(catalogURL)}
function gameHeader(){const nav=E('div',null,'q24-game-header');nav.append(E('span','GINTOKS / '+t('РАССЛЕДОВАНИЕ','INVESTIGATION'),'q24-eyebrow'),action(t('Выйти из расследования','Exit investigation'),exitInvestigation,'q24-btn','exit-investigation'));return nav}
function renderOpening(){
 clearInterval(timer);timer=null;root.replaceChildren();showLanguage();const c=current,cinema=window.GTCinematic,info=cinema?.intros?.[c.id],parts=info?.[lang]||[txt(c.title),txt(c.intro)];const screen=E('section',null,'q24-opening');screen.dataset.gtCineGenre=info?.genre||'crime';screen.dataset.gtOpeningMotion=cinema?.mode?.()||'off';screen.dataset.caseId=c.id;
 const pk='gintoks-quest-official-v281-prologue:'+run.runId;let i=0;try{i=Math.max(0,Math.min(2,Number(localStorage.getItem(pk)||0)))}catch{}
 const role=run.players>1?t('Вы — группа следователей. Распределите роли и объединяйте наблюдения.','You are a team of investigators. Share roles and combine observations.'):t('Ты — следователь, которому передали материалы дела. Твоя задача — отделить наблюдения от предположений и подтвердить выводы уликами.','You are the investigator assigned this case. Separate observations from assumptions and support conclusions with evidence.');
 const scenes=[[parts[0],parts[1]||txt(c.intro)],[t('Твоя роль','Your role'),...parts.slice(2),role],[t('Задача расследования','Your assignment'),txt(c.summary)]],content=E('div',null,'q24-opening-content');screen.dataset.gtPrologueStep=String(i);
 const kicker=E('p',t('ПРОЛОГ · ','PROLOGUE · ')+(i+1)+'/3','q24-opening-kicker'),title=E('h1',scenes[i][0],'q24-opening-title');title.tabIndex=-1;
 content.append(kicker,E('p',txt(c.title),'q24-opening-case'),title);for(const line of scenes[i].slice(1))content.append(E('p',line,'q24-opening-text'));const buttons=E('div',null,'q24-opening-actions');
 const change=n=>{try{localStorage.setItem(pk,String(n))}catch{}if(n>=3)renderRun(true);else renderOpening()};if(i>0)buttons.append(action(t('← Назад','← Back'),()=>change(i-1),'q24-btn','opening-back',true));buttons.append(action(i===2?t('Начать расследование →','Start investigation →'):t('Продолжить →','Continue →'),()=>change(i+1),'q24-primary q24-big','opening-continue',true));screen.append(gameHeader(),content,buttons);root.append(screen);title.focus({preventScroll:true});requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
}

function begin(){if(!GTEditorial.active(current?.id)||window.GTUniverseGate?.get(current?.id).locked)return;const s=selection();mutate(c=>makeRun(c,s),()=>{started=true;resetDraft();renderOpening()})}
function restart(){if(!GTEditorial.active(current?.id))return;renderLanding(true);document.querySelector('.q24-setup')?.scrollIntoView({block:'start'});}
function confirmRestart(){if(!GTEditorial.active(current?.id)||!run)return;
 if(!confirm(t('Начать заново? Текущее сохранение этой новой версии будет заменено. Классические данные останутся.','Start over? This new edition’s current save will be replaced. Classic saves will remain.')))return;
 const s=selection();mutate(c=>makeRun(c,s),()=>{started=true;resetDraft();renderOpening()})
}
async function recoverCorrupt(){if(!GTEditorial.active(current?.id))return;
 if(!confirm(t('Удалить повреждённое сохранение только этого дела v24? Старые версии не затрагиваются.','Delete the damaged v24 save for this case only? Earlier editions are unaffected.')))return;
 try{const k=key,my=epoch,snap=rawSnapshot;const f=()=>{if(my!==epoch)return;if(localStorage.getItem(k)!==snap){conflict();return}localStorage.removeItem(k);loadCase(current)};if(navigator.locks?.request)await navigator.locks.request('gintoks-quest-v24:'+k,{mode:'exclusive'},f);else f()}catch{announceFail()}
}
function resume(){
 try{if(localStorage.getItem(key)!==rawSnapshot){conflict();return}if(!run)return;run=Core.validateRun(current,run);started=true;rememberLast();resetDraft();const p=localStorage.getItem("gintoks-quest-official-v281-prologue:"+run.runId);if(p!==null&&Number(p)<3)renderOpening();else renderRun(true)}catch{announceFail()}
}
window.addEventListener('storage',e=>{if(current&&key&&(e.key===key||e.key===null)&&e.newValue!==rawSnapshot){conflict()}});
function resetDraft(){draftStage=null;draft=null;sequencePick=null;shownEvidence=null;revealedEvidence=false;feedback='';feedbackKind='';status('')}
function stage(){return current.stages[run.index]}
function initDraft(s){if(draftStage===s.id)return;draftStage=s.id;sequencePick=null;shownEvidence=null;revealedEvidence=false;feedback='';feedbackKind='';const type=s.task.type;
 if(type==='choice')draft='';
 else if(type==='sequence')draft=sequenceLayout(s)?(run.answerAccepted?[...s.task.answer]:SequenceBoard.blank(s.task.options.length)):s.task.options.map(x=>x.id);
 else if(type==='match')draft={};
 else draft=[];
}
function renderProgress(){
 const all=current.stages.length,done=run.results.length,progress=E('progress',null,'q24-progress');progress.max=all;progress.value=done;progress.setAttribute('aria-label',t('Пройдено этапов','Stages passed')+' '+done+'/'+all);
 const box=append(E('div'),progress,append(E('div',null,'q24-progress-meta'),E('span',t('ЭТАП ','STAGE ')+(run.index+1)+' / '+all),E('span',done+' '+t('ГОТОВО','COMPLETE'))));
 if(academy(current)){const m=Math.floor(run.index/5)+1,task=run.index%5+1,doneHere=Math.max(0,Math.min(5,done-(m-1)*5)),bar=E('progress',null,'q24-progress q24-mission-progress');bar.max=5;bar.value=doneHere;bar.setAttribute('aria-label',t('Задания миссии','Mission tasks')+' '+doneHere+'/5');bar.dataset.missionProgress=String(m);const mission=append(E('div',null,'q24-mission-box'),append(E('div',null,'q24-progress-meta'),E('strong',t('МИССИЯ ','MISSION ')+m+' / 3'),E('span',t('ЗАДАНИЕ ','TASK ')+task+' / 5 · '+doneHere+'/5')),bar);mission.dataset.mission=String(m);box.append(mission)}
 return box
}
function renderHead(){
 const back=action(t('← Досье','← Dossier'),()=>{started=false;renderLanding()},'q24-btn','dossier');const h=append(E('div'),eyebrow('CASE / '+String([...data.keys()].indexOf(current.id)+1).padStart(2,'0')+' · '+t('ЭТАП','STAGE')+' '+(run.index+1)),E('h1',txt(stage().title)));
 const badges=append(E('div',null,'q24-meta'),tag(expertRun()?t('Эксперт','Expert'):run.mode==='strict'?t('Строго','Strict'):t('Обычно','Relaxed')),tag(run.players+' '+t(((n,a,b,c)=>{n=Math.abs(Number(n));return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c})(run.players,"игрок","игрока","игроков"),run.players===1?'player':'players')));
 return append(E('div'),back,append(E('div',null,'q24-stage-head'),h,badges),renderProgress())
}
function renderRun(scroll=false){
 const focus=(!scroll&&root.contains(document.activeElement))?document.activeElement?.dataset:null,focusSig=focus?{action:focus.action,optionId:focus.optionId,evidenceId:focus.evidenceId,digit:focus.digit,slotIndex:focus.slotIndex}:null;
 const restoreFocus=()=>{if(!focusSig?.action)return;const controls=root.querySelectorAll('[data-action]');for(const b of controls){if(!b.disabled&&Object.entries(focusSig).every(([k,v])=>v===undefined||b.dataset[k]===v)){try{b.focus({preventScroll:true})}catch{}break}}};
 clearInterval(timer);timer=null;if(!run||!started){renderLanding();return}
 root.replaceChildren();showLanguage();const wrap=E('div',null,'q24-game');root.append(wrap);wrap.dataset.phase=run.phase;wrap.dataset.caseId=current.id;wrap.append(gameHeader());
 if(run.phase==='completed'){renderComplete(wrap);if(scroll)document.getElementById('quest-main').scrollIntoView();return}
 wrap.append(renderHead());if(run.phase==='passed'){renderPassed(wrap);if(stale)conflict();if(scroll)document.getElementById('quest-main').scrollIntoView();return}
 const s=stage();initDraft(s);
 const beat=window.GTStageEditorial?.[current.id]?.[s.id]?.[lang];if(beat)wrap.append(E('p',beat,'q321-scene-beat'));wrap.append(E('div',txt(s.story),'q24-story'));
 const layout=E('div',null,'q24-stage-layout');
 layout.append(renderEvidence(s),renderTask(s));wrap.append(layout);
 if(stale)conflict();else if(!navigator.locks?.request)wrap.append(note(t('Этот браузер не поддерживает блокировку между вкладками. Используй одну вкладку; обнаруженные конфликты потребуют перезагрузки.','This browser lacks cross-tab locking. Use a single tab; detected conflicts require reloading.')));
 updateCooldown();timer=setInterval(updateCooldown,250);restoreFocus();
 if(scroll)document.getElementById('quest-main').scrollIntoView();
}
function renderPassed(wrap){
 const s=stage(),r=run.results[run.results.length-1],last=run.index===current.stages.length-1;
 const box=append(E('section',null,'q24-next'),eyebrow(t('✓ ЭТАП ПРОЙДЕН','✓ STAGE CLEARED')),E('h2',txt(s.title)),E('p',txt(s.success),'q24-story-body'),tag(r?.investigated?(run.mode==='strict'?t('Доказательства подтверждены','Evidence confirmed'):t('Нужные улики изучены','Relevant evidence reviewed')):t('Верный ответ · не все нужные улики просмотрены','Correct answer · not all relevant clues reviewed'),r?.investigated?'solved':''));
 box.append(note(t('Попыток: ','Attempts: ')+(r?.attempts||0)+' · '+t('Подсказок: ','Hints: ')+(r?.hintsUsed||0)));
 const boundary=academy(current)&&[4,9].includes(run.index);if(boundary)box.append(E('p',t('Миссия завершена. Следующая миссия открывает новый набор навыков.','Mission complete. The next mission unlocks a new set of skills.')));const b=action(last?(academy(current)?t('Завершить школу →','Finish academy →'):t('Открыть финал →','Open the conclusion →')):boundary?t('Начать миссию ','Start mission ')+(Math.floor(run.index/5)+2)+' →':t('Продолжить дальше →','Continue to the next stage →'),()=>mutate(c=>Core.next(c,run),()=>{resetDraft();renderRun(true)}),'q24-primary q24-big','next',true);box.append(actions(b));wrap.append(box)
}
function renderComplete(wrap){
 const sum=Core.summary(current,run),hero=append(E('section',null,'q24-hero'),eyebrow('QUEST / '+t('ДЕЛО ЗАКРЫТО','CASE CLOSED')),E('h1',txt(current.title),'q24-title'),E('p',(academy(current)?t('Школа расследований пройдена','Investigation Academy completed'):t('Расследование завершено','Investigation complete')),'q24-intro'),tag(t('Финал','Conclusion'),'solved'));
 wrap.append(catalogLink(),hero);
 const result=E('div',null,'q24-result'),story=panel(E('h2',t('Развязка дела','The resolution')),E('p',txt(current.ending),'q24-story-body'));story.lastChild.classList.add('q24-story-body');const coda=window.GTCodaEditorial?.[current.id]?.[lang];if(coda)story.append(E('p',coda,'q321-scene-coda'));result.append(story);
 const stats=E('div',null,'q24-metrics');for(const [v,label] of [[sum.stagesPassed,t('Этапов пройдено','Stages completed')],[sum.investigated,run.mode==='strict'?t('С доказательствами','Evidence-based'):t('Нужные улики просмотрены','Relevant clues reviewed')],[sum.guessed,t('Не все нужные улики','Not all relevant clues')],[sum.incorrectAttempts,t('Ошибочных ответов','Wrong attempts')],[sum.hintsUsed,t('Подсказок','Hints used')],[sum.evidenceOpened,t('Улик просмотрено','Clues opened')]])stats.append(append(E('div',null,'q24-metric'),E('strong',String(v)),E('span',label)));
 const box=panel(E('h2',t('Твои итоги','Your results')),stats,note(t('Все оценки рассчитаны локально из сохранения этой игры. Это не рейтинг и не публичный результат.','All results come from this game’s local save. They are not a leaderboard or public score.')));
 box.append(actions(link(academy(current)?t('Выбрать настоящее дело','Choose a real case'):t('Выбрать другое дело','Choose another case'),catalogURL,'q24-primary'),action(t('Вернуться в досье','Back to dossier'),()=>renderLanding()),action(t('Начать новое прохождение','Start a new run'),()=>restart(),'q24-danger','restart',true)));window.GTQuestShare25?.mount(box,{title:txt(current.title),lang,stages:sum.stagesPassed});result.append(box);const g=window.GTUniverseGate,storyChain=g?.chains.find(c=>c.includes(current.id)),nextId=g?.nextCase(current.id);if(nextId&&!g.get(nextId).locked)result.append(panel(eyebrow(t('ОТКРЫТА СЛЕДУЮЩАЯ ГЛАВА','NEXT CHAPTER UNLOCKED')),E('h2',g.title(nextId)),actions(link(t('Открыть следующую главу ↗','Open next chapter ↗'),g.href(nextId),'q24-primary q24-btn'))));const extras=(g?.nextCases?.(current.id)||[]).filter(k=>k!==nextId&&!g.get(k).locked&&GTEditorial.active(k));if(extras.length)result.append(panel(E('h2',t('Другие открытые следы','Other unlocked leads')),...extras.map(k=>link(g.title(k)+' ↗',g.href(k),'q24-btn'))));result.append(panel(E('h2',t('Хроника города','City chronicle')),link(t('Мой архив расследований ↗','My investigation archive ↗'),base+'city/?view=archive','q24-btn')));wrap.append(result);if(stale)conflict()
}
function roleOf(e){
 if(!e.role||run.players===1)return null;const idx=current.roles.findIndex(r=>r.id===e.role);if(idx<0)return null;return {name:txt(current.roles[idx].name),player:idx%run.players+1}
}
function safeURL(e){const u=txt(e.url);if(!u.startsWith(base)||u.length>300||u.includes('\\')||u.includes('..')||u.includes('?')||u.includes('#'))return null;try{const x=new URL(u,location.origin);return x.origin===location.origin&&x.pathname===u?u:null}catch{return null}}
function selectEvidence(e){
 shownEvidence=e.id;revealedEvidence=false;
 if(roleOf(e)){renderRun();return}
 reveal(e)
}
function reveal(e){
 if(run.opened.includes(e.id)){shownEvidence=e.id;revealedEvidence=true;renderRun();return}
 mutate(c=>Core.openEvidence(c,run,e.id),()=>{shownEvidence=e.id;revealedEvidence=true;renderRun()})
}
function renderEvidence(s){
 const p=append(E('section',null,'q24-section'),eyebrow('01 / '+t('МАТЕРИАЛЫ','EVIDENCE')),E('h2',t('Улики','Clues')),note(t('Открывай документы, сравнивай свидетельства и возвращайся к ним в любой момент.','Open documents, compare evidence and revisit them at any time.')));
 const list=E('div',null,'q24-evidence-list');
 for(const e of s.evidence){const k=kinds[e.kind]||['◇',t('Улика','Clue')],b=action('',()=>selectEvidence(e),'q24-evidence-card','open-evidence',true);b.dataset.evidenceId=e.id;b.dataset.reviewed=String(run.opened.includes(e.id));b.setAttribute('aria-expanded',String(shownEvidence===e.id));const info=append(E('span'),E('strong',txt(e.title)),E('small',k[1]+(roleOf(e)?' · '+t('Игрок ','Player ')+roleOf(e).player:'')));info.append(E('small',run.opened.includes(e.id)?t('Изучено','Reviewed'):t('Не открыто','Unopened'),'gt-polish-review-state'));b.append(E('span',k[0],'q24-kind-icon'),info,E('span',run.opened.includes(e.id)?'✓':'›','q24-open-mark'));list.append(b)}
 p.append(list);
 const selected=s.evidence.find(e=>e.id===shownEvidence);if(selected){const doc=E('div',null,'q24-document');doc.dataset.documentId=selected.id;doc.dataset.cinematicKind=selected.kind;const close=action('×',()=>{shownEvidence=null;revealedEvidence=false;renderRun()},'q24-doc-close','close-evidence');close.setAttribute('aria-label',t('Закрыть улику','Close clue'));doc.append(append(E('div',null,'q24-document-head'),E('small',kinds[selected.kind]?.[1]||t('УЛИКА','CLUE')),close));
  const body=E('div',null,'q24-document-body');
  if(!revealedEvidence&&roleOf(selected)){const r=roleOf(selected),cover=append(E('div',null,'q24-doc-cover'),E('strong',t('Передай устройство','Pass the device')+' · '+t('Игрок ','Player ')+r.player),E('p',r.name),E('p',t('Обложка роли. Открой документ, когда устройство у нужного игрока.','Role cover. Reveal the document when the device reaches the assigned player.')),action(t('Открыть улику','Reveal clue'),()=>reveal(selected),'q24-primary','reveal-evidence',true));body.append(cover)}
  else if(revealedEvidence){body.append(E('h3',txt(selected.title)),E('p',txt(selected.body)));const u=safeURL(selected);if(u){const a=link(t('Открыть отдельную страницу улики ↗','Open standalone clue page ↗'),u);a.target='_blank';a.rel='noopener noreferrer';a.dataset.action='external-evidence';body.append(a,note(t('Вся информация для решения есть и в этом документе.','Everything needed to solve the task is also in this document.')))}}
  doc.append(body);if(revealedEvidence&&window.GTProvenance)doc.append(window.GTProvenance.item(selected.kind));p.append(doc)
 }
 if(run.mode==='strict'){const proof=append(E('div',null,'q24-proof'),E('h3',t('Доказательства','Proof')),note(t('Выбери ключевые открытые улики, непосредственно подтверждающие ответ. Нужно: ','Select the key opened clues directly supporting your answer. Required: ')+s.task.proof.length+' · '+t('выбрано ','selected ')+run.proof.length));const proofList=E('div',null,'q24-proof-list');for(const e of s.evidence){const row=E('label',null,'q24-proof-row'),check=E('input');check.type='checkbox';check.dataset.action='proof';check.dataset.evidenceId=e.id;check.dataset.mutates='1';check.checked=run.proof.includes(e.id);check.disabled=!run.opened.includes(e.id)||stale;check.addEventListener('change',async()=>{const ok=await mutate(c=>Core.toggleProof(c,run,e.id),()=>{if(run.phase==='passed')resetDraft();renderRun(run.phase==='passed')});if(!ok)check.checked=run.proof.includes(e.id)});row.append(check,E('span',txt(e.title)));proofList.append(row)}proof.append(proofList);p.append(proof)}
 return p
}
function optLabel(o){const col=E('span');col.append(E('strong',txt(o.label)));if(o.detail)col.append(E('small',txt(o.detail)));return col}
function draftChanged(fn){if(stale||run.answerAccepted)return;fn();feedback='';feedbackKind='';renderRun()}
function basicOptions(task,choice){
 const div=E('div',null,'q24-options'+(choice?'':' q24-multi'));if(choice)div.setAttribute('role','radiogroup');
 for(const [i,o] of task.options.entries()){const selected=choice?draft===o.id:draft.includes(o.id),b=action('',()=>draftChanged(()=>{if(choice)draft=o.id;else draft=selected?draft.filter(x=>x!==o.id):[...draft,o.id]}),'q24-option','select-option',true);b.dataset.optionId=o.id;
 if(choice){b.setAttribute('role','radio');b.setAttribute('aria-checked',String(selected))}else b.setAttribute('aria-pressed',String(selected));
 b.append(E('span',selected?'✓':choice?t('АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ','ABCDEFGHIJKLMNOPQRSTUVWXYZ')[i]||String(i+1):'□','q24-option-indicator'),optLabel(o));div.append(b)}return div
}
const sequencePresentation=Object.freeze({"newyear/letter":{"kind":"mosaic","connectors":{"start":["❄","○"],"case":["○","◇"],"warm":["◇","☀"],"seal":["☀","★"]},"source":["edges","lab"]},"cinema-signal/letter":{"kind":"mosaic","connectors":{"a":["START","★"],"b":["★","◆"],"c":["◆","○"],"d":["○","END"]},"source":["paper-lab","fragment-list"]},"newyear/timeline":{"kind":"timeline","marks":["23:08","23:12","23:14","23:16","23:22","23:28"],"source":["clocklog","handover"]},"lantern/timeline":{"kind":"timeline","marks":["18:05","18:15","18:22","18:35","18:40"],"source":["log","witness"]},"hotel/time-shift":{"kind":"timeline","marks":["02:43","02:50","03:10","03:17","03:33"],"corrected":true,"source":["calibration","stamps"]},"atlas/window":{"kind":"timeline","marks":["16:15","16:20","16:24","16:27","17:05","17:06"],"source":["schedule","dispatch"]},"blackarchive/two-clocks":{"kind":"timeline","marks":["22:33","22:41","22:50","22:53","23:00","23:08"],"corrected":true,"source":["calibration","a-log","b-log"]},"postcard-case/time-correction":{"kind":"timeline","marks":["17:14","17:24","17:26","17:27","17:28"],"corrected":true,"source":["clock-calibration","camera-stills","reference-events"]},"night-fund/acceptance-order":{"kind":"timeline","marks":["18:20","18:22","18:26","18:43"],"source":["auth-time","alert-time"]},"night-clock/intake-order":{"kind":"timeline","marks":["19:11","19:18","19:19","19:20","19:33"],"corrected":true,"source":["passes","cutoff"]},"night-letter/season-timeline":{"kind":"timeline","marks":["18:26","19:18","20:05","20:12","20:16"],"corrected":true,"source":["earlier-acts","final-actions"]},"tram17/chronology":{"kind":"timeline","marks":["20:58","21:05","21:12","21:14","21:22"],"source":["keeper-interview","sam-sheet"]},"field-academy/timeline-basics":{"kind":"timeline","marks":["09:02","09:05","09:07","09:12"],"source":["desk","workshop"]},"field-academy/mixed-timestamps":{"kind":"timeline","marks":["11:03","11:07","11:08","11:10","11:14"],"corrected":true,"source":["sync","paper","frames"]}});
const SequenceBoard=(()=>{'use strict';
 const blank=n=>Array.from({length:n},()=>null);
 const okay=(slots,ids)=>Array.isArray(slots)&&slots.length===ids.length&&slots.every(v=>v===null||ids.includes(v))&&new Set(slots.filter(v=>v!==null)).size===slots.filter(v=>v!==null).length;
 const complete=(slots,ids)=>okay(slots,ids)&&slots.every(v=>v!==null);
 // Placement is deterministic: moving a placed tile to occupied slot swaps it;
 // placing an unused tile into occupied slot returns displaced tile to pool.
 function place(slots,id,index,ids){if(!okay(slots,ids)||!ids.includes(id)||!Number.isInteger(index)||index<0||index>=ids.length)return slots;const n=slots.slice(),old=n.indexOf(id),previous=n[index];if(old===index)return n;if(old>=0)n[old]=previous;n[index]=id;return n}
 function remove(slots,index,ids){if(!okay(slots,ids)||!Number.isInteger(index)||index<0||index>=ids.length)return slots;const out=slots.slice();out[index]=null;return out}
 return Object.freeze({blank,okay,complete,place,remove});
})();
/* Official ordered task presentation; answer remains Core's canonical sequence of IDs. */
function sequenceLayout(s){const m=sequencePresentation[current.id+'/'+s.id];if(s.task.type!=='sequence'||!m)return null;const n=s.task.options.length;if(m.kind==='timeline')return Array.isArray(m.marks)&&m.marks.length===n?m:null;if(m.kind==='mosaic')return n===4&&s.task.options.every(o=>Array.isArray(m.connectors?.[o.id])&&m.connectors[o.id].length===2)?m:null;return null}
function sequenceBoard(s,meta){
 const task=s.task,ids=task.options.map(o=>o.id),mosaic=meta.kind==='mosaic',box=E('div',null,'q24-board'+(mosaic?' q24-mosaic':' q24-timeline'));box.dataset.sequencePresentation=meta.kind;
 const full=draft.filter(x=>x!==null).length;box.append(note(mosaic?t('Выбери фрагмент, затем нажми клетку. Собери зигзагом от 1 к 4: верхний ряд слева направо, нижний справа налево. На стыках совпадают исходные символы.','Select a piece, then tap a cell. Assemble the zigzag from 1 to 4: upper row left to right, lower row right to left. The original symbols must meet.'):t('Выбери событие, затем его отметку на шкале. Если в уликах есть поправка часов, используй эталонное время.','Select an event, then its time on the timeline. If clues establish a clock offset, use reference time.')));
 if(meta.corrected)box.append(E('p',t('Шкала уже приведена к эталонному времени; отметки карточек могут отличаться.','The timeline uses reference time; timestamps on the event cards may differ.'),'q24-board-note'));
 const chooser=E('section',null,'q24-board-pool');chooser.setAttribute('aria-label',mosaic?t('Фрагменты записки','Note pieces'):t('Карточки событий','Event cards'));chooser.append(E('h3',mosaic?t('Фрагменты','Pieces'):t('Карточки событий','Event cards')));
 const stat=E('p',full+'/'+ids.length+' '+t('размещено','placed')+' · '+(sequencePick?t('Выбрано: ','Selected: ')+txt(task.options.find(o=>o.id===sequencePick)?.label):t('Сначала выбери карточку','Choose a card first')),'q24-board-status');stat.setAttribute('aria-live','polite');stat.dataset.boardStatus='1';chooser.append(stat);
 const pick=(id)=>draftChanged(()=>{sequencePick=sequencePick===id?null:id});
 function pieceText(o){const label=txt(o.label);if(!mosaic)return label;const [left,right]=meta.connectors[o.id],prefix=left+' → '+right+' · ';if(label.startsWith(prefix))return label.slice(prefix.length);if(label.startsWith(left)&&label.endsWith(right))return label.slice(left.length,label.length-right.length).trim();return label}
 const pool=E('div',null,'q24-board-options');for(const o of task.options){const where=draft.indexOf(o.id),selected=sequencePick===o.id,b=action('',()=>pick(o.id),'q24-board-piece'+(selected?' is-selected':'')+(where>=0?' is-placed':''),'select-piece',true);b.dataset.optionId=o.id;b.setAttribute('aria-pressed',String(selected));if(mosaic){const [left,right]=meta.connectors[o.id];b.append(append(E('span',null,'q24-piece-connectors'),E('span',left),E('span','→','q24-piece-arrow'),E('span',right)))}b.append(E('strong',pieceText(o)),where<0?E('small',t('В наборе','In tray')):E('small',t('Клетка','Slot')+' '+(where+1)+' · '+t('можно переместить','can move')));if(o.detail)b.append(E('small',txt(o.detail)));pool.append(b)}chooser.append(pool);box.append(chooser);
 const grid=E('div',null,mosaic?'q24-mosaic-grid':'q24-time-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',mosaic?t('Мозаика 2×2','2×2 mosaic'):t('Временная шкала','Timeline'));
 const place=(index)=>draftChanged(()=>{if(sequencePick){draft=SequenceBoard.place(draft,sequencePick,index,ids);sequencePick=null}else if(draft[index])sequencePick=draft[index]});
 const remove=(index)=>draftChanged(()=>{if(sequencePick===draft[index])sequencePick=null;draft=SequenceBoard.remove(draft,index,ids)});
 const entrances=['left','left','top','right'],exits=['right','bottom','left','left'],pathSymbols=['→','↴','←','■'];
 for(let i=0;i<ids.length;i++){
  const id=draft[i],o=task.options.find(x=>x.id===id),cell=E('div',null,mosaic?'q24-mosaic-cell':'q24-time-cell');cell.dataset.slotIndex=String(i);if(mosaic)cell.classList.add('q24-mosaic-pos-'+i);
  const mark=E('span',mosaic?String(i+1)+' '+pathSymbols[i]:meta.marks[i],mosaic?'q24-mosaic-mark':'q24-time-mark');mark.dataset.timeMark=mosaic?'':meta.marks[i];cell.append(mark);
  const button=action('',()=>place(i),mosaic?'q24-mosaic-slot':'q24-time-slot','place-piece',true);button.dataset.slotIndex=String(i);button.dataset.placedId=id||'';button.setAttribute('aria-label',(mosaic?t('Клетка ','Cell ')+(i+1):t('Отметка ','Time ')+meta.marks[i])+': '+(o?pieceText(o):t('пусто','empty')));button.setAttribute('aria-pressed',String(!!id&&sequencePick===id));if(sequencePick&&sequencePick===id)button.classList.add('is-selected');
  if(o){button.append(E('strong',pieceText(o),'q24-slot-label'));if(mosaic){const [left,right]=meta.connectors[id],a=E('span',left,'q24-mosaic-edge edge-'+entrances[i]),b=E('span',right,'q24-mosaic-edge edge-'+exits[i]);a.setAttribute('aria-label',t('Входной символ ','Incoming symbol ')+left);b.setAttribute('aria-label',t('Выходной символ ','Outgoing symbol ')+right);if(i>0&&draft[i-1]&&meta.connectors[draft[i-1]][1]===left)a.classList.add('q24-edge-match');if(i<ids.length-1&&draft[i+1]&&meta.connectors[draft[i+1]][0]===right)b.classList.add('q24-edge-match');button.append(a,b)}}else button.append(E('span',sequencePick?t('Разместить сюда','Place here'):t('Пустая клетка','Empty slot'),'q24-slot-empty'));
  if(o&&sequencePick&&sequencePick!==id)button.append(E('small',draft.includes(sequencePick)?t('Поменять местами','Swap tiles'):t('Заменить карточку','Replace card'),'q24-slot-hint'));
  if(!sequencePick&&!o)button.disabled=true;
  cell.append(button);if(o){const back=action(t('Вернуть ↗','Return ↗'),()=>remove(i),'q24-btn q24-piece-return','return-piece',true);back.dataset.slotIndex=String(i);back.setAttribute('aria-label',t('Вернуть в набор: ','Return to tray: ')+pieceText(o));cell.append(back)}grid.append(cell)
 }
 box.append(grid);const ctl=actions(action(t('Сбросить размещение','Clear placement'),()=>draftChanged(()=>{draft=SequenceBoard.blank(ids.length);sequencePick=null}),'q24-btn','clear-draft',true));if(sequencePick)ctl.append(action(t('Снять выбор','Deselect'),()=>draftChanged(()=>{sequencePick=null}),'q24-btn','cancel-piece',true));box.append(ctl);return box
}

function sequence(task){
 const box=E('div'),list=E('div',null,'q24-sequence-list');box.append(note(t('Переставь фрагменты стрелками в нужном порядке.','Move fragments with the arrows into the correct order.')));
 for(const [i,id] of draft.entries()){const o=task.options.find(x=>x.id===id);const up=action('↑',()=>draftChanged(()=>{[draft[i-1],draft[i]]=[draft[i],draft[i-1]]}),'q24-mini','move-up',true),down=action('↓',()=>draftChanged(()=>{[draft[i],draft[i+1]]=[draft[i+1],draft[i]]}),'q24-mini','move-down',true);for(const b of [up,down])b.dataset.optionId=id;up.disabled=i===0;down.disabled=i===draft.length-1;up.setAttribute('aria-label',t('Выше: ','Move up: ')+txt(o.label));down.setAttribute('aria-label',t('Ниже: ','Move down: ')+txt(o.label));const row=append(E('div',null,'q24-sequence-row'),E('span',String(i+1).padStart(2,'0'),'q24-seq-index'),optLabel(o),append(E('div',null,'q24-seq-controls'),up,down));row.dataset.orderId=id;list.append(row)}
 box.append(list);return box
}
function match(task){
 const box=append(E('div',null,'q24-match'),note(t('Выбери единственную подходящую пару для каждого элемента.','Assign a unique matching target to every item.')));
 for(const [i,o] of task.options.entries()){const label=E('label',txt(o.label));const select=E('select',null,'q24-select');select.id='q24-match-'+i;select.dataset.action='match';select.dataset.optionId=o.id;select.dataset.mutates='1';label.htmlFor=select.id;const empty=E('option',t('Выбрать пару','Choose match'));empty.value='';select.append(empty);
  for(const z of task.targets){const opt=E('option',txt(z.label));opt.value=z.id;opt.dataset.targetId=z.id;opt.disabled=Object.entries(draft).some(([k,v])=>k!==o.id&&v===z.id);select.append(opt)}select.value=draft[o.id]||'';select.addEventListener('change',()=>draftChanged(()=>{if(select.value)draft={...draft,[o.id]:select.value};else{const next={...draft};delete next[o.id];draft=next}}));box.append(append(E('div',null,'q24-match-row'),label,select))}
 return box
}
function spatial(task,inspect){
 const box=E('div');box.append(note(inspect?t('Осмотри отмеченные зоны. Выбери все подходящие объекты; повторный клик снимает выбор.','Inspect the marked areas. Choose all relevant objects; click again to deselect.'):t('Выбирай точки в порядке маршрута. Повторный клик удаляет точку; можно очистить маршрут.','Select points in route order. Click again to remove a point, or clear the route.')));
 const canvas=E('div',null,'q24-spatial'+(inspect?' q24-inspection':''));canvas.setAttribute('aria-label',inspect?t('Поле осмотра','Inspection field'):t('Карта маршрута','Route map'));if(!inspect&&draft.length>1){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),poly=document.createElementNS(ns,'polyline');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('q24-route-svg');poly.setAttribute('points',draft.map(id=>{const o=task.options.find(x=>x.id===id);return o.x+','+o.y}).join(' '));poly.setAttribute('vector-effect','non-scaling-stroke');svg.append(poly);canvas.append(svg)}
 let detailBox=E('div',t('Выбери точку, чтобы отметить её.','Select a point to mark it.'),'q24-hotspot-detail');detailBox.id='q24-spatial-detail';
 const legend=E('div',null,'q24-legend');
 const toggle=(o)=>{draftChanged(()=>{draft=draft.includes(o.id)?draft.filter(x=>x!==o.id):[...draft,o.id];});const det=document.getElementById('q24-spatial-detail');if(det&&o.detail)det.textContent=txt(o.detail)};
 for(const [i,o] of task.options.entries()){const selected=draft.includes(o.id),idx=draft.indexOf(o.id),label=txt(o.label);const b=action(selected?(inspect?'✓':String(idx+1)):String(i+1),()=>toggle(o),'q24-marker qx'+o.x+' qy'+o.y,'select-node',true);b.dataset.optionId=o.id;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',label);b.title=label;canvas.append(b);
  const x=action('',()=>toggle(o),'','select-node-legend',true);x.dataset.optionId=o.id;x.setAttribute('aria-pressed',String(selected));x.append(E('span',String(i+1).padStart(2,'0'),'q24-legend-index'),E('span',label));legend.append(x)}
 const selected=draft.map(id=>task.options.find(o=>o.id===id)).filter(Boolean);const route=E('div',selected.length?selected.map(o=>txt(o.label)).join(inspect?' · ':' → '):t('Ничего не выбрано','Nothing selected'),'q24-route');route.dataset.selectedRoute='1';box.append(canvas,legend,detailBox,route,actions(action(t('Очистить выбор','Clear selection'),()=>draftChanged(()=>{draft=[]}),'q24-btn','clear-draft',true)));return box
}
function dial(task){
 const box=append(E('div',null,'q24-dial'),note(t('Введи код из найденной информации.','Enter the code derived from the clues.'))),screen=E('div',null,'q24-dial-screen');screen.setAttribute('aria-label',t('Введённый код','Entered code'));
 const slots=task.answer.length;for(let i=0;i<slots;i++)screen.append(E('span',draft[i]||'—','q24-digit'));box.append(screen);
 const grid=E('div',null,'q24-keys');for(const d of ['1','2','3','4','5','6','7','8','9','clear','0','back']){const b=action(d==='clear'?t('Сброс','Clear'):d==='back'?'⌫':d,()=>draftChanged(()=>{if(d==='clear')draft=[];else if(d==='back')draft=draft.slice(0,-1);else if(draft.length<slots)draft=[...draft,d]}),'q24-key'+(['clear','back'].includes(d)?' q24-key-action':''),'dial-key',true);b.dataset.digit=d;if(d==='back')b.setAttribute('aria-label',t('Удалить цифру','Delete digit'));if(!['clear','back'].includes(d)&&draft.length>=slots)b.disabled=true;grid.append(b)}box.append(grid);return box
}
function validDraft(task){
 switch(task.type){case 'choice':return typeof draft==='string'&&draft!=='';case 'dial':return draft.length===task.answer.length;case 'match':return Object.keys(draft).length===task.options.length;case 'sequence':return SequenceBoard.complete(draft,task.options.map(x=>x.id));default:return Array.isArray(draft)&&draft.length>0}
}
function submit(){
 if(stale||run.phase!=='playing'||run.answerAccepted)return;
 if(!validDraft(stage().task)){feedback=t('Сначала заполни ответ.','Complete the answer first.');feedbackKind='is-error';renderRun();return}
 mutate(c=>Core.check(c,run,draft,Date.now()),res=>{
  if(run.phase==='passed'){resetDraft();renderRun(true);return}
  switch(res.status){case 'incorrect':feedback=t('Пока неверно. Проверь улики: повторный ответ через 60 секунд.','Not correct yet. Recheck the clues: try again in 60 seconds.');feedbackKind='is-error';break;
    case 'cooldown':feedback=t('Пока можно изучать улики; дождись окончания паузы.','Keep examining clues while the pause runs.');feedbackKind='is-error';break;
    case 'proof-required':feedback=t('Ответ верный. Добавь точный комплект доказательств — штрафа нет.','Your answer is correct. Add the exact set of supporting evidence — no penalty.');feedbackKind='is-good';break;
    case 'invalid':feedback=t('Проверь, что ответ полностью заполнен.','Make sure the answer is complete.');feedbackKind='is-error';break;
    default:feedback='';feedbackKind='';
  }
  renderRun()
 })
}
function renderTask(s){
 const task=s.task,layout=sequenceLayout(s),presentationLabel=layout?.kind==='mosaic'?t('Мозаика · 2×2','Mosaic · 2×2'):layout?.kind==='timeline'?t('Временная шкала','Timeline'):(types[task.type]||task.type),p=append(E('section',null,'q24-section'),eyebrow('02 / '+t('ЗАДАНИЕ','TASK')),E('span',presentationLabel,'q24-task-type'),E('p',txt(s.question),'q24-question'));p.dataset.taskType=task.type;
 const host=E('div');host.dataset.taskControls='1';
 if(task.type==='choice'||task.type==='multiselect')host.append(basicOptions(task,task.type==='choice'));
 else if(task.type==='sequence')host.append(layout?sequenceBoard(s,layout):sequence(task));
 else if(task.type==='match')host.append(match(task));
 else if(task.type==='map'||task.type==='inspect')host.append(spatial(task,task.type==='inspect'));
 else if(task.type==='dial')host.append(dial(task));
 if(run.answerAccepted)host.querySelectorAll('[data-mutates]').forEach(x=>x.disabled=true);
 p.append(host);
 const b=action(t('Проверить ответ','Check answer'),submit,'q24-primary q24-big','submit',true);b.id='q24-submit';b.disabled=!validDraft(task)||run.answerAccepted||run.cooldownUntil>Date.now();
 const msg=E('div',feedback||(run.answerAccepted?t('Верно! Теперь добавь нужные доказательства.','Correct! Now add the required proof.'):'') ,'q24-feedback '+(feedbackKind||(run.answerAccepted?'is-good':'')));msg.id='q24-feedback';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 const cooldown=E('p','','q24-note');cooldown.id='q24-cooldown';cooldown.setAttribute('aria-live','off');p.append(actions(b),cooldown,msg);
 if(expertRun()){p.append(note(t('Режим эксперта: подсказки отключены.','Expert mode: hints disabled.')));return p}const hints=append(E('div',null,'q24-hints'),E('h3',t('Подсказки','Hints')),note(t('Открывай по одной, если застрял.','Reveal one at a time if you are stuck.')));
 const btn=action(t('Показать следующую подсказку','Reveal next hint')+' · '+run.hintsUsed+'/'+s.hints.length,()=>mutate(c=>Core.hint(c,run),()=>renderRun()),'q24-btn','hint',true);btn.disabled=run.hintsUsed>=s.hints.length;hints.append(btn);
 if(run.hintsUsed){const list=E('ol',null,'q24-hint-list');for(const h of s.hints.slice(0,run.hintsUsed))list.append(E('li',txt(h)));hints.append(list)}p.append(hints);return p
}
function updateCooldown(){
 if(!run||run.phase!=='playing')return;
 const b=document.getElementById('q24-submit'),label=document.getElementById('q24-cooldown');if(!b||!label)return;
 const left=Math.max(0,Math.ceil((run.cooldownUntil-Date.now())/1000));
 if(left>0){const msg=t('Повторная попытка через ','Try again in ')+left+' '+t('сек. Можно изучать улики.','s. You can examine clues.');if(label.textContent!==msg)label.textContent=msg;b.disabled=true;b.dataset.cooldown='1'}
 else{const msg=run.answerAccepted?t('Ответ принят; требуется доказательство.','Answer accepted; proof required.'):'';if(label.textContent!==msg)label.textContent=msg;delete b.dataset.cooldown;b.disabled=stale||writing||run.answerAccepted||!validDraft(stage().task)}
}
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted&&current&&key){try{if(localStorage.getItem(key)!==rawSnapshot)conflict()}catch{announceFail()}}});
window.addEventListener('popstate',()=>{if(!staticCase&&!currentHash()&&!current){catalogFilter=readFilter();catalogMechanics=readMechanics();renderCatalog(false)}});
route()
})();

});
