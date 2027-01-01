(()=>{'use strict';
const L=(ru,en)=>({ru,en}),E=(tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el},A=(el,...nodes)=>{el.append(...nodes);return el};
const B=(text,fx,cls='gtpl-btn')=>{const b=E('button',text,cls);b.type='button';b.addEventListener('click',fx);return b};
const top=(ctx,title,desc)=>{ctx.host.replaceChildren();const box=E('div','','gtpl-wrap');box.append(E('h3',title),E('p',desc,'gtpl-caption'));ctx.host.append(box);return box};
const feedback=(box,ctx)=>{const p=E('p',ctx.state.feedback||'','gtpl-feedback');p.setAttribute('role','status');box.append(p)};
const fail=(ctx,text,render)=>{ctx.state.feedback=text;ctx.save();render(ctx)};
const option=(box,label,detail,fx)=>{const b=B('',fx,'gtpl-btn gtpl-option');b.append(E('strong',label),E('span',detail));box.append(b);return b};
const read=(ctx,text)=>ctx.lang==='ru'?text.ru:text.en;

/* TEAM / two complementary roles on ONE device. */
function teamRoles(ctx){
 const {t,state,save,complete}=ctx,w=top(ctx,t('Два журнала мастерской','Two workshop logs'),t('Локальный кооператив: передавайте один экран друг другу. Это не сетевая комната и не синхронизация смартфонов.','Local co-op: pass one screen between players. This is not a network room or smartphone sync.'));
 state.role=state.role==='inventory'?'inventory':'signal';
 const tabs=E('div','','gtpl-pair');
 for(const [role,label] of [['signal',t('Специалист по сигналам','Signal specialist')],['inventory',t('Специалист по журналу','Log specialist')]]){const b=B(label,()=>{state.role=role;state.feedback='';save();teamRoles(ctx)});b.setAttribute('aria-pressed',String(state.role===role));tabs.append(b)}
 w.append(tabs);
 const signal=state.role==='signal';
 w.append(E('h4',signal?t('Два независимых датчика','Two independent sensors'):t('Выдача ключей','Key checkout')),E('p',signal?t('Отбой произошёл в 21:18. Найди устройство, где оба индикатора показали «СТОП» одновременно. Один сигнал не считается.','The outage occurred at 21:18. Find the unit where both indicators read STOP at the same time. One signal is not enough.'):t('Найди ключ, который был выдан до 21:18 и возвращён после 21:18.','Find the key checked out before 21:18 and returned after 21:18.')));
 const rows=signal?[['L-14',t('СТОП / НОРМА','STOP / OK')],['Q-07',t('СТОП / СТОП','STOP / STOP')],['M-23',t('НОРМА / НОРМА','OK / OK')]]:[['K-08','21:02 → 21:10'],['K-19','21:12 → 21:24'],['K-26','21:20 → 21:32']];
 const div=E('div','','gtpl-grid');const correct=signal?'Q-07':'K-19';
 for(const [id,value] of rows){const b=option(div,id,value,()=>{if(id===correct){state[state.role+'Done']=true;state.feedback=t('Факт подтверждён. Передай экран другому специалисту.','Fact verified. Pass the screen to the other specialist.');save();teamRoles(ctx)}else fail(ctx,t('Проверь оба условия.','Check both conditions.'),teamRoles)});b.setAttribute('aria-pressed',String(state[state.role+'Done']&&id===correct));}
 w.append(div,E('p',t('Приборы: ','Sensors: ')+(state.signalDone?'✓':'…')+' · '+t('Журнал: ','Log: ')+(state.inventoryDone?'✓':'…'),'gtpl-status'));
 const next=B(t('Передать две находки','Submit both findings'),()=>{if(state.signalDone&&state.inventoryDone)complete(t('Два факта: Q-07 и K-19.','Two findings: Q-07 and K-19.'))},'gtpl-btn gtpl-primary');next.disabled=!(state.signalDone&&state.inventoryDone);w.append(next);feedback(w,ctx);
}
function teamMatch(ctx){
 const {t,complete}=ctx,w=top(ctx,t('Стол координатора','Coordinator’s desk'),t('Соедини находки Q-07 и K-19. В журнале обслуживания три записанных маршрута. Совпадение должно быть двойным.','Combine findings Q-07 and K-19. The maintenance log has three routes. Both must match.'));
 const rows=[[t('Северная витрина','North display'),'Q-07 / K-08'],[t('Сервисная стойка','Service station'),'Q-07 / K-19'],[t('Входной терминал','Entry terminal'),'L-14 / K-19']];
 rows.forEach(([title,detail],i)=>option(w,title,detail,()=>i===1?complete(t('Подтверждена сервисная стойка.','Service station confirmed.')):fail(ctx,t('Совпадение одной находки недостаточно.','One finding alone is not enough.'),teamMatch)));feedback(w,ctx);
}

/* SAMPLES / fictional instrument outputs; no actual lab procedures. */
const samples=[
 {id:'X',title:L('Неизвестный образец X','Unknown sample X'),pattern:L('● ○ ●','● ○ ●'),texture:L('полосы','stripes')},
 {id:'A',title:L('Каталог A','Catalogue A'),pattern:L('● ○ ●','● ○ ●'),texture:L('точки','dots')},
 {id:'B',title:L('Каталог B','Catalogue B'),pattern:L('● ○ ●','● ○ ●'),texture:L('полосы','stripes')},
 {id:'C',title:L('Каталог C','Catalogue C'),pattern:L('○ ● ○','○ ● ○'),texture:L('полосы','stripes')}
];
function labSamples(ctx){
 const {t,state,save,complete}=ctx,w=top(ctx,t('Лабораторный сканер','Laboratory scanner'),t('Сравни неизвестный виртуальный образец с тремя карточками каталога. Два вымышленных режима прибора дают условные признаки: рисунок и текстуру. Это игровая имитация, не реальные лабораторные инструкции.','Compare an unknown virtual sample with three catalogue cards. Two fictional scan modes reveal symbolic pattern and texture. This is a game simulation, not real laboratory instructions.'));
 if(!state.tests||typeof state.tests!=='object')state.tests={};const tests=state.tests;
 const grid=E('div','','gtpl-sample-grid');
 for(const s of samples){
  const card=E('article','','gtpl-sample');card.append(E('h4',read(ctx,s.title)));
  for(const [kind,label] of [['pattern',t('Скан рисунка','Pattern scan')],['texture',t('Скан текстуры','Texture scan')]]){
   const key=s.id+'-'+kind,on=tests[key]===true;const row=E('div','','gtpl-test');
   const b=B(label,()=>{tests[key]=true;state.feedback='';save();labSamples(ctx)});b.setAttribute('aria-pressed',String(on));
   row.append(b,E('output',on?read(ctx,s[kind]):'—','gtpl-result'));card.append(row);
  }
  grid.append(card);
 }
 w.append(grid);const ready=samples.every(s=>['pattern','texture'].every(kind=>tests[s.id+'-'+kind]===true));
 const total=samples.reduce((n,s)=>n+['pattern','texture'].filter(k=>tests[s.id+'-'+k]===true).length,0);
 w.append(E('p',t('Проверено: ','Scans complete: ')+total+'/8','gtpl-status'),E('h4',t('Какой каталог совпал по обоим признакам?','Which catalogue matches both traits?')));
 for(const s of samples.slice(1)){const b=B(read(ctx,s.title),()=>{if(!ready)return;if(s.id==='B')complete(t('Образец B совпал по независимым признакам.','Sample B matches both independent traits.'));else fail(ctx,t('Совпадение только одного признака недостаточно.','One matching trait is not enough.'),labSamples)});b.disabled=!ready;w.append(b)}
 feedback(w,ctx);
}

/* MAP / exact actual graph for a fictional district. */
const places=[{id:'a',label:L('Склад','Depot'),icon:'S',x:50,y:55},{id:'b',label:L('Мастерская','Workshop'),icon:'W',x:150,y:55},{id:'c',label:L('Часовая площадь','Clock square'),icon:'◷',x:250,y:55},{id:'d',label:L('Закрытый мост','Closed bridge'),icon:'×',x:50,y:170},{id:'e',label:L('Сад','Garden'),icon:'◇',x:150,y:170},{id:'f',label:L('Архив','Archive'),icon:'A',x:250,y:170}];
const roads=[['a','b'],['a','d'],['d','e'],['b','e'],['e','c'],['c','f'],['e','f']];
const isRoad=(a,b)=>roads.some(r=>r[0]===a&&r[1]===b||r[0]===b&&r[1]===a);
function mapRoute(ctx){
 const {t,state,save,complete}=ctx,w=top(ctx,t('Маршрут курьера','Courier route'),t('Склад → архив. На Часовой площади надо поставить отметку; мост закрыт. Прокладывай путь по линиям карты, не возвращаясь в уже посещённую точку.','Depot → archive. A checkpoint at Clock square is required; the bridge is closed. Follow map lines without returning to a visited point.'));
 if(!Array.isArray(state.route)||state.route[0]!=='a'||state.route.some((x,i)=>x==='d'||!places.some(p=>p.id===x)||i>0&&(!isRoad(state.route[i-1],x)||state.route[i-1]==='f'))||new Set(state.route).size!==state.route.length)state.route=['a'];
 const route=state.route,map=E('div','','gtpl-map');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 225');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','gtpl-map-roads');svg.setAttribute('aria-hidden','true');
 for(const [a,b] of roads){const p=places.find(x=>x.id===a),q=places.find(x=>x.id===b),l=document.createElementNS(ns,'line');l.setAttribute('x1',p.x);l.setAttribute('x2',q.x);l.setAttribute('y1',p.y);l.setAttribute('y2',q.y);const active=route.some((x,i)=>i>0&&(route[i-1]===a&&x===b||route[i-1]===b&&x===a));l.setAttribute('class',a==='d'||b==='d'?'gtpl-road-blocked':active?'gtpl-road-active':'gtpl-road');svg.append(l)}map.append(svg);
 places.forEach(p=>{const b=B('',()=>{const last=route[route.length-1];if(p.id==='d'||route.includes(p.id)||!isRoad(last,p.id)||last==='f'){fail(ctx,t('Этот переход недоступен. Выбери соседнюю точку.','That move is unavailable. Choose a neighboring point.'),mapRoute);return;}route.push(p.id);state.feedback='';save();mapRoute(ctx)},'gtpl-btn gtpl-map-node');b.dataset.point=p.id;b.append(E('span',p.icon,'gtpl-map-icon'),E('strong',read(ctx,p.label)));b.setAttribute('aria-pressed',String(route.includes(p.id)));b.disabled=p.id==='d'||route.includes(p.id);map.append(b)});
 w.append(map,E('p',route.map(x=>read(ctx,places.find(p=>p.id===x).label)).join(' → '),'gtpl-status'));
 const controls=E('div','','gtpl-pair'),undo=B(t('← Отменить шаг','← Undo step'),()=>{if(route.length>1){route.pop();state.feedback='';save();mapRoute(ctx)}});undo.disabled=route.length<=1;
 controls.append(undo,B(t('Сбросить маршрут','Reset route'),()=>{state.route=['a'];state.feedback='';save();mapRoute(ctx)}));w.append(controls);
 const valid=route[route.length-1]==='f'&&route.includes('c');
 const submit=B(t('Подтвердить маршрут','Confirm route'),()=>{if(valid)complete(t('Маршрут через Часовую площадь подтверждён.','Route via Clock square verified.'));else fail(ctx,t('Нужны отметка на площади и финиш в архиве.','The square checkpoint and archive finish are required.'),mapRoute)},'gtpl-btn gtpl-primary');submit.disabled=!valid;w.append(submit);feedback(w,ctx);
}

/* ALIBI / timeline ordering, then cross-check facts. */
const chronology=[
 {id:'delivery',time:'18:05',title:L('Курьер оставляет папку','Courier leaves the folder')},
 {id:'camera',time:'18:12',title:L('Камера: Вера выходит из архива','Camera: Vera leaves the archive')},
 {id:'window',time:'18:18',title:L('Папка в последний раз на столе','Folder last seen on the desk')},
 {id:'log',time:'18:23',title:L('Журнал: Лев входит в архив','Log: Lev enters the archive')},
 {id:'missing',time:'18:28',title:L('Папку объявляют пропавшей','Folder reported missing')}
];
const initialOrder=['log','delivery','missing','camera','window'];
function timeline(ctx){
 const {t,state,save,complete}=ctx,w=top(ctx,t('Пять разрозненных записей','Five scattered records'),t('Восстанови последовательность по времени. Сначала добавь раннюю запись, затем следующую. При ошибке можно убрать последний шаг.','Rebuild the sequence by time. Add the earliest record, then the next. Undo the latest step if needed.'));
 if(!Array.isArray(state.order)||state.order.some(x=>!chronology.some(c=>c.id===x))||new Set(state.order).size!==state.order.length)state.order=[];
 const chosen=state.order;
 const rows=E('div','','gtpl-grid');
 initialOrder.forEach(id=>{const x=chronology.find(r=>r.id===id);const b=option(rows,x.time,read(ctx,x.title),()=>{if(!chosen.includes(id)){chosen.push(id);state.feedback='';save();timeline(ctx)}});b.disabled=chosen.includes(id)});
 w.append(rows,E('h4',t('Твоя хронология','Your timeline')));
 const list=E('ol','','gtpl-timeline');chosen.forEach(id=>{const x=chronology.find(r=>r.id===id);if(x)list.append(E('li',x.time+' — '+read(ctx,x.title)))});if(!list.children.length)list.append(E('li',t('Пока пусто','Empty for now')));w.append(list);
 const actions=E('div','','gtpl-pair'),undo=B(t('← Убрать последнее','← Undo latest'),()=>{chosen.pop();state.feedback='';save();timeline(ctx)});undo.disabled=!chosen.length;actions.append(undo,B(t('Сбросить','Reset'),()=>{state.order=[];state.feedback='';save();timeline(ctx)}));w.append(actions);
 const verify=B(t('Проверить хронологию','Check chronology'),()=>{if(chosen.join(',')===chronology.map(x=>x.id).join(','))complete(t('Временное окно: 18:18–18:28.','Time window: 18:18–18:28.'));else fail(ctx,t('Порядок не совпадает с отметками времени.','The order does not match the timestamps.'),timeline)},'gtpl-btn gtpl-primary');verify.disabled=chosen.length!==chronology.length;w.append(verify);feedback(w,ctx);
}
function alibi(ctx){
 const {t,complete}=ctx,w=top(ctx,t('Окно исчезновения','Window of disappearance'),t('Папка ещё лежала на столе в 18:18, а в 18:28 её уже не было. Найди человека с подтверждённым доступом именно в это окно. Это не доказательство вины.','The folder was on the desk at 18:18 and missing by 18:28. Find the person with verified access in that window. This does not establish guilt.'));
 const rows=[[t('Вера','Vera'),t('Камера: покинула архив в 18:12; после не входила.','Camera: left at 18:12 and did not return.')],[t('Лев','Lev'),t('Журнал: вход в архив в 18:23.','Log: entered archive at 18:23.')],[t('Мира','Mira'),t('Касса: обслуживание посетителя 18:15–18:31.','Till: assisted a visitor from 18:15–18:31.')],[t('Курьер','Courier'),t('Доставил папку в 18:05, ушёл в 18:07.','Delivered the folder at 18:05, left at 18:07.')]];
 rows.forEach(([title,body],i)=>option(w,title,body,()=>i===1?complete(t('Доступ подтверждён у Льва. Вина не установлена.','Lev had verified access. Guilt is not established.')):fail(ctx,t('Сопоставь подтверждённое время с окном исчезновения.','Compare the verified time with the disappearance window.'),alibi)));feedback(w,ctx);
}

(window.GTNewCaseModules??=[]).push(
 {id:'practice-lab-workshop',title:L('Два сигнала в мастерской','Two signals at the workshop'),summary:L('Короткий кооператив: два игрока на одном экране сопоставляют приборы.','Short co-op: two players on one screen cross-check instruments.'),intro:L('Мастерская декоративных витрин остановилась в 21:18. Кто-то уже винит питание, но есть два независимых журнала. Разделитесь на специалистов, соберите находки и проверьте маршрут обслуживания.','The decorative-display workshop stopped at 21:18. Power is already being blamed, but there are two independent logs. Split roles, collect findings and verify the maintenance route.'),level:'medium',minutes:6,mechanicKeys:['team','match'],mechanics:[L('Локальная команда','Local team'),L('Сопоставление','Matching')],stages:[{id:'roles',title:L('Два специалиста','Two specialists'),story:L('Каждый проверяет свой журнал.','Each specialist checks their log.'),hint:L('На первом приборе нужны два сигнала; в журнале время должно попасть внутрь окна.','The instrument needs both signals; the time must fall inside the log window.'),render:teamRoles},{id:'match',title:L('Сверка','Cross-check'),story:L('Соедини два подтверждённых кода.','Combine two verified codes.'),hint:L('Маршрут должен совпадать по обоим кодам.','The route must match both codes.'),render:teamMatch}],ending:L('Причина локализована без необоснованных обвинений: команда сверила два независимых журнала.','The cause was localized without unsupported accusations: the team cross-checked two independent logs.')},
 {id:'practice-lab-samples',title:L('Отпечаток из каталога','Print from the catalogue'),summary:L('Проведи условные сканирования и сравни независимые признаки.','Run symbolic scans and compare independent traits.'),intro:L('У музейной карточки стёрся номер. Куратор просит найти её место в вымышленном каталоге. Виртуальный прибор показывает два независимых признака.','A museum card has lost its catalogue number. The curator wants it matched to a fictional catalogue. A virtual scanner reveals two independent traits.'),level:'medium',minutes:5,mechanicKeys:['samples'],mechanics:[L('Сравнение образцов','Sample comparison')],stages:[{id:'scan',title:L('Два скана','Two scans'),story:L('Сравни рисунок и текстуру.','Compare pattern and texture.'),hint:L('Один совпавший признак встречается у нескольких образцов.','One matching trait appears in several samples.'),render:labSamples}],ending:L('Обе проверки независимо указали на одну карточку каталога.','Both independent checks pointed to the same catalogue card.')},
 {id:'practice-lab-route',title:L('Курьер и закрытый мост','Courier and the closed bridge'),summary:L('Проложи маршрут по вымышленной карте, учитывая ограничение.','Plot a route on a fictional map under a constraint.'),intro:L('Архив ждёт папку. Курьер должен оставить отметку на Часовой площади, но один из переходов временно закрыт. Найди путь по карте.','The archive is waiting for a folder. The courier must check in at Clock square, but one crossing is temporarily closed. Find a path on the map.'),level:'medium',minutes:4,mechanicKeys:['map'],mechanics:[L('Маршрут по карте','Map route')],stages:[{id:'route',title:L('По карте квартала','District map'),story:L('Выбирай только соединённые точки.','Choose only connected points.'),hint:L('Иногда короткий путь не проходит через обязательную точку.','Sometimes the shortest path misses a required checkpoint.'),render:mapRoute}],ending:L('Папка дошла в архив с необходимой отметкой, а маршрут подтверждён.','The folder reached the archive with the required checkpoint and a verified route.')},
 {id:'practice-lab-alibi',title:L('Папка между отметками','Folder between timestamps'),summary:L('Восстанови хронологию и проверь алиби по временному окну.','Rebuild the timeline and check alibis against a time window.'),intro:L('В читальном зале пропала папка с выставочными эскизами. Пять записей разложены в случайном порядке. Важно установить окно исчезновения, а затем проверять доступ, не обвиняя никого без доказательств.','A folder of exhibition sketches is missing from a reading room. Five records are shuffled. Establish the disappearance window and check access without accusing anyone without proof.'),level:'medium',minutes:7,mechanicKeys:['alibi','sequence'],mechanics:[L('Хронология','Timeline'),L('Алиби','Alibi')],stages:[{id:'timeline',title:L('Разрозненные записи','Scattered records'),story:L('Собери события от раннего к позднему.','Arrange events from earliest to latest.'),hint:L('Начни с самой ранней отметки.','Start with the earliest timestamp.'),render:timeline},{id:'alibi',title:L('Проверка доступа','Access check'),story:L('Определи подтверждённый доступ в найденном окне.','Identify verified access in the established window.'),hint:L('Доступ и вина — разные вещи.','Access and guilt are different things.'),render:alibi}],ending:L('Ты восстановил окно исчезновения и установил, чьи действия нужно дополнительно проверить, не выдумывая виновного.','You reconstructed the disappearance window and identified whose actions warrant further checking without inventing a culprit.')}
);
})();
