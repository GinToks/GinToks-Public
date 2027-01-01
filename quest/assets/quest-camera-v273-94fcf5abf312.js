(()=>{'use strict';const ru=document.documentElement.lang==='ru';
/* Each schematic uses only the objects, identifiers and times in its revealed source. */
const tr=(a,b)=>ru?a:b;
const obj=(type,x,y,w,h,mark,label,extra={})=>({type,x,y,w,h,mark,label,...extra});
const F=(time,place,env,items)=>({time,place,env,items});
const box=(x,y,w,h,mark,label,color='blue',extra={})=>obj('box',x,y,w,h,mark,label,{color,...extra});
const paper=(x,y,w,h,mark,label,extra={})=>obj('paper',x,y,w,h,mark,label,extra);
const clock=(x,y,w,h,mark,label)=>obj('clock',x,y,w,h,mark,label);
const display=(x,y,w,h,mark,label,extra={})=>obj('display',x,y,w,h,mark,label,extra);
const sign=(x,y,w,h,mark,label)=>obj('sign',x,y,w,h,mark,label);
const tag=(x,y,w,h,mark,label,shape='rect',extra={})=>obj('tag',x,y,w,h,mark,label,{shape,...extra});
const person=(x,y,w,h,mark,label)=>obj('person',x,y,w,h,mark,label);
const scenes={
'field-academy/frame':[
 F('09:12',tr('Приёмный стол','Intake desk'),'intake',[
 obj('bag',296,164,188,208,'N-1',tr('Пакет: треугольная бирка N-1','Bag: triangular N-1 tag'),{shape:'triangle'}),
 paper(76,284,166,91,'N-1/09:12',tr('Лист у приёмного стола N-1/09:12','Intake desk sheet N-1/09:12')),
 box(566,245,170,135,'N-2',tr('Коробка N-2 с круглой биркой','Box N-2 with a round tag'),'brown',{shape:'circle'}),
 obj('poster',586,61,140,126,'',tr('Старый плакат: эмблема без номера','Old poster: badge without a number'))])],
'field-academy/frames':[
 F('11:09',tr('Часы камеры','Camera clock'),'display',[
 display(68,58,445,115,tr('ИСКРА-D: КАРТОЧКА ВЫДАНА','SPARK-D: CARD ISSUED'),tr('Табло уже выдало карточку','The board shows card issued'),{font:23}),
 obj('cube',530,204,120,105,'',tr('Кубик ещё на подставке','Cube still on stand'))]),
 F('11:12',tr('Часы камеры','Camera clock'),'display',[
 person(178,124,165,245,tr('Лёня','Lyonya'),tr('Лёня забирает I-4','Lyonya collects I-4')),
 tag(315,258,94,58,'I-4',tr('Бирка I-4','I-4 tag')),
 obj('stand',530,202,120,105,'',tr('Кубик снят: подставка пуста','Cube removed: empty stand'))])],
'newyear/frames':[
 F('23:18',tr('Северный стенд','North display'),'display',[
 box(280,185,240,150,'DEMO',tr('Синий DEMO, целый кружок','Blue DEMO, intact circle'),'blue',{shape:'circle'})]),
 F('23:19',tr('Южная арка P-5','Southern arch P-5'),'door',[
 sign(84,69,120,61,'P-5',tr('Южная арка P-5','Southern arch P-5')),
 person(285,115,148,262,tr('Лев','Lev'),tr('Лев с Z-31','Lev with Z-31')),
 box(430,238,170,125,'Z-31',tr('Z-31 без складского штампа','Z-31 without depot stamp'),'brown')]),
 F('23:20',tr('Дверь D-7','Door D-7'),'door',[
 sign(80,67,120,61,'D-7',tr('Дверь D-7','Door D-7')),
 box(322,185,240,170,'Z-31',tr('Белая бирка Z-31 и непрерывная дуга пломбы','White Z-31 tag and unbroken seal arc'),'brown',{shape:'arc'}),
 paper(580,275,154,83,'D-7/23:20',tr('Отметка приёмщика D-7/23:20','Receiver mark D-7/23:20'))]),
 F('23:22',tr('Опустевшая коробка','Empty carton'),'intake',[
 box(270,175,260,175,'P-12',tr('Красная пустая коробка P-12 со вскрытой лентой','Empty red P-12 carton with opened packing tape'),'red',{open:true})])],
'hotel/phone':[
 F('',tr('Личный телефон','Personal phone'),'desk',[
 obj('phone',295,89,210,270,'03:17',tr('На экране личного телефона 03:17','Personal phone displays 03:17'))])],
'hotel/clock-proof':[
 F(tr('Кадр 1','Frame 1'),tr('Два источника времени','Two clock sources'),'desk',[
 display(80,116,272,145,'03:10',tr('Терминал 03:10','Terminal 03:10'),{sub:tr('ТЕРМИНАЛ','TERMINAL')}),
 clock(494,74,177,177,'03:17',tr('Почтовые часы 03:17','Mail clock 03:17'))]),
 F(tr('Кадр 2','Frame 2'),tr('Позднее','Later'),'desk',[
 display(80,116,272,145,'03:17',tr('Терминал 03:17','Terminal 03:17'),{sub:tr('ТЕРМИНАЛ','TERMINAL')}),
 clock(494,74,177,177,'03:24',tr('Почтовые часы 03:24','Mail clock 03:24'))])],
'postcard-case/camera-stills':[
 F('17:22',tr('Стол','Table'),'table',[obj('postcard',292,215,208,112,'',tr('Открытка лежит на столе','Postcard on table'))]),
 F('17:26',tr('Стол','Table'),'table',[obj('postcard',292,215,208,112,'',tr('Открытка ещё на столе','Postcard still on table'))]),
 F('17:29',tr('Стол','Table'),'table',[obj('empty',292,215,208,112,'',tr('Стол пуст','Table empty'))]),
 F('17:32',tr('Стол','Table'),'table',[obj('empty',292,215,208,112,'',tr('Стол всё ещё пуст','Table remains empty'))])],
'night-fund/nina-photos':[
 F('18:18',tr('Полка R04','Shelf R04'),'shelf',[
 sign(72,79,122,51,'R04',tr('Полка R04','Shelf R04')),paper(300,165,205,147,tr('ФОТО','PHOTOS'),tr('Лист с рубрикой «фото»','Reception sheet labeled photos'))]),
 F('18:26',tr('Полка R17','Shelf R17'),'shelf',[
 sign(72,79,122,51,'R17',tr('Полка R17','Shelf R17')),paper(300,165,205,147,tr('ПРИЁМ ОПИСЕЙ','INVENTORY RECEPTION'),tr('Штамп приёма описей на R17','Inventory reception stamp on R17'),{stamp:true})]),
 F('18:40',tr('Полка R23','Shelf R23'),'shelf',[
 sign(72,79,122,51,'R23',tr('Полка R23','Shelf R23')),sign(302,165,204,70,tr('КАРТЫ','MAPS'),tr('Новая табличка «карты»','New maps label')),obj('empty',290,250,230,92,'',tr('На снимке нет папки с описями','The photograph does not show the inventory folder'))])],
'night-clock/frame-description':[
 F('',tr('Единый кадр A-61','Single frame A-61'),'desk',[
 clock(63,47,146,146,'19:25',tr('Настенные часы 19:25','Wall clock 19:25')),
 display(490,56,242,113,'19:18',tr('Дисплей станции 19:18','Reference display 19:18')),
 obj('envelope',274,286,239,111,'A-61',tr('Ярлык конверта A-61','Envelope label A-61')),
 obj('cup',562,287,68,73,'',tr('Стакан на стойке','Cup on counter')),
 obj('poster',638,178,99,93,'19:30',tr('Старый плакат 19:30','Old 19:30 poster'))])],
'night-clock/nina-metadata':[
 F('',tr('Кадр A-61 и метаданные','A-61 frame and metadata'),'desk',[
 clock(64,85,162,162,'19:25',tr('Настенные часы 19:25, не эталонный экран','Wall clock 19:25, not reference display')),
 paper(278,97,197,122,'A-60 / 19:11',tr('Контрольный A-60: эталон 19:11','Control A-60: reference 19:11')),
 paper(500,97,235,122,'< 19:20',tr('A-61 снят до 19:20','A-61 photographed before 19:20')),
 tag(330,278,160,63,'A-61',tr('Ручная подпись файла A-61','Manual A-61 filename'))])],
'night-letter/symbol-legend':[
 F('',tr('Контрольная карточка','Calibration card'),'desk',[
 obj('symbol',84,153,140,155,'□ / B',tr('Квадрат соответствует B','Square corresponds to B'),{shape:'square'}),
 obj('symbol',250,153,140,155,'△ / A',tr('Треугольник соответствует A','Triangle corresponds to A'),{shape:'triangle'}),
 obj('symbol',416,153,140,155,'○ / D',tr('Круг соответствует D','Circle corresponds to D'),{shape:'circle'}),
 obj('symbol',582,153,140,155,'◇ / C',tr('Ромб соответствует C','Diamond corresponds to C'),{shape:'diamond'})])],
'night-letter/seal-photo':[
 F('',tr('Снимок F-7','F-7 photograph'),'desk',[
 paper(86,83,482,306,'F-7',tr('Идентификатор F-7','ID F-7'),{blank:true}),
 obj('symbol',119,183,123,136,'□',tr('Левый оттиск: квадрат','Left impression: square'),{shape:'square'}),
 obj('symbol',268,183,123,136,'△',tr('Средний оттиск: треугольник','Middle impression: triangle'),{shape:'triangle'}),
 obj('symbol',417,183,123,136,'○',tr('Правый оттиск: круг','Right impression: circle'),{shape:'circle'}),
 tag(610,140,110,58,'F-6',tr('Соседний контрольный снимок F-6','Adjacent control image F-6'))]),
 F('',tr('Контрольная карточка','Calibration card'),'desk',[
 obj('symbol',84,153,140,155,'□ / 2',tr('Квадрат = 2','Square = 2'),{shape:'square'}),
 obj('symbol',250,153,140,155,'△ / 0',tr('Треугольник = 0','Triangle = 0'),{shape:'triangle'}),
 obj('symbol',416,153,140,155,'○ / 4',tr('Круг = 4','Circle = 4'),{shape:'circle'}),
 obj('symbol',582,153,140,155,'◇ / 9',tr('Ромб = 9','Diamond = 9'),{shape:'diamond'})])],
'night-letter/identity-proof':[
 F('',tr('Осмотр F-7','F-7 inspection'),'desk',[
 obj('envelope',92,126,287,188,'F-7',tr('Бирка F-7 и целая пломба','F-7 tag and intact seal'),{seal:true}),
 tag(441,132,174,90,'D4',tr('Металлическая метка D4','Metal plate D4')),
 paper(436,258,272,106,'□ △ ○ = 204',tr('Снимок: □△○ = 204','Photo: □△○ = 204'))]),
 F('',tr('Реестр и соседние идентификаторы','Register and adjacent IDs'),'desk',[
 paper(75,109,282,123,'F-7 / B A D = 204',tr('Реестр B A D = 204','Register B A D = 204')),
 paper(416,109,312,123,'F-7 / 240 / D9',tr('Матрица другого порядка F-7/240/D9','Different ordering F-7/240/D9')),
 tag(171,288,130,67,'F-6',tr('Отдельный ID F-6','Separate ID F-6')),tag(504,288,130,67,'F-8',tr('Отдельный ID F-8','Separate ID F-8'))])],
'tram17/frame-note':[
 F('21:14',tr('У двери','By the door'),'door',[
 tag(74,114,114,78,'Y-2',tr('Жёлтая карточка инструмента Y-2','Yellow tool label Y-2'),'rect',{color:'yellow'}),
 box(263,174,285,163,'',tr('Синий прямоугольник с металлической биркой и круговой пломбой','Blue rectangle with metal label and circular paper seal'),'blue',{shape:'circle',metal:true}),
 paper(579,287,136,68,'T-71',tr('Старая записка T-71','Old T-71 note')),
 clock(586,54,132,132,'21:14',tr('Часы 21:14','Clock 21:14'))])],
'cinema-signal/camera-log':[
 F('01:58',tr('Панель','Panel'),'display',[paper(288,133,225,172,'N-17',tr('Лист разрешения N-17','N-17 permission sheet'))]),
 F('02:03',tr('Демонстрационная полка','Display shelf'),'shelf',[box(276,168,250,175,'D-2',tr('Пустая D-2, серебристая защёлка','Empty D-2, silver clasp'),'gray',{open:true,clasp:true})]),
 F('02:10',tr('Учебная стойка','Training stand'),'display',[box(278,166,245,175,'',tr('Янтарная бирка и прямоугольный тренировочный предмет','Amber tag and rectangular practice item'),'brown',{amber:true})]),
 F('02:17',tr('Панель','Panel'),'display',[display(82,96,258,112,'FRAME-6',tr('Панель FRAME-6','FRAME-6 panel')),box(442,205,224,145,'',tr('Коробка остаётся на стойке','Box remains on stand'),'brown')]),
 F('02:19',tr('Дверь архива','Archive door'),'door',[person(302,111,166,257,'',tr('Смотритель у двери архива','Caretaker near archive door'))])],
'cinema-signal/display-vs-training':[
 F('02:03',tr('Демонстрационная полка','Display shelf'),'shelf',[box(276,168,250,175,'D-2',tr('Пустая D-2, серебристая защёлка','Empty D-2, silver clasp'),'gray',{open:true,clasp:true})]),
 F('02:10',tr('Учебная стойка','Training stand'),'display',[box(278,166,245,175,'Q-8',tr('Янтарный Q-8 на учебной стойке','Amber Q-8 on training stand'),'brown',{amber:true})])]
};
/* Local illustrated reconstruction. All SVG nodes built as inert DOM, no network,
   no parsing of hidden clues, no answer/progress/state writes. */
const external={
 'newyear/v24-camera-frames':'newyear/frames',
 'tram17/v273-official-frame-note':'tram17/frame-note',
 'cinema-signal/v273-official-camera-log':'cinema-signal/camera-log',
 'hotel/v24-time-shift-phone':'hotel/phone',
 'hotel/v24-case-report-clock-proof':'hotel/clock-proof',
 'postcard-case/v24-time-correction-camera-stills':'postcard-case/camera-stills',
 'night-fund/v24-three-folders-nina-photos':'night-fund/nina-photos',
 'night-clock/v24-reference-points-frame-description':'night-clock/frame-description',
 'night-clock/v24-actual-time-nina-metadata':'night-clock/nina-metadata',
 'night-letter/v24-two-ciphers-symbol-legend':'night-letter/symbol-legend',
 'night-letter/v24-actual-seal-seal-photo':'night-letter/seal-photo',
 'night-letter/v24-season-verdict-identity-proof':'night-letter/identity-proof',
 'cinema-signal/v24-report-display-vs-training':'cinema-signal/display-vs-training',
 'field-academy/v24-camera-basics-frame':'field-academy/frame',
 'field-academy/v24-mixed-timestamps-frames':'field-academy/frames'
};
const NS='http://www.w3.org/2000/svg';
function S(parent,name,attrs={},text){const n=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;parent?.append(n);return n;}
function H(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
const rect=(p,x,y,w,h,fill,stroke='#182722',sw=2,rx=4)=>S(p,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw,rx});
const poly=(p,points,fill,stroke='#182722',sw=2)=>S(p,'polygon',{points,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'});
const line=(p,x1,y1,x2,y2,stroke='#99aa94',sw=2)=>S(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':sw,'stroke-linecap':'round'});
const circ=(p,cx,cy,r,fill,stroke='#24352d',sw=2)=>S(p,'circle',{cx,cy,r,fill,stroke,'stroke-width':sw});
const path=(p,d,stroke='#c5d5ba',sw=3,fill='none')=>S(p,'path',{d,stroke,'stroke-width':sw,fill,'stroke-linecap':'round','stroke-linejoin':'round'});
function text(p,x,y,value,fill='#e8f4dc',size=22,anchor='middle'){if(!value)return;const max=value.length>18?Math.min(size,380/value.length):size;return S(p,'text',{x,y,fill,'font-size':Math.max(11,max),'font-family':'ui-monospace,monospace','font-weight':'700','text-anchor':anchor,'dominant-baseline':'middle'},value)}
function shape(p,kind,cx,cy,r,fill,stroke,sw=3){
 if(kind==='triangle')return poly(p,`${cx},${cy-r} ${cx+r},${cy+r} ${cx-r},${cy+r}`,fill,stroke,sw);
 if(kind==='square')return rect(p,cx-r,cy-r,r*2,r*2,fill,stroke,sw,0);
 if(kind==='diamond')return poly(p,`${cx},${cy-r} ${cx+r},${cy} ${cx},${cy+r} ${cx-r},${cy}`,fill,stroke,sw);
 if(kind==='arc')return path(p,`M${cx-r},${cy+r/2} A${r} ${r} 0 1 1 ${cx+r},${cy+r/2}`,stroke,sw);
 return circ(p,cx,cy,r,fill,stroke,sw);
}
function environment(svg,env){
 rect(svg,0,0,800,440,'#314437','#314437',0,0);
 poly(svg,'0,310 800,310 800,440 0,440','#465246','#465246',0);
 line(svg,0,310,800,310,'#899183',2);line(svg,42,440,275,310,'#6a7868',1);line(svg,756,440,525,310,'#6a7868',1);
 rect(svg,10,10,780,420,'none','#a8b8a270',2,9);
 if(env==='intake'||env==='desk'||env==='table'){
  poly(svg,'28,284 716,284 766,323 80,323','#768278','#27382f',3);poly(svg,'80,323 766,323 766,399 80,399','#4c5b4e','#25382d',3);
  line(svg,96,398,96,439,'#28392f',12);line(svg,746,398,746,439,'#28392f',12);
  rect(svg,52,54,170,123,'#4e6254','#859181',2);
  line(svg,137,54,137,177,'#81917f',2);line(svg,52,115,222,115,'#81917f',2);
  path(svg,'M61 157 L121 67 M148 157 L209 67','#c7d0ac72',5);
 }
 if(env==='shelf'){
  rect(svg,38,62,724,319,'#2f3c33','#788471',3,4);
  for(const yy of [142,235,330]){rect(svg,40,yy,720,12,'#81907f','#303c34',2,0)}
  for(const xx of [245,550])rect(svg,xx,63,12,318,'#5e7160','#2c3d32',2,0);
 }
 if(env==='door'){
  rect(svg,245,30,310,284,'#43564a','#81927e',5,9);rect(svg,280,58,240,254,'#374d40','#24382c',3,3);
  circ(svg,490,216,7,'#c7c28d','#25362c',2);
 }
 if(env==='display'){
  rect(svg,35,45,730,222,'#384b3e','#657965',3,3);
  rect(svg,48,58,704,196,'#243b2e','#5c7760',2,3);
  poly(svg,'198,276 602,276 667,305 133,305','#7c8e78','#263629',3);
  rect(svg,170,305,460,79,'#4b6350','#29372b',3,2);
 }
 // Framing corners drawn into the scene, not evidence.
 for(const [x,y,dx,dy] of [[22,22,32,32],[778,22,-32,32],[22,418,32,-32],[778,418,-32,-32]]){
 line(svg,x,y,x+dx,y,'#b4d7aa',3);line(svg,x,y,x,y+dy,'#b4d7aa',3);
 }
}
function drawObject(svg,item,index,select){
 const {type,x,y,w,h,mark,label}=item,g=S(svg,'g',{transform:`translate(${x} ${y}) scale(${w/200} ${h/140})`,tabindex:0,role:'button','aria-label':label,'data-camera-hotspot':index,class:'qc-hotspot'});S(g,'title',{},label);
 const ink='#1d3227',ivory='#d7debd',dark='#31463a';
 switch(type){
 case 'box':{
 const c={blue:'#6986a0',brown:'#aa946f',red:'#a85e54',gray:'#8c958e'}[item.color]||'#a19473';
 if(item.open){
 poly(g,'15,45 55,20 180,25 190,110 20,120',c,ink,3);poly(g,'20,43 79,16 180,27 146,54','#3e4d3e',ink,3);poly(g,'20,43 4,13 61,0 79,16',c,ink,3);poly(g,'146,54 180,27 199,3 199,31',c,ink,3);
 }else{
 poly(g,'5,34 44,9 194,9 154,34',c,ink,2);poly(g,'154,34 194,9 194,112 154,138','#72806a',ink,2);rect(g,5,34,149,104,c,ink,3,2);
 }
 if(item.metal)rect(g,42,26,68,17,'#b9c9b8',ink,2,2);
 if(item.amber){rect(g,124,39,44,52,'#dbba72',ink,2,2);}
 if(mark&&!(item.shape==='circle'&&mark==='N-2')){rect(g,21,52,112,42,'#e1e4ce',ink,2,3);text(g,77,73,mark,ink,23)}
 if(item.shape){const special=item.shape==='circle'&&mark==='N-2';shape(g,item.shape,special?80:135,special?83:105,special?31:19,ivory,'#384b39',3);if(special)text(g,80,83,mark,ink,17)}
 if(item.clasp)rect(g,136,68,30,21,'#cbd2c8',ink,2,2);
 if(item.open){path(g,'M36 110 L58 94 M70 88 L79 82','#d6c6a2',5)}
 break;}
 case 'bag':
 path(g,'M70 46 Q70 9 100 9 Q130 9 130 46',ivory,9);
 path(g,'M30 43 L170 43 L189 129 Q99 146 12 129 Z',ink,3,'#9b9d76');
 path(g,'M43 54 Q47 91 35 126 M158 55 Q154 95 167 126','#707f65',3);
 shape(g,'triangle',138,52,28,'#e8c87e',ink,3);text(g,138,58,mark,ink,17);break;
 case 'paper':{
 rect(g,8,7,184,126,'#d7dbc0','#65765e',2,5);
 if(item.blank){text(g,100,20,mark,ink,21);break}
 if(item.stamp){rect(g,23,37,154,65,'none','#805e4e',3,0);text(g,100,70,mark,'#614a3f',21)}
 else{text(g,100,69,mark,ink,23);for(const yy of [24,111])line(g,23,yy,177,yy,'#97a18a',2)}
 break;}
 case 'display':{
 rect(g,4,8,192,116,'#202e29','#84998a',3,7);rect(g,14,18,172,78,'#142d24','#657e69',2,4);
 if(item.sub)text(g,100,34,item.sub,'#b2d8af',14);
 text(g,100,item.sub?65:57,mark,'#c4f7bd',item.font||32);
 rect(g,77,124,46,9,'#536551',ink,1,1);rect(g,51,133,98,6,'#71826d',ink,1,1);break;}
 case 'clock':{
 circ(g,100,64,59,'#d7dfca',ink,4);for(let i=0;i<12;i++){const a=i*Math.PI/6;line(g,100+47*Math.sin(a),64-47*Math.cos(a),100+53*Math.sin(a),64-53*Math.cos(a),'#4a6351',2)}
 const [h,m]=String(mark).split(':').map(Number),ma=m*Math.PI/30,ha=(h%12+m/60)*Math.PI/6;
 if(Number.isFinite(ma)&&Number.isFinite(ha)){line(g,100,64,100+42*Math.sin(ma),64-42*Math.cos(ma),ink,4);line(g,100,64,100+29*Math.sin(ha),64-29*Math.cos(ha),ink,6)}
 circ(g,100,64,4,ink,ink,1);rect(g,55,121,90,18,'#253c2e','#897d64',1,3);text(g,100,130,mark,'#e4f0d7',18);break;}
 case 'sign':rect(g,3,18,194,104,'#263f2e','#8b9b81',3,5);text(g,100,70,mark,'#dff1d3',25);break;
 case 'tag':{
 const c=item.color==='yellow'?'#d9c477':'#d7dec4';
 rect(g,10,14,180,112,c,'#6c8067',3,8);circ(g,23,28,5,'#465b49','#465b49',0);text(g,100,74,mark,ink,25);break;}
 case 'poster':rect(g,10,4,180,132,'#bec9ab','#687d65',3,2);if(mark)text(g,100,69,mark,ink,27);else{shape(g,'diamond',100,70,37,'#a5ad90','#526a54',5);circ(g,100,70,20,'#828f73','#4c654d',3)}break;
 case 'person':{
 // Anonymous silhouette; no invented face, outfit or identity details.
 circ(g,100,20,18,'#7c8f76',ink,2);
 path(g,'M65 45 Q100 35 134 45 L151 92 L131 99 L122 73 L119 136 L99 136 L97 85 L92 136 L72 136 L73 75 L49 99 L38 90 Z',ink,3,'#778b71');
 if(mark){rect(g,57,102,86,26,'#d9dfc6',ink,2,3);text(g,100,115,mark,ink,19)}break;}
 case 'phone':
 rect(g,43,0,114,140,'#172a21','#829581',3,11);rect(g,51,13,98,108,'#324f3c','#617760',2,4);text(g,100,62,mark,'#d6f2c8',24);circ(g,100,130,4,'#7b907a',ink,1);break;
 case 'postcard':
 poly(g,'10,15 188,8 193,119 15,131','#d8dfc7','#526f58',3);line(g,100,24,104,116,'#a0af93',2);rect(g,141,25,29,25,'none','#779176',2,1);for(const yy of [67,81,95])line(g,115,yy,174,yy,'#819781',2);break;
 case 'envelope':
 poly(g,'8,14 192,8 192,129 8,135','#d5d9bb','#526c53',3);path(g,'M10 15 L100 82 L190 10 M8 135 L73 70 M192 129 L125 70','#8fa389',2);rect(g,105,93,76,28,'#e0e4cd',ink,2,2);text(g,143,107,mark,ink,20);if(item.seal)circ(g,100,82,14,'#897b58',ink,2);break;
 case 'symbol':{
 rect(g,4,3,192,134,'#d8dfc4','#748975',2,5);shape(g,item.shape,100,55,37,'none','#3b5542',6);
 const suffix=mark.includes('/')?mark.split('/').pop().trim():'';
 if(suffix)text(g,100,115,suffix,ink,29);break;}
 case 'cup':
 path(g,'M40 23 L157 23 L146 133 L56 133 Z',ink,3,'#a6bcac');path(g,'M157 39 Q197 39 186 74 Q179 92 152 85',ivory,5);break;
 case 'cube':
 poly(g,'44,31 102,9 160,31 102,52','#c3d5ab',ink,3);poly(g,'44,31 102,52 102,108 44,87','#8da77e',ink,3);poly(g,'102,52 160,31 160,87 102,108','#6e936c',ink,3);rect(g,26,111,148,19,'#9fae92',ink,2,2);break;
 case 'stand':rect(g,26,111,148,19,'#9fae92',ink,2,2);rect(g,58,130,84,10,'#617c60',ink,1,1);break;
 case 'empty':break;
 }
 // Transparent focus/tap area covers the actual object, not just its number.
 rect(g,0,0,200,140,'transparent','transparent',0,3).setAttribute('class','qc-hit');
 rect(g,1,1,198,138,'none','#e3efae',3,4).setAttribute('class','qc-outline');
 const bead=circ(g,184,15,12,'#1b3729','#d6efbb',2);bead.setAttribute('class','qc-bead');text(g,184,15,String(index+1),'#e8f5d2',14);
 g.addEventListener('click',()=>select(index));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(index)}});
 return g;
}
function camera(wrapper,key){
 const frames=scenes[key];if(!frames||wrapper.dataset.qcCamera==='1')return;
 const content=wrapper.querySelector(':scope > .qe-frame-content'),source=content?.querySelector(':scope > .qe-source-text');if(!content||!source)return;
 wrapper.dataset.qcCamera='1';wrapper.dataset.qcKey=key;
 const panel=H('section','qc-camera');panel.setAttribute('aria-label',tr('Интерактивная реконструкция кадра','Interactive frame reconstruction'));
 const toolbar=H('div','qc-toolbar'),heading=H('strong','qc-title',tr('Реконструкция кадра','Frame reconstruction')),badge=H('span','qc-badge',tr('СХЕМА ПО УЛИКЕ','CLUE-BASED SCHEMATIC'));toolbar.append(heading,badge);
 const viewport=H('div','qc-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440',role:'group','aria-label':tr('Визуальный кадр; предметы доступны для осмотра','Visual frame; objects can be inspected')});viewport.append(svg);
 const topStatus=H('p','qc-frame-status');topStatus.setAttribute('aria-live','polite');
 const nav=H('div','qc-frame-nav');nav.setAttribute('aria-label',tr('Кадры','Frames'));
 const tools=H('div','qc-tools'),caption=H('p','qc-detail',tr('Нажми на предмет, чтобы приблизить его.','Tap an object to inspect it closer.'));caption.setAttribute('aria-live','polite');
 let i=0,zoom=1,selected=null,view='full';
 function btn(label,fn,cls='qc-btn'){const b=H('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
 const out=btn('−',()=>{zoom=Math.max(1,zoom-.5);if(zoom===1){selected=null;view='full'}crop()});out.setAttribute('aria-label',tr('Уменьшить','Zoom out'));
 const inn=btn('+',()=>{zoom=Math.min(3,zoom+.5);crop()});inn.setAttribute('aria-label',tr('Увеличить','Zoom in'));
 const reset=btn(tr('Весь кадр','Full frame'),()=>{selected=null;view='full';zoom=1;caption.textContent=tr('Нажми на предмет, чтобы приблизить его.','Tap an object to inspect it closer.');crop()});
 const zoomStatus=H('span','qc-zoom-value','100%');zoomStatus.setAttribute('aria-live','polite');tools.append(out,zoomStatus,inn,reset);
 const views=H('div','qc-views'),viewButtons=[];
 const viewInfo=H('small','qc-view-info',tr('Области одного кадра, не дополнительные камеры.','Crops of this frame, not additional recordings.'));
 for(const [id,title] of [['full',tr('Обзор','Overview')],['left',tr('Слева','Left area')],['center',tr('Центр','Center')],['right',tr('Справа','Right area')]]){
  const button=btn(title,()=>{view=id;selected=null;zoom=id==='full'?1:1.75;caption.textContent=tr('Область того же кадра.','Area of the same frame.');crop()});button.dataset.qcView=id;viewButtons.push(button);views.append(button)
 }
 const angleLabels=[...new Set(frames.map(f=>f.place))],angles=H('label','qc-angle',tr('Источник / ракурс','Source / view')),anglePick=H('select');
 for(const name of angleLabels){const option=H('option','',name);option.value=name;anglePick.append(option)}
 anglePick.setAttribute('aria-label',tr('Переключить место наблюдения','Switch observation location'));angles.append(anglePick);anglePick.addEventListener('change',()=>seek(frames.findIndex(f=>f.place===anglePick.value)));
 const scrubber=H('div','qc-scrubber'),timeline=H('input','qc-scrub');timeline.type='range';timeline.min='0';timeline.max=String(frames.length-1);timeline.step='1';timeline.value='0';timeline.setAttribute('aria-label',tr('Покадровая перемотка','Frame scrubber'));
 const back=btn('‹',()=>seek(i-1)),forward=btn('›',()=>seek(i+1));back.setAttribute('aria-label',tr('Предыдущий кадр','Previous frame'));forward.setAttribute('aria-label',tr('Следующий кадр','Next frame'));timeline.addEventListener('input',()=>seek(Number(timeline.value)));scrubber.append(back,timeline,forward);
 function crop(){
  const item=frames[i].items[selected],vw=800/zoom,vh=440/zoom,cx=item?item.x+item.w/2:view==='left'?180:view==='right'?620:400,cy=item?item.y+item.h/2:220;
  const x=Math.max(0,Math.min(800-vw,cx-vw/2)),y=Math.max(0,Math.min(440-vh,cy-vh/2));
  svg.setAttribute('viewBox',`${x} ${y} ${vw} ${vh}`);zoomStatus.textContent=Math.round(zoom*100)+'%';out.disabled=zoom===1;inn.disabled=zoom===3;
  viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(!item&&b.dataset.qcView===view)));
  for(const n of svg.querySelectorAll('[data-camera-hotspot]'))n.classList.toggle('qc-selected',Number(n.dataset.cameraHotspot)===selected);
 }
 function select(index){selected=index;view='full';const item=frames[i].items[index];zoom=Math.max(1.5,Math.min(3,Math.min(800/(item.w+90),440/(item.h+60))));caption.textContent=item.label;crop()}
 function seek(n){i=Math.max(0,Math.min(frames.length-1,n));render()}
 function render(){
  const f=frames[i];selected=null;zoom=1;view='full';svg.replaceChildren();environment(svg,f.env);
  for(const [n,item] of f.items.entries())drawObject(svg,item,n,select);
  const title=f.time?f.time+' · '+f.place:f.place;topStatus.textContent=tr('Кадр ','Frame ')+(i+1)+' / '+frames.length+' · '+title;
  anglePick.value=f.place;timeline.value=String(i);timeline.setAttribute('aria-valuetext',title);back.disabled=i===0;forward.disabled=i===frames.length-1;
  for(const [n,b] of [...nav.children].entries())b.setAttribute('aria-pressed',String(n===i));
  caption.textContent=tr('Нажми на предмет, чтобы приблизить его.','Tap an object to inspect it closer.');crop();
 }
 if(frames.length>1)frames.forEach((f,n)=>{const b=btn(f.time||String(n+1),()=>seek(n));b.setAttribute('aria-label',tr('Кадр ','Frame ')+(n+1)+' '+f.place);nav.append(b)});
 // A comparison slider is a second view of already-opened source frames, never a new clue or a corrected clock.
 const challenge={
   'postcard-case/camera-stills':{a:1,b:2,point:[292,215,208,112],label:tr('Что изменилось на столе?','What changed on the table?'),answer:tr('Открытка исчезла между двумя показанными кадрами.','The postcard disappears between the two displayed frames.')},
   'field-academy/frames':{a:0,b:1,point:[530,202,120,105],label:tr('Где изменилось положение кубика?','Where did the cube change position?'),answer:tr('Кубик больше не на подставке.','The cube is no longer on the stand.')},
   'hotel/clock-proof':{a:0,b:1,point:[494,74,177,177],label:tr('Найди область почтовых часов, где меняется время.','Find the mail clock area where the time changes.'),answer:tr('Почтовые часы меняются с 03:17 на 03:24. Это показания источника.','The mail clock changes from 03:17 to 03:24. These are source readings.')}
 }[key];
 let compare=null;
 if(frames.length>1){
  compare=H('details','qc-compare');compare.append(H('summary','',tr('Сопоставить два кадра','Compare two frames')),H('p','qc-compare-note',tr('Передвигай границу: слева виден второй кадр, справа первый. Разные места не доказывают изменение на одной сцене.','Move the boundary: the second frame is left, the first is right. Different places do not establish change at one scene.')));
  const picks=H('div','qc-compare-picks'),options=frames.map((f,n)=>[n,(f.time||tr('Кадр ','Frame ')+(n+1))+' · '+f.place]);
  function pick(label,value){const wrap=H('label','qc-compare-select',label),sel=H('select');for(const [n,l] of options){const o=H('option','',l);o.value=String(n);sel.append(o)}sel.value=String(value);wrap.append(sel);picks.append(wrap);return sel}
  const a=pick(tr('Первый кадр','First frame'),challenge?.a??0),b=pick(tr('Второй кадр','Second frame'),challenge?.b??1);
  const area=H('div','qc-compare-viewport'),baseSvg=S(null,'svg',{viewBox:'0 0 800 440','aria-hidden':'true'}),altSvg=S(null,'svg',{viewBox:'0 0 800 440','aria-hidden':'true'});baseSvg.classList.add('qc-compare-base');altSvg.classList.add('qc-compare-alt');area.append(baseSvg,altSvg);
  const divider=H('span','qc-compare-divider');divider.setAttribute('aria-hidden','true');area.append(divider);
  const slideWrap=H('label','qc-compare-range',tr('Граница кадров','Frame boundary')),slide=H('input');slide.type='range';slide.min='0';slide.max='100';slide.step='1';slide.value='50';slide.setAttribute('aria-label',tr('Граница кадров','Frame boundary'));slideWrap.append(slide);
  const result=H('p','qc-compare-result');result.setAttribute('role','status');
  const prompt=H('p','qc-compare-prompt'),areaChoices=H('div','qc-compare-areas'),desc=H('p','qc-compare-note');
  function staticFrame(target,n){const f=frames[n];target.replaceChildren();environment(target,f.env);for(const [j,obj] of f.items.entries()){const g=drawObject(target,obj,j,()=>{});g.removeAttribute('tabindex');g.removeAttribute('role');g.setAttribute('aria-hidden','true');g.style.pointerEvents='none'}}
  function reveal(){const val=Number(slide.value);altSvg.style.clipPath=`inset(0 ${100-val}% 0 0)`;divider.style.left=val+'%';slide.setAttribute('aria-valuetext',val+'% '+tr('второй кадр','second frame'))}
  function compareRender(){let x=Number(a.value),y=Number(b.value);staticFrame(baseSvg,x);staticFrame(altSvg,y);reveal();result.textContent='';areaChoices.replaceChildren();
   const same=frames[x].place===frames[y].place;desc.textContent=same?tr('Одна подписанная область наблюдения.','One labeled observation area.'):tr('Разные подписи места: сравнивай без вывода об изменении сцены.','Different location labels: compare without inferring change to one scene.');
   const eligible=challenge&&x===challenge.a&&y===challenge.b;
   prompt.textContent=eligible?challenge.label:'';
   if(eligible){
    const choices=[{name:tr('Левая область','Left area'),x:155},{name:tr('Центральная область','Middle area'),x:400},{name:tr('Правая область','Right area'),x:650}];
    const hit=challenge.point[0]+challenge.point[2]/2;
    choices.forEach((o,j)=>{const c=btn(o.name,()=>{const correct=j===(hit<265?0:hit>535?2:1);result.textContent=correct?challenge.answer:tr('Сравни указанную область ещё раз.','Compare the indicated area once more.');if(correct){c.setAttribute('aria-pressed','true');areaChoices.querySelectorAll('button').forEach(k=>{if(k!==c)k.setAttribute('aria-pressed','false')})}});c.dataset.qcDiff=String(j);areaChoices.append(c)});
   }
  }
  slide.addEventListener('input',reveal);a.addEventListener('change',compareRender);b.addEventListener('change',compareRender);compare.append(picks,area,slideWrap,desc,prompt,areaChoices,result);compareRender();
 }
 const transcript=H('details','qc-transcript'),summary=H('summary','',tr('Открыть текстовую расшифровку','Open text transcript'));
 transcript.append(summary);
 // Preserve original source and any previous decorative art verbatim as an alternative.
 for(const child of [...content.children])transcript.append(child);
 panel.append(toolbar,topStatus);if(angleLabels.length>1)panel.append(angles);panel.append(viewport);if(nav.children.length)panel.append(scrubber,nav);panel.append(views,viewInfo,tools,caption);if(compare)panel.append(compare);panel.append(transcript);
 content.append(panel);render();
}
function scan(){
 for(const wrapper of document.querySelectorAll('.qe-frame[data-qe-kind="camera"]:not([data-qc-camera])')){
  const doc=wrapper.closest('.q24-document'),game=wrapper.closest('.q24-game');
  let key=doc&&game?game.dataset.caseId+'/'+doc.dataset.documentId:null;
  if(!key){const m=location.pathname.match(/^\/quest\/(?:ru|en)\/cases\/(.+?)\/(?:index\.html)?$/);if(m)key=external[m[1]]}
  if(key)camera(wrapper,key);
 }
}
scan();let queued=false;const observer=new MutationObserver(records=>{if(!queued&&records.some(r=>r.type==='childList'&&r.addedNodes.length)){queued=true;queueMicrotask(()=>{queued=false;scan()})}});
observer.observe(document.getElementById('quest-root')||document.body,{childList:true,subtree:true});

})();
