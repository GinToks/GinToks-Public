/* X22/X23 — drawn establishing shots, not evidence. All observations are
   authored only from each case's public opening or its current scene.
   Do not infer the time from the user's clock or simulate weather at random. */
(()=>{'use strict';
const old=document.getElementById('quest-root'),modern=document.getElementById('gtnc-root'),root=old||modern;if(!root)return;
const ru=document.documentElement.lang==='ru',T=(a,b)=>ru?a:b,txt=x=>typeof x==='string'?x:x?.[ru?'ru':'en']||'';
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e};
const B=(str,fn,cls='ssv-button')=>{let b=E('button',cls,str);b.type='button';b.addEventListener('click',fn);return b};
const L=(ru,en)=>({ru,en}),spot=(x,y,name,description)=>({x,y,name,description});
const scenes={
 newyear:{art:'square',time:L('До полуночи','Before midnight'),weather:L('Зима · свежий снег','Winter · fresh snow'),place:L('Площадь у ратуши','Town Hall square'),light:'night',source:L('Вводная сцена: до полуночи, праздничная площадь и свежий снег.','Opening scene: before midnight, the festive square and fresh snow.'),spots:[
  spot(21,62,L('Площадь','Square'),L('Свежий снег лежит на краях праздничной площади.','Fresh snow lies at the edges of the festive square.')),
  spot(50,27,L('Ратуша','Town Hall'),L('На фасаде ратуши сияют гирлянды.','Garlands light the Town Hall facade.')),
  spot(78,57,L('Праздничное освещение','Festive lights'),L('Тёплый свет гирлянд выделяется в зимних сумерках.','Warm festive lights stand out against the winter darkness.'))]},
 tram17:{art:'tram',time:L('Вечер выставки','Exhibition evening'),weather:L('Зима · свежий снег','Winter · fresh snow'),place:L('Зимняя транспортная выставка','Winter transport exhibition'),light:'night',source:L('Вводная сцена: на выставке затихают голоса; вдоль путей свежий снег.','Opening scene: voices fade at the exhibition; fresh snow lines the tracks.'),spots:[
  spot(21,77,L('Пути','Tracks'),L('Пути проходят вдоль свежего снега.','Tracks run beside fresh snow.')),
  spot(50,43,L('Вагон','Carriage'),L('На стоянке выставочного комплекса находится вагон.','A carriage stands in the exhibition complex bay.')),
  spot(82,25,L('Ангар','Shed'),L('Из ангара доносится гул оборудования — часть обстановки вводной.','Equipment hums in the shed, as described in the opening.'))]},
 hotel:{art:'hotel',time:L('Рассвет','Dawn'),weather:L('Погода не указана','Weather not specified'),place:L('Гостиница перед утром','Hotel before morning'),light:'dawn',source:L('Вводная сцена: ночь подходит к концу, действие начинается в гостинице.','Opening scene: the night is nearly over, and the case begins at a hotel.'),spots:[
  spot(23,61,L('Стойка','Reception desk'),L('У стойки регистрации начинается история.','The story begins at the reception desk.')),
  spot(51,26,L('Вестибюль','Lobby'),L('Вестибюль обозначает пространство гостиницы; детали условны.','The lobby locates the hotel setting; the visual details are illustrative.')),
  spot(78,49,L('Почтовая комната','Mail room'),L('Управляющий встречает следователя в закрытой почтовой комнате.','The manager meets the investigator in the locked mail room.'))]},
 'city-silent-bell':{art:'tower',time:L('19:00 · время известного события','19:00 · known event time'),weather:L('Погода не указана','Weather not specified'),place:L('Северная пристань · городская башня','North Quay · city tower'),light:'dusk',source:L('Вводная сообщает о назначенном городском сигнале в 19:00. Это время события, не текущие часы игры.','The opening gives 19:00 as the scheduled bell time. This is the event time, not the current in-game clock.'),spots:[
  spot(23,44,L('Городские здания','City buildings'),L('Архив и ратуша входят в городскую обстановку.','The archive and Town Hall are part of the city setting.')),
  spot(51,29,L('Башня','Tower'),L('Башня — часть известной вводной. Её механизм здесь не показан.','The tower belongs to the public opening; its mechanism is not shown.')),
  spot(81,63,L('Пристань','Quay'),L('Северная пристань — район городской истории.','North Quay is the district of this city story.'))]},
 'city-empty-platform':{art:'station',time:L('17:00 · время известного события','17:00 · known event time'),weather:L('Погода не указана','Weather not specified'),place:L('Вокзал Северной пристани','North Quay station'),light:'afternoon',source:L('Вводная сообщает, что посетители пришли к выставке в 17:00. Платформа — известное место события.','The opening says visitors arrived for the exhibition at 17:00. The platform is the stated setting.'),spots:[
  spot(19,47,L('Вокзал','Station'),L('Площадка расположена на городском вокзале.','The setting is the city station.')),
  spot(49,58,L('Платформа','Platform'),L('Вводная называет пустую площадку; её причины не изображены.','The opening names an empty platform; its cause is not depicted.')),
  spot(81,38,L('Место объявлений','Notice area'),L('В истории упоминаются афиши. Содержание и разрешения исследуются отдельно.','The story mentions posters. Their contents and permits are examined separately.'))]},
 'universe-silent-pier':{art:'pier',time:L('21:00 · начало дела','21:00 · case opening'),weather:L('Дождь закончился','Rain has stopped'),place:L('Латунная гавань · причал C-3','Brass Harbor · pier C-3'),light:'night',source:L('Вводная прямо сообщает: 21:00, на причале C-3 дождь закончился.','The opening explicitly states: 21:00, rain has stopped at pier C-3.'),spots:[
  spot(19,62,L('Вода','Water'),L('Гавань после дождя. Отражения — иллюстрация, а не следы.','Harbor after the rain. Reflections are illustrative, not traces.')),
  spot(51,38,L('Причал C-3','Pier C-3'),L('Сектор C-3 — названное во вводной место задания.','Sector C-3 is the assignment location named in the opening.')),
  spot(82,25,L('Служебное здание','Service building'),L('Рабочее пространство причала. Улики и маркировки остаются в игровом осмотре.','The pier work area. Clues and markings remain in the playable inspection.'))]},
 'universe-last-edition':{art:'newsroom',time:L('17 ноября · вечерний выпуск','17 November · evening edition'),weather:L('Погода не указана','Weather not specified'),place:L('Латунная гавань · редакция','Brass Harbor · newsroom'),light:'night',source:L('Вводная сообщает дату 17 ноября и вечернюю газету; точный час и погода не указаны.','The opening names 17 November and the evening newspaper; exact time and weather are not specified.'),spots:[
  spot(18,42,L('Рабочий стол','Desk'),L('Редакция — место проверки печатной истории, не исчезновения предмета.','The newsroom is where the printed story is checked, not a missing object.')),
  spot(52,30,L('Газета','Newspaper'),L('Вечерний выпуск упомянут во вводной без иллюстрации его содержания.','The evening edition is named in the opening without depicting its contents.')),
  spot(81,53,L('Редакционная папка','Editorial folder'),L('Сравнение документов выполняется отдельно, в самом расследовании.','Document comparison takes place separately in the investigation.'))]},
 'city-amber-notice':{art:'townhall',time:L('18:05 · начало дела','18:05 · case opening'),weather:L('Погода не указана','Weather not specified'),place:L('Латунная гавань · ратуша','Brass Harbor · Town Hall'),light:'dusk',source:L('Вводная: 18:05 у ратуши. Сумеречное освещение условно, погода не указана.','Opening: 18:05 at Town Hall. Dusk lighting is illustrative; weather is not specified.'),spots:[
  spot(20,46,L('Бронзовые фонари','Bronze lamps'),L('Фонари ратуши обозначают городскую вечернюю обстановку.','Town Hall lamps establish the city evening setting.')),
  spot(51,25,L('Верхние окна','Upper windows'),L('Окна — нейтральная часть условного фасада, не доказательство.','The windows are a neutral part of the illustrated facade, not evidence.')),
  spot(81,68,L('Велосипеды','Bicycles'),L('Обычные городские велосипеды в условной сцене.','Ordinary city bicycles in this illustrative scene.'))]},
 'city-amber-notice-recheck':{art:'townhall',time:L('Следующее утро','Next morning'),weather:L('Погода не указана','Weather not specified'),place:L('Ратуша и городской архив','Town Hall and City Archive'),light:'morning',source:L('Вводная продолжения указывает следующее утро у ратуши и архива.','The follow-up opening identifies the next morning at Town Hall and the Archive.'),spots:[
  spot(20,46,L('Ратуша','Town Hall'),L('Знакомый городской фасад при дневном освещении.','The familiar municipal facade in daylight.')),
  spot(51,25,L('Окна','Windows'),L('Дневное освещение — обозначение нового утра, не улика.','Daylight indicates the new morning, not a clue.')),
  spot(81,68,L('Улица','Street'),L('Городские места остаются нейтральной обстановкой.','The city locations remain neutral context.'))]}
};
const colors={night:['#0b172c','#476275','#182e40','#263846','#0d1721','#e6b777'],dusk:['#354262','#c1836d','#26354a','#3b3d4c','#1d2634','#f2ca89'],afternoon:['#7795ac','#c6bd9f','#829699','#4d6267','#334a50','#eee0bb'],dawn:['#516980','#e7ba9c','#657784','#4f5c69','#2c3948','#ffdaab'],morning:['#8cb9c9','#e4dcc7','#77958e','#526e71','#3a5054','#fff0c4']};
let serial=0;
const rect=(x,y,w,h,fill,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const path=(d,fill,stroke='',width=1)=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"':'')+'/>';
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
function windows(x,y,n,m,dx,dy,col){let a='';for(let j=0;j<m;j++)for(let i=0;i<n;i++)a+=rect(x+i*dx,y+j*dy,10,15,col,1);return a}
function lamp(x,y,lit){return '<g>'+path('M'+x+' '+y+'v-92q0 -9 10 -9h12','none','#566367',5)+rect(x+15,y-105,17,17,lit?'#e7c181':'#64747b',3)+(lit?circle(x+23,y-96,26,'#f1bb5c28'):'')+path('M'+(x-12)+' '+y+'h24','none','#718083',4)+'</g>'}
function facade(x,y,w,h,p,kind='city'){
 const [sky,haze,far,mid,near,light]=p;
 let a=rect(x,y,w,h,mid)+rect(x+6,y+9,w-12,h-12,near)+path('M'+(x-5)+' '+y+'l'+(w/2+5)+' -26 '+(w/2+5)+' 26Z',far)+rect(x+w*.43,y+h-56,w*.15,56,'#243139',2);
 a+=windows(x+22,y+29,Math.max(1,Math.floor((w-32)/30)),Math.max(1,Math.floor((h-58)/35)),30,35,kind==='hall'?'#43515b':light+'b0');return a
}
function art(desc){
 const p=colors[desc.light]||colors.night,[sky,haze,far,mid,near,light]=p,n='ssv'+(++serial),a=[];
 a.push('<svg viewBox="0 0 720 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><linearGradient id="'+n+'sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+haze+'"/></linearGradient><linearGradient id="'+n+'ground" x2="0" y2="1"><stop stop-color="'+mid+'"/><stop offset="1" stop-color="'+near+'"/></linearGradient><radialGradient id="'+n+'glow"><stop stop-color="'+light+'" stop-opacity=".5"/><stop offset="1" stop-color="'+light+'" stop-opacity="0"/></radialGradient></defs>');
 a.push(rect(0,0,720,380,'url(#'+n+'sky)'),path('M0 166l39 -22 27 7 28 -21 38 13 40 -16 47 6 36 -20 65 15 28 -23 44 14 29 -15 43 9 44 -15 46 14 43 -5 31 16 32 -10 39 15 23 -6v127H0Z',far+'d0'),rect(0,250,720,130,'url(#'+n+'ground)'));
 // Deliberately atmospheric tableaux, no legible documents, identifying codes,
 // real photographs, hidden route marks or reconstructed evidence.
 if(desc.art==='square'||desc.art==='townhall'){
  a.push(facade(26,153,140,110,p),facade(554,159,142,107,p),facade(205,114,310,151,p,'hall'),path('M200 110l160 -45 160 45Z',far),rect(339,35,42,45,mid),path('M333 35l27 -26 27 26Z',near),rect(343,45,34,10,near,2));
  a.push(path('M170 264l180 -18 180 18M265 380l80 -115M455 380l-80 -115','none',mid,3),lamp(116,282,true),lamp(586,282,true));
  if(desc.art==='square'){
   for(let i=0;i<8;i++){const y=108+(i%2)*3;a.push(circle(235+i*35,y,4.2,light),circle(235+i*35,y+1,13,'#edc78d29'))}
   a.push(path('M0 324q95 -7 166 4t190 6q111 -6 216 -13t148 3v56H0Z','#c7dce0'),path('M0 276q72 -6 135 0l38 8 -103 3L0 287Z','#d4e5e9'),path('M550 277l170 -6v18l-180 -3Z','#dae9ec'),path('M55 332l58 -38 33 32M650 333l-35 -40 -37 36','none','#d2e8eb88',7));
  }else{
   a.push(rect(524,183,40,44,'#4e585a',2),rect(529,188,30,31,'#827e71'));
   for(const x of [560,631])a.push(circle(x-11,292,11,'#89969a'),circle(x+13,292,11,'#89969a'),path('M'+(x-11)+' 292l11 -17 13 17h-24l8 -13m3 -4l13 -3','none','#343f42',3))
  }
 }else if(desc.art==='tram'){
  a.push(path('M64 252V115L360 34l296 81v137Z',mid),path('M86 251v-122l274 -74 274 74v122Z',near),path('M64 115l296 -81 296 81','none',far,9),rect(164,132,392,124,'#17272d',3),rect(186,156,352,98,'#685858',10),rect(198,166,328,40,'#233e4b',4),windows(209,174,10,1,32,28,light),rect(195,218,334,13,'#b48461'),circle(234,257,17,'#0e181d'),circle(484,257,17,'#0e181d'),path('M384 156V107h85','none','#74878d',4),path('M0 320L354 261 720 320M0 360l359 -81 361 81','none','#828f95',7),path('M0 309l226 -34 -80 105H0ZM720 309l-226 -34 80 105h146Z','#d8e6e9'));
  a.push(lamp(602,247,true))
 }else if(desc.art==='pier'){
  a.push(rect(0,240,720,140,'#274658'),path('M0 280q67 -9 147 1t157 -1 175 0 241 -4M0 306q75 -7 160 0t170 -2 180 2 210 -7M15 339h154m79 7h115m131 -9h212','none','#92a9ad80',2));
  a.push(path('M168 246h458l94 85v49H306Z','#3c4248'),path('M168 246h458l94 85M224 261h432m-362 33h404m-342 35h363M430 245l106 135M543 245l114 135','none','#617074',3));
  a.push(facade(486,105,174,137,p,'hall'),rect(351,146,101,96,near),path('M342 146l59 -31 60 31Z',mid),rect(382,164,34,33,light+'88'),lamp(253,273,desc.light==='night'||desc.light==='late'),lamp(430,292,true));
  if(desc.variant==='return'){a.push(path('M0 291q72 -6 120 0t130 1M9 323h130m18 19h65','none','#c4bc9970',2))}
 }else if(desc.art==='tower'){
  a.push(facade(15,159,145,112,p),facade(554,151,154,120,p),rect(299,87,122,186,mid),path('M285 91l75 -54 75 54Z',near),rect(314,107,92,55,far,2),path('M338 155v-25q0 -22 22 -22 22 0 22 22v25Z',near),path('M345 145h30','none',mid,4),rect(335,211,45,62,near),path('M188 271h344l188 73v36H0v-36Z',mid),path('M188 287h344l188 73M311 279l-71 101m169 -101 71 101','none',near,4),lamp(132,299,true),lamp(594,299,true))
 }else if(desc.art==='station'){
  a.push(rect(62,107,596,143,mid),path('M42 111L360 44l318 67Z',far),rect(79,123,562,118,near),windows(108,150,12,2,43,33,light+'99'),rect(75,239,570,37,mid),path('M0 304l720 -23v99H0Z','#59656b'),path('M0 320l720 -26M0 347l720 -33M0 372l720 -35','none','#8f9da0',5),rect(575,168,105,71,'#404a50',3),rect(583,178,89,48,'#837f72',2),path('M0 276h720','none','#ccab74',4))
 }else if(desc.art==='hotel'){
  a.push(rect(34,90,652,183,mid),rect(51,106,618,151,near),rect(269,126,180,102,haze,4),path('M359 126v102M269 174h180','none',mid,4),path('M59 273l596 0 65 107H0Z',far),rect(70,200,270,82,'#645b55',4),rect(75,191,261,12,'#8e7d6b'),rect(490,122,112,150,'#566267',3),rect(501,134,91,129,'#30434e',2),circle(577,203,3,light),lamp(141,197,true),rect(650,115,23,156,mid))
 }else{
  a.push(rect(40,70,640,225,mid),rect(58,90,600,183,near),rect(94,117,185,118,haze,4),path('M186 117v118M94 175h185','none',mid,3),rect(374,112,220,131,'#4a5154',3),path('M385 150h197M385 183h197M385 215h197','none','#77817e',4),path('M0 277h720l-7 103H7Z',far),rect(111,217,485,84,'#64605c',6),rect(127,203,452,23,'#8a7b6f',5),path('M278 203l64 -30 62 12 -51 26Z','#d4c4a3'),path('M356 207l48 -22 56 13 -46 15Z','#bda98f'),rect(488,191,57,23,'#847563',2),lamp(167,213,true))
 }
 a.push(rect(0,0,720,6,'#101c24'),rect(0,374,720,6,'#101c24'),'</svg>');return a.join('')
}
const memory=new Map();
function readState(x,key){const id=x.key+'|'+key;let s=memory.get(id);if(!s){s={seen:new Set(),pick:-1};memory.set(id,s);if(memory.size>64)memory.delete(memory.keys().next().value)}return s}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motion(x){return !reduced.matches&&(x.modern?x.r.fx:window.GTCinematic?.mode?.())!=='off'}
function sceneFrame(x,desc,key){
 const state=readState(x,key),wrap=E('section','ssv-frame'),figure=E('figure','ssv-figure'),img=E('div','ssv-art');img.innerHTML=art(desc);figure.append(img);
 if(motion(x))wrap.dataset.ssvMotion='on';
 const status=E('div','ssv-overview'),clock=E('span','ssv-chip',txt(desc.time)),weather=E('span','ssv-chip',txt(desc.weather));status.append(E('strong','ssv-district',txt(desc.place)),clock,weather);
 const controls=E('div','ssv-hotspots');controls.setAttribute('role','group');controls.setAttribute('aria-label',T('Осмотр обстановки','Look around the scene'));
 const note=E('figcaption','ssv-observation');note.setAttribute('aria-live','polite');const counter=E('span','ssv-counter');counter.setAttribute('aria-live','polite');
 const buttons=[];
 const draw=()=>{for(const [i,b]of buttons.entries()){b.setAttribute('aria-pressed',String(state.pick===i));b.classList.toggle('ssv-seen',state.seen.has(i));b.textContent=state.seen.has(i)?'✓':'+'}
  note.replaceChildren();if(state.pick<0)note.append(E('span','',T('Осмотрись. Нажми на точку, если хочешь задержаться.','Look around. Tap a point if you want to linger.')));
  else{const obj=desc.spots[state.pick];note.append(E('strong','',txt(obj.name)),E('span','',txt(obj.description)))}counter.textContent=state.seen.size+'/'+desc.spots.length};
 for(let i=0;i<desc.spots.length;i++){const p=desc.spots[i],b=B('',()=>{state.pick=i;state.seen.add(i);draw()},'ssv-hotspot');b.style.left=p.x+'%';b.style.top=p.y+'%';b.setAttribute('aria-label',T('Осмотреть: ','Observe: ')+txt(p.name));b.title=txt(p.name);buttons.push(b);controls.append(b)}
 img.append(controls);figure.append(note);
 const footer=E('div','ssv-footer');footer.append(E('small','',T('Иллюстрация обстановки • не улика','Illustrative setting • not evidence')),counter);
 const equivalent=E('details','ssv-equivalent');equivalent.append(E('summary','',T('Текстовое описание','Text description')),E('p','',txt(desc.source)));const list=E('ul');for(const s of desc.spots){const li=E('li');li.append(E('strong','',txt(s.name)+' — '),E('span','',txt(s.description)));list.append(li)}equivalent.append(list);
 wrap.append(status,figure,footer,equivalent);draw();return wrap
}
function currentScene(x,base){
 // Only canonical progression boundaries; the 20:50 frame is explicitly
 // historical and not presented as the live investigation's current time.
 if(x.id==='universe-silent-pier'){
  const id=x.stage?.id;
  if(id==='initial')return {...base,time:L('20:50 · первый обход (предшествующий вид)','20:50 · initial patrol (earlier view)'),weather:L('Погода этого вида не указана','Weather for this view not specified'),source:L('Текущий этап прямо предлагает вернуться к обстановке 20:50; это предшествующий вид, не часы текущего момента.','This stage explicitly returns to the 20:50 setting: an earlier view, not a live clock.')};
  if(id==='witness')return {...base,time:L('Конец смены','End of shift'),weather:L('Дождь закончился к 21:00','Rain had stopped by 21:00'),source:L('Текущий этап говорит о конце смены, без точного часа.','The current stage refers to the end of the shift, without an exact hour.')};
  if(id==='return')return {...base,time:L('21:15 · повторный обход','21:15 · repeat patrol'),weather:L('Дождь закончился к 21:00','Rain had stopped by 21:00'),variant:'return',source:L('Текущий этап прямо называет 21:15. Изменения, важные для ответа, нужно увидеть в игровом сравнении.','The current stage explicitly states 21:15. Answer-relevant changes must be observed in the playable comparison.')};
  return {...base,time:L('После повторного обхода','After the repeat patrol'),weather:L('Дождь закончился к 21:00','Rain had stopped by 21:00'),variant:'return',source:L('После повторного обхода расследование продолжается; точные часы проверяются по открытым материалам.','The investigation continues after the repeat patrol; exact timestamps are checked against reviewed materials.')};
 }
 // In other dossiers the stated hour refers to the opening/event, not an
 // assumed minute-by-minute simulation clock.
 return {...base,time:base.time,source:base.source}
}
function ctx(){try{return window.GTInvestigationJournal?.context?.()||null}catch{return null}}
let scheduled=false;
function scan(){
 scheduled=false;const x=ctx();if(!x||!scenes[x.id])return;const base=scenes[x.id],opening=x.opening||x.r.phase==='briefing';
 if(opening){
  const step=x.modern?Number(x.r.introIndex||0):Number(root.querySelector('.q24-opening')?.dataset.gtPrologueStep||0);if(step!==0||root.querySelector('.ssv-intro'))return;
  const frame=sceneFrame(x,base,'opening');let host;
  if(motion(x)){host=E('div','ssv-intro');host.append(frame)}
  else{host=E('details','ssv-intro ssv-quiet');host.append(E('summary','',T('Осмотреть сцену (без эффектов)','Look around the scene (no effects)')),frame)}
  if(x.modern){const artNode=root.querySelector('.gtnc-prologue-art');if(!artNode)return;artNode.classList.add('ssv-replaced');artNode.after(host)}
  else{const content=root.querySelector('.q24-opening-content');if(!content)return;content.prepend(host)}
  return
 }
 if(!['stage','playing'].includes(x.r.phase)||!x.header)return;
 // Never label a historical revisit as the live stage.
 if(x.modern){const h=root.querySelector('h1');if(!root.querySelector('.gtnc-puzzle')||h&&x.stage&&h.textContent!==txt(x.stage.title))return}
 const desc=currentScene(x,base),id=x.stage?.id||String(x.index),key=x.key+'|'+id+'|'+txt(desc.time),current=root.querySelector('.ssv-strip');
 if(current?.dataset.ssvKey===key)return;current?.remove();
 const strip=E('details','ssv-strip');strip.dataset.ssvKey=key;const summary=E('summary','ssv-strip-summary');summary.append(E('span','ssv-strip-icon','◉'),E('span','ssv-strip-label',txt(desc.place)),E('span','ssv-strip-time',txt(desc.time)),E('span','ssv-strip-weather',txt(desc.weather)));strip.append(summary,sceneFrame(x,desc,'stage/'+id));x.header.after(strip)
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});document.addEventListener('gtnc:render',schedule);schedule();
})();
