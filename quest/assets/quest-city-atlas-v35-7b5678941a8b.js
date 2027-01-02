/* Illustrated city atlas, additive enhancement of the existing case map. Canonical catalogue/gates remain authoritative. */
(()=>{
'use strict';const lang=document.documentElement.lang==='en'?'en':'ru',ru=lang==='ru',T=(a,b)=>ru?a:b,NS='http://www.w3.org/2000/svg';
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e},B=(label,fn,cls='qca-button')=>{let b=E('button',cls,label);b.type='button';b.addEventListener('click',fn);return b},S=(tag,attrs={},text='')=>{let n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(text)n.textContent=text;return n};
const W=1120,H=760;
const layout={
 training:{x:120,y:310,ru:'Академия',en:'Academy',full:['Обучение','Orientation'],accent:'#70c8aa'},
 'northern-circuit':{x:780,y:190,ru:'Северный Контур',en:'Northern Circuit',full:['Бюро Северный Контур','Northern Circuit Bureau'],accent:'#9bc7ee'},
 'night-shift':{x:515,y:412,ru:'Ночной фонд',en:'Night collection',full:['Ночная смена','Night Shift'],accent:'#b9a2df'},
 city:{x:330,y:129,ru:'Ратуша · вокзал',en:'Town Hall · Station',full:['Ратуша и вокзал','Town Hall & Station'],accent:'#8ecbd0'},
 campaigns:{x:205,y:475,ru:'Выставочный парк',en:'Exhibition Park',full:['Выставочный парк','Exhibition Park'],accent:'#d9af75'},
 seasonal:{x:550,y:118,ru:'Праздничная площадь',en:'Festival Square',full:['Сезонные дела','Seasonal cases'],accent:'#e5a292'},
 flagship:{x:535,y:240,ru:'Музей света',en:'Museum of Light',full:['Большое дело','Major case'],accent:'#e8be70'},
 independent:{x:385,y:308,ru:'Городской центр',en:'City Centre',full:['Городской центр','City Centre'],accent:'#d8ba91'},
 'practice-digital':{x:244,y:285,ru:'Данные',en:'Records',full:['Цифровые следы','Digital traces'],accent:'#80b9ed'},
 'practice-visual':{x:370,y:492,ru:'Осмотр',en:'Inspection',full:['Визуальная экспертиза','Visual examination'],accent:'#c9a9dc'},
 'practice-lab':{x:490,y:554,ru:'Лаборатория',en:'Laboratory',full:['Лаборатория','Laboratory'],accent:'#77c8b3'},
 'practice-dialogue':{x:116,y:574,ru:'Свидетели',en:'Witnesses',full:['Свидетели и решения','Witnesses and decisions'],accent:'#dfab86'},
 'practice-deduction':{x:304,y:605,ru:'Логика',en:'Reasoning',full:['Логика и проверка','Reasoning & verification'],accent:'#b5c589'},
 crime:{x:138,y:125,ru:'Криминальный отдел',en:'Crime Bureau',full:['Криминальный отдел','Serious crime bureau'],accent:'#e29b92'},
 mystic:{x:940,y:460,ru:'Сумеречный квартал',en:'Twilight Ward',full:['Сумеречный квартал','Twilight Ward'],accent:'#c6a9ec'},
 'digital-bureau':{x:665,y:333,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 digital:{x:665,y:333,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 cyber:{x:665,y:333,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 'prequel':{x:560,y:355,ru:'Архив прошлого',en:'Historical archive',full:['Исторические дела','Historical cases'],accent:'#e1bc81',layer:'historic'},
 'historical':{x:560,y:355,ru:'Архив прошлого',en:'Historical archive',full:['Исторические дела','Historical cases'],accent:'#e1bc81',layer:'historic'},
 'under-city':{x:565,y:352,ru:'Нижний город',en:'Under City',full:['Нижний город','Under City'],accent:'#9eccc4',layer:'under'},
 'underworld':{x:565,y:352,ru:'Нижний город',en:'Under City',full:['Нижний город','Under City'],accent:'#9eccc4',layer:'under'},
 'zero-floor':{x:565,y:352,ru:'Нулевой этаж',en:'Zero Floor',full:['Нулевой этаж','Zero Floor'],accent:'#9eccc4',layer:'under'}
};
const stateLabels={available:[ 'Доступно','Available'],started:['В процессе','In progress'],completed:['Завершено','Completed'],locked:['Закрыто','Locked']},status=s=>s.completed?'completed':s.locked?'locked':s.started?'started':'available';
let viewLayer='city',selected=null,viewBox=null,section=null,queued=false,signature='',drag=null,pointers=new Map(),swallow=false,search='',runtime=null;
function canon(v){return String(v||'').replace(/^case-/,'')}
function groupRows(){let map=document.getElementById('qwm-map');if(!map)return [];let rows=window.GTDiscoverCatalog?.[lang];if(!Array.isArray(rows))return [];let catalog=new Map(rows.filter(q=>q.type==='case').map(x=>[canon(x.id),x])),groups=new Map();
 for(let node of map.querySelectorAll('.qwm-node[data-case-id]')){let id=canon(node.dataset.caseId);if(!catalog.has(id))continue;let g;try{g=window.GTUniverseGate?.get(id)}catch{continue}if(!g||g.hidden)continue;let key=typeof g.group==='string'?g.group:'independent',group=groups.get(key);if(!group){let meta=layout[key]||null,old=node.closest('.qwm-district'),oldtitle=old?.querySelector('.qwm-district-title')?.textContent||'',arc=window.GTUniverseGate?.arcs?.find(x=>x.group===key);
   let full=meta?.full?.[ru?0:1]||arc?.name?.[ru?0:1]||oldtitle||T('Другой район','Other district');group={key,meta,full,rows:[],counts:{available:0,started:0,completed:0,locked:0}};groups.set(key,group)}
 let q=catalog.get(id),st=status(g);group.rows.push({id,q,s:g,status:st,node});group.counts[st]++;
 }
 let other=0;for(let g of groups.values())if(!g.meta){let l=/prequel|historic|history/i.test(g.key)?'historic':/under|zero-floor|地下/i.test(g.key)?'under':'city';let n=other++;g.meta={x:l==='city'?80+(n%6)*180:260+(n%3)*270,y:l==='city'?700-Math.floor(n/6)*80:330+Math.floor(n/3)*130,ru:g.full,en:g.full,full:[g.full,g.full],accent:'#a6bbc9',layer:l}}
 return [...groups.values()]
}
function path(g,d,cls,attrs={}){g.append(S('path',{d,class:cls,...attrs}))}
function rect(g,x,y,w,h,cls,r=3,attrs={}){g.append(S('rect',{x,y,width:w,height:h,rx:r,class:cls,...attrs}))}
function line(g,x1,y1,x2,y2,cls,attrs={}){g.append(S('line',{x1,y1,x2,y2,class:cls,...attrs}))}
function label(g,x,y,str,cls='qca-map-label',attrs={}){g.append(S('text',{x,y,class:cls,'text-anchor':'middle',...attrs},str))}
function building(g,x,y,w,h,angle=0){let a=S('g',{transform:`translate(${x} ${y}) rotate(${angle})`});rect(a,2,4,w,h,'qca-building-shadow',2);rect(a,0,0,w,h,'qca-building',2);line(a,2,3,w-2,3,'qca-roof');if(w>18){for(let i=8;i<w-3;i+=10)rect(a,i,6,3,Math.max(3,h-10),'qca-window',.8)}g.append(a)}
function tree(g,x,y){g.append(S('circle',{cx:x+2,cy:y+3,r:7,class:'qca-tree-shadow'}),S('circle',{cx:x,cy:y,r:6,class:'qca-tree'}))}
function road(g,d,major=false){path(g,d,major?'qca-road-edge qca-major':'qca-road-edge');path(g,d,major?'qca-road qca-major':'qca-road');if(major)path(g,d,'qca-road-mid')}
function bridge(g,x1,y1,x2,y2){line(g,x1,y1,x2,y2,'qca-bridge-edge');line(g,x1,y1,x2,y2,'qca-bridge');line(g,x1,y1,x2,y2,'qca-bridge-mid');}
function icon(g,kind,x,y){
 let a=S('g',{transform:`translate(${x} ${y})`,class:'qca-inst-icon'});
 if(kind==='rail'){rect(a,-30,-12,60,24,'qca-inst',3);for(let n=-24;n<=24;n+=12)rect(a,n,-6,6,12,'qca-inst-window',2);line(a,-32,15,32,15,'qca-inst-line')}
 else if(kind==='bureau'){rect(a,-25,-17,50,34,'qca-inst',3);path(a,'M-28 -18 L0 -31 L28 -18 Z','qca-inst-roof');for(let n=-16;n<=16;n+=8)line(a,n,-13,n,12,'qca-inst-line');rect(a,-5,2,10,15,'qca-inst-window',2)}
 else if(kind==='museum'){path(a,'M-30 -16 L0 -30 L30 -16 Z','qca-inst-roof');rect(a,-25,-14,50,32,'qca-inst',3);for(let n=-18;n<=18;n+=12)line(a,n,-13,n,15,'qca-inst-line')}
 else if(kind==='lighthouse'){path(a,'M-12 24 L-7 -20 L7 -20 L12 24 Z','qca-inst');rect(a,-11,-29,22,12,'qca-inst-window',2);path(a,'M-15 -32 L0 -43 L15 -32 Z','qca-inst-roof');line(a,-20,-22,-48,-16,'qca-lamp-ray');line(a,20,-22,48,-16,'qca-lamp-ray')}
 else if(kind==='tower'){rect(a,-14,-19,28,44,'qca-inst',2);path(a,'M-18 -20 L0 -37 L18 -20 Z','qca-inst-roof');a.append(S('circle',{cx:0,cy:-6,r:9,class:'qca-inst-window'}));line(a,0,-6,0,-12,'qca-inst-line');line(a,0,-6,6,-3,'qca-inst-line')}
 else{rect(a,-20,-16,40,32,'qca-inst',3);rect(a,-13,-10,26,10,'qca-inst-window',2);line(a,-12,5,12,5,'qca-inst-line');line(a,-12,10,12,10,'qca-inst-line')}
 g.append(a)
}
function cityBase(svg,hasWard,hasDigital){const root=S('g',{'aria-hidden':'true'});rect(root,0,0,W,H,'qca-water',0);
 for(let y=45;y<H;y+=45)for(let x=650+(y%3)*13;x<W;x+=75)path(root,`M${x} ${y} q13 -5 26 0 t26 0`,'qca-wave');
 // Main shore: the quays curve around a navigable inner harbor. The eastern ward is drawn only once gate exposes it.
 path(root,'M0 0 H805 L800 92 Q787 150 738 195 L735 244 Q704 274 665 292 L690 345 Q728 369 731 416 L702 463 Q650 489 665 549 L696 590 L661 760 H0 Z','qca-land');
 path(root,'M0 0 H805 L800 92 Q787 150 738 195 L735 244 Q704 274 665 292 L690 345 Q728 369 731 416 L702 463 Q650 489 665 549 L696 590 L661 760 H0','qca-shore');
 // District ground and parks.
 rect(root,24,44,185,164,'qca-zone',14);rect(root,254,45,177,150,'qca-zone',16);rect(root,453,42,183,140,'qca-plaza',12);
 rect(root,38,243,235,156,'qca-campus',18);rect(root,322,220,218,170,'qca-zone',12);rect(root,460,368,170,112,'qca-zone',12);
 path(root,'M30 429 L270 413 L323 461 L273 690 L35 690 Z','qca-park');
 rect(root,338,460,209,187,'qca-campus',15);rect(root,590,216,94,129,'qca-zone',9);
 // Primary routes, alleys and rail.
 ['M22 215 H620 Q660 215 711 236','M22 426 Q166 406 290 409 H640','M278 12 V208 Q278 230 292 252 V400 Q300 439 335 454 V730','M436 18 V208 Q436 236 442 255 V400 Q442 433 459 445 V690','M23 691 H615','M35 41 H690','M590 40 Q650 75 659 127 V225 Q654 255 633 276','M170 214 V410','M550 178 V378','M565 478 V669'].forEach(d=>road(root,d,true));
 ['M60 100 H222','M77 170 H232','M218 48 V202','M320 58 V194','M372 40 V211','M77 264 V400','M130 252 V404','M244 247 V397','M303 351 H427','M450 286 H547','M463 448 H630','M362 516 H548','M361 618 H557','M593 192 H710'].forEach(d=>road(root,d));
 // Rail line with ties and a station.
 path(root,'M250 -5 L250 42 Q311 72 398 69 H724','qca-rail');for(let x=285;x<722;x+=20)line(root,x,62,x,76,'qca-rail-tie');
 // Waterfront structures, slips and breakwater.
 for(const [x,y,w,h]of [[730,118,82,16],[735,158,80,14],[726,212,87,16],[682,300,120,14],[725,403,90,16],[695,548,104,16]]){rect(root,x,y,w,h,'qca-pier',2);for(let xx=x+10;xx<x+w;xx+=13)line(root,xx,y+2,xx,y+h-2,'qca-pier-tie')}
 path(root,'M780 600 Q852 572 885 607 L866 622 Q824 600 793 628 Z','qca-breakwater');for(let x=760;x<1080;x+=110){let y=65+(x%5)*7;path(root,`M${x} ${y} l20 -8 19 8 -6 6 -27 0 z`,'qca-boat')}
 // Buildings with small roof and window strokes, arranged around street blocks.
 const blocks=[[48,55,4,3],[270,76,3,2],[470,53,4,2],[52,242,5,2],[315,245,3,3],[466,267,3,3],[590,83,3,3],[470,374,4,2],[360,494,4,3],[595,274,2,2],[574,555,3,3],[25,710,7,1]];
 for(const [x,y,n,m]of blocks)for(let i=0;i<n;i++)for(let j=0;j<m;j++)building(root,x+i*27,y+j*31,18+((i+j)%3)*3,20,0);
 for(const [x,y]of [[55,455],[80,480],[45,530],[95,545],[135,490],[151,525],[214,425],[248,450],[262,521],[228,555],[60,645],[112,653],[183,641],[268,635],[304,455],[350,450],[605,480],[520,178],[468,182],[625,175],[29,384],[270,396]])tree(root,x,y);
 // Recognizable institutional silhouettes and harbor label.
 icon(root,'tower',320,105);icon(root,'rail',421,75);icon(root,'museum',528,214);icon(root,'bureau',780,164);icon(root,'lighthouse',182,433);
 if(hasDigital){icon(root,'screen',641,306);rect(root,608,260,32,23,'qca-inst',3)}
 label(root,790,330,T('ЛАТУННАЯ ГАВАНЬ','BRASS HARBOR'),'qca-water-label',{transform:'rotate(-10 790 330)'});
 label(root,775,109,T('Северная пристань','North Quay'),'qca-geolabel',{transform:'rotate(-8 775 109)'});
 label(root,718,570,T('Старая пристань','Old Quay'),'qca-geolabel');
 label(root,275,708,T('Городские мастерские','City workshops'),'qca-geolabel');
 if(hasWard){path(root,'M914 300 Q1020 276 1120 311 V760 H900 Q856 688 883 625 L862 547 Q830 486 871 430 L887 371 Z','qca-ward-land');path(root,'M914 300 Q1020 276 1120 311 V760 H900 Q856 688 883 625 L862 547 Q830 486 871 430 L887 371 Z','qca-ward-shore');bridge(root,703,410,873,430);road(root,'M874 429 Q925 432 1005 477 L1090 570',true);road(root,'M950 329 Q938 421 957 506 V720',true);road(root,'M900 573 H1085');for(let j=0;j<4;j++)for(let i=0;i<5;i++)building(root,930+i*31,500+j*42,20+(i%2)*2,25,(-1)**i*5);for(let i=0;i<7;i++)tree(root,920+i*28,650+(i%2)*22);icon(root,'tower',970,410)}
 // Orientation and graphic scale, not a geographical measurement.
 line(root,1060,46,1060,92,'qca-compass-line');path(root,'M1060 39 L1051 57 L1060 53 L1069 57 Z','qca-compass');label(root,1060,32,'N','qca-geolabel');
 line(root,30,735,100,735,'qca-scale');line(root,30,729,30,741,'qca-scale');line(root,100,729,100,741,'qca-scale');label(root,65,724,T('схема','schematic'),'qca-geolabel');
 svg.append(root)}
function specialBase(svg,layer){let g=S('g',{'aria-hidden':'true'});rect(g,0,0,W,H,layer==='historic'?'qca-history-bg':'qca-under-bg',0);for(let y=20;y<H;y+=50)line(g,0,y,W,y,'qca-special-grid');for(let x=20;x<W;x+=50)line(g,x,0,x,H,'qca-special-grid');if(layer==='historic'){for(let i=0;i<4;i++){let x=160+i*220,y=170+(i%2)*25;rect(g,x-65,y-65,130,130,'qca-historic-block',5);icon(g,i===0?'tower':i===1?'museum':i===2?'bureau':'rail',x,y)}road(g,'M110 300 H1020',true);road(g,'M180 550 H945',true);for(let x=210;x<900;x+=170)road(g,`M${x} 300 V550`);label(g,560,95,T('АРХИВНЫЙ ПЛАСТ','ARCHIVAL LAYER'),'qca-special-label')}
 else{for(let x=130;x<1000;x+=185){rect(g,x,205,105,90,'qca-under-room',10);rect(g,x,465,105,90,'qca-under-room',10);road(g,`M${x+52} 295 V465`)}road(g,'M90 380 H1020',true);label(g,560,105,T('РАЗРЕШЁННЫЙ НИЖНИЙ ПЛАСТ','AUTHORIZED LOWER LAYER'),'qca-special-label')}svg.append(g)}
function shortName(g){return (ru?g.meta.ru:g.meta.en)||g.full}
function marker(svg,g,pos,select){const x=pos.x,y=pos.y,accent=g.meta.accent,text=shortName(g),available=g.counts.available+g.counts.started,done=g.counts.completed,total=g.rows.length;
 let pin=S('g',{transform:`translate(${x} ${y})`,class:'qca-pin',tabindex:'0',role:'button','aria-label':g.full+' · '+T('Доступно ','Available ')+available+' · '+T('Завершено ','Completed ')+done+'/'+total,'aria-pressed':String(selected===g.key),'data-qca-group':g.key});
 pin.style.setProperty('--pin',accent);let width=Math.max(92,Math.min(210,text.length*8.6+20));
 pin.append(S('rect',{x:-width/2,y:-39,width,height:80,rx:11,class:'qca-pin-hit'}),S('path',{d:'M0 22 L-8 12 L8 12 Z',class:'qca-pin-tip'}),S('rect',{x:-width/2+3,y:-33,width:width-6,height:50,rx:8,class:'qca-pin-label'}));
 label(pin,0,-14,text,'qca-pin-name');label(pin,0,5,(available?'○ '+available:'')+(done?'  ✓ '+done:'')+(g.counts.locked?'  ◆ '+g.counts.locked:''),'qca-pin-count');
 let hint=S('title',{},g.full);pin.append(hint);
 pin.addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();return}select(g.key)});pin.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(g.key)}});pin.addEventListener('focus',()=>{if(runtime&&runtime.svg===svg){let b=viewBox;if(x<b.x+36||x>b.x+b.w-36||y<b.y+45||y>b.y+b.h-45){viewBox=clamp({x:x-b.w/2,y:y-b.h/2,w:b.w,h:b.h});updateBox()}}});svg.append(pin)}
const ratio=()=>{let r=runtime?.svg.getBoundingClientRect();return r&&r.width>0?Math.max(.35,r.height/r.width):H/W};
const clamp=b=>{if(b.w>=W-.1)return {x:0,y:0,w:W,h:H};let r=ratio(),w=Math.max(310,Math.min(W-.2,H/r,b.w)),h=Math.min(H,w*r);return {w,h,x:Math.max(0,Math.min(W-w,b.x)),y:Math.max(0,Math.min(H-h,b.y))}};
function defaultBox(){let mobile=innerWidth<600,w=mobile?510:W;return clamp({w,h:w*ratio(),x:mobile?95:0,y:mobile?35:0})}
function updateBox(){if(!runtime||!viewBox)return;runtime.svg.setAttribute('viewBox',`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`);runtime.scale.textContent=Math.round(W/viewBox.w*100)+'%';runtime.inBtn.disabled=viewBox.w<=310.1;runtime.outBtn.disabled=viewBox.w>=W-0.1}
function zoom(f,anchor){if(!viewBox||!runtime)return;let b=viewBox,rect=runtime.svg.getBoundingClientRect(),px=anchor?Math.max(0,Math.min(1,(anchor.x-rect.left)/rect.width)):.5,py=anchor?Math.max(0,Math.min(1,(anchor.y-rect.top)/rect.height)):.5;let max=Math.min(W,H/ratio()),w=Math.max(310,Math.min(W,b.w*f));if(f>1&&w>=max-.1)w=W;let h=Math.min(H,w*ratio());viewBox=clamp({w,h,x:b.x+b.w*px-w*px,y:b.y+b.h*py-h*py});updateBox()}
function pan(dx,dy){if(!viewBox)return;viewBox=clamp({...viewBox,x:viewBox.x+dx,y:viewBox.y+dy});updateBox()}
function controls(svg){let ctl=E('div','qca-controls');let out=B('−',()=>zoom(1.25)),inside=B('+',()=>zoom(.8)),reset=B(T('Вписать','Fit'),()=>{viewBox=clamp({x:0,y:0,w:W,h:H});updateBox()});out.setAttribute('aria-label',T('Уменьшить','Zoom out'));inside.setAttribute('aria-label',T('Увеличить','Zoom in'));let scale=E('output','qca-scale-output','100%');scale.setAttribute('aria-live','polite');ctl.append(out,scale,inside,reset);let arrows=E('div','qca-arrows');for(let [icon,dx,dy,lr,le]of [['←',-1,0,'Влево','Left'],['↑',0,-1,'Вверх','Up'],['↓',0,1,'Вниз','Down'],['→',1,0,'Вправо','Right']]){let b=B(icon,()=>pan(dx*viewBox.w*.12,dy*viewBox.h*.12));b.setAttribute('aria-label',T('Сдвиг '+lr,'Pan '+le));arrows.append(b)}ctl.append(arrows);return {ctl,scale,inBtn:inside,outBtn:out}}
function attach(svg){
 svg.addEventListener('keydown',e=>{if(e.target!==svg)return;let k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0','Home'].includes(k)){e.preventDefault();if(k==='+'||k==='=')zoom(.8);else if(k==='-')zoom(1.25);else if(k==='0'||k==='Home'){viewBox=clamp({x:0,y:0,w:W,h:H});updateBox()}else pan(k==='ArrowLeft'?-viewBox.w*.12:k==='ArrowRight'?viewBox.w*.12:0,k==='ArrowUp'?-viewBox.h*.12:k==='ArrowDown'?viewBox.h*.12:0)}});
 svg.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||e.altKey){e.preventDefault();zoom(e.deltaY<0?.85:1.18,{x:e.clientX,y:e.clientY})}},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType!=='touch')return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...viewBox},moved:false,marker:e.target.closest?.('[data-qca-group]')};swallow=false}else if(pointers.size===2){let [a,b]=[...pointers.values()];drag={pinch:true,distance:Math.hypot(a.x-b.x,a.y-b.y),center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},start:{...viewBox},moved:true};swallow=true;for(let id of pointers.keys())try{svg.setPointerCapture(id)}catch{}}});
 svg.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!drag)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});let rect=svg.getBoundingClientRect();if(pointers.size>=2&&drag.pinch){let [a,b]=[...pointers.values()],dist=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),center={x:(a.x+b.x)/2,y:(a.y+b.y)/2},start=drag.start,w=Math.max(310,Math.min(W,start.w*drag.distance/dist)),h=Math.min(H,w*ratio()),ax=(drag.center.x-rect.left)/rect.width,ay=(drag.center.y-rect.top)/rect.height,bx=(center.x-rect.left)/rect.width,by=(center.y-rect.top)/rect.height;viewBox=clamp({w,h,x:start.x+start.w*ax-w*bx,y:start.y+start.h*ay-h*by});updateBox();return}if(!drag.pinch&&drag.id===e.pointerId){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6){drag.moved=true;swallow=true;try{svg.setPointerCapture(e.pointerId)}catch{}viewBox=clamp({...drag.start,x:drag.start.x-dx*drag.start.w/rect.width,y:drag.start.y-dy*drag.start.h/rect.height});updateBox()}}});
 const end=e=>{pointers.delete(e.pointerId);if(pointers.size===0){drag=null;setTimeout(()=>{swallow=false},80)}else if(pointers.size===1){let [id,p]=[...pointers.entries()][0];drag={id,x:p.x,y:p.y,start:{...viewBox},moved:true};swallow=true}};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))end(e)});
}
function selectGroup(key){selected=key;search='';if(!runtime)return;for(let n of runtime.svg.querySelectorAll('[data-qca-group]'))n.setAttribute('aria-pressed',String(n.getAttribute('data-qca-group')===key));renderPanel(runtime.groups,runtime.panel);renderList(runtime.groups,runtime.list)}
function displayState(x){return stateLabels[x][ru?0:1]}
function renderPanel(groups,panel){
 panel.replaceChildren();let g=groups.find(g=>g.key===selected&&((g.meta.layer||'city')===viewLayer));
 if(!g){panel.append(E('h3','',T('Выбери район','Choose a district')),E('p','qca-panel-note',T('Нажми на метку или выбери район из списка. Открываются существующие карточки со всеми прежними условиями доступа.','Select a marker or a district in the list. Existing case cards open with their current access conditions.')));return}
 let title=E('div','qca-panel-head'),left=E('div');left.append(E('small','qca-overline',T('РАЙОН / ','DISTRICT / ')+g.rows.length),E('h3','',g.full));let go=B(T('К делам района ↓','To district cases ↓'),()=>{let first=g.rows[0]?.node,old=first?.closest('.qwm-district'),fold=old?.querySelector('.qwm-fold');if(fold?.getAttribute('aria-expanded')==='false')fold.click();first?.scrollIntoView({block:'center',behavior:'auto'});first?.focus({preventScroll:true})},'qca-button qca-jump');title.append(left,go);panel.append(title);
 let stats=E('div','qca-counts');for(let k of ['available','started','locked','completed'])stats.append(E('span','qca-stat qca-'+k,displayState(k)+' · '+g.counts[k]));panel.append(stats);
 const box=E('div','qca-cases'),filter=E('input','qca-search');filter.type='search';filter.placeholder=T('Найти дело в районе…','Find a case in this district…');filter.setAttribute('aria-label',filter.placeholder);filter.value=search;function fill(){box.replaceChildren();let q=search.toLocaleLowerCase(lang);let rows=g.rows.filter(x=>x.q.title.toLocaleLowerCase(lang).includes(q));for(let r of rows){let b=B('',()=>{const real=[...document.querySelectorAll('.qwm-node[data-case-id]')].find(x=>canon(x.dataset.caseId)===r.id);if(real){let fold=real.closest('.qwm-district')?.querySelector('.qwm-fold');if(fold?.getAttribute('aria-expanded')==='false')fold.click();real.click();let modal=document.querySelector('.qwm-dialog[open]');if(modal)modal.addEventListener('close',()=>{if(b.isConnected)b.focus({preventScroll:true})},{once:true})}},'qca-case');b.dataset.qcaCase=r.id;b.dataset.state=r.status;b.setAttribute('aria-label',r.q.title+' · '+displayState(r.status));b.append(E('span','qca-case-title',r.q.title),E('small','qca-case-state',displayState(r.status)));box.append(b)}if(!rows.length)box.append(E('p','qca-panel-note',T('Нет совпадений','No matches')))}
 if(g.rows.length>5){filter.addEventListener('input',()=>{search=filter.value;fill()});panel.append(filter)}fill();panel.append(box)
}
function renderList(groups,list){list.replaceChildren();for(let g of groups.filter(g=>(g.meta.layer||'city')===viewLayer)){let b=B('',()=>{selectGroup(g.key);let pin=runtime.svg.querySelector('[data-qca-group="'+CSS.escape(g.key)+'"]');if(pin){pin.focus({preventScroll:true})}},'qca-list-button');b.setAttribute('aria-pressed',String(selected===g.key));b.dataset.qcaDistrict=g.key;b.append(E('span','qca-list-name',g.full),E('small','',g.rows.length+' · '+T('завершено ','done ')+g.counts.completed));list.append(b)}}
function render(host,groups){
 if(section?.isConnected)section.remove();section=E('section','qca-atlas');section.id='qca-atlas';section.setAttribute('aria-label',T('Интерактивная карта Латунной гавани','Interactive map of Brass Harbor'));let visibleLayers=['city',...['historic','under'].filter(k=>groups.some(g=>g.meta.layer===k))];if(!visibleLayers.includes(viewLayer)){viewLayer='city';viewBox=null;selected=null}
 const head=E('div','qca-top'),copy=E('div');copy.append(E('small','qca-overline',T('GINTOKS / ГОРОДСКОЙ АТЛАС','GINTOKS / CITY ATLAS')),E('h3','',T('Латунная гавань','Brass Harbor')),E('p','qca-panel-note',T('Схематический план районов и учреждений, не географический масштаб.','Schematic districts and institutions, not a geographic scale.')));head.append(copy);section.append(head);
 let tabs=E('nav','qca-layers');for(let l of visibleLayers){let key=l,b=B(({city:T('Город','City'),historic:T('Исторический пласт','Historical layer'),under:T('Нижний пласт','Lower layer')})[l],()=>{viewLayer=key;viewBox=defaultBox();selected=null;search='';render(host,groups);runtime.svg.focus({preventScroll:true})});b.dataset.qcaLayer=l;b.setAttribute('aria-pressed',String(l===viewLayer));tabs.append(b)}if(visibleLayers.length>1)section.append(tabs);
 let svg=S('svg',{class:'qca-svg',viewBox:`0 0 ${W} ${H}`,role:'group',tabindex:'0','aria-label':T('Карта. Стрелки сдвигают, плюс и минус меняют масштаб.','Map. Arrows pan, plus and minus zoom.'),preserveAspectRatio:'xMidYMid meet'});let viewport=E('div','qca-viewport');viewport.append(svg);let ctrl=controls(svg);let panel=E('section','qca-panel'),list=E('div','qca-district-list'),grid=E('div','qca-layout'),mapWrap=E('div','qca-mapwrap');mapWrap.append(viewport,ctrl.ctl,E('p','qca-hint',T('Перетаскивай карту, своди два пальца или используй +/−. На компьютере Ctrl + колесо меняет масштаб.','Drag, pinch, or use +/−. On desktop Ctrl + wheel changes zoom.')));panel.setAttribute('aria-live','polite');grid.append(mapWrap,panel);section.append(grid);
 let details=E('details','qca-list-details');details.open=innerWidth<700;details.append(E('summary','',T('Районы списком','District list')),list);section.append(details);
 let oldPins=host.querySelector('.qwm-atlas-pins');if(oldPins&&oldPins.parentElement===host){let oldDetails=E('details','qca-original-pins');oldDetails.append(E('summary','',T('Исходные быстрые переходы','Original shortcuts')),oldPins);host.append(oldDetails)}const before=host.querySelector('.qca-original-pins');if(before)host.insertBefore(section,before);else host.append(section);
 runtime={svg,scale:ctrl.scale,inBtn:ctrl.inBtn,outBtn:ctrl.outBtn,panel,list,groups};if(!viewBox)viewBox=defaultBox();else viewBox=clamp(viewBox);
 let actual=groups.filter(g=>(g.meta.layer||'city')===viewLayer);if(viewLayer==='city')cityBase(svg,actual.some(g=>g.key==='mystic'),actual.some(g=>['digital-bureau','digital','cyber'].includes(g.key)));else specialBase(svg,viewLayer);
 const occupied=new Map();for(let [i,g]of actual.entries()){let pos=viewLayer==='city'?{x:g.meta.x,y:g.meta.y}:{x:220+(i%3)*340,y:330+Math.floor(i/3)*155};let k=pos.x+'/'+pos.y,dupe=occupied.get(k)||0;occupied.set(k,dupe+1);if(dupe)pos={x:pos.x+dupe*105,y:pos.y+dupe*55};marker(svg,g,pos,selectGroup)}if(selected&&!actual.some(g=>g.key===selected))selected=null;
 attach(svg);updateBox();renderPanel(groups,panel);renderList(groups,list)
}
function scan(){queued=false;let host=document.querySelector('#qwm-map:not([hidden]) .qwm-atlas');if(!host)return;let groups=groupRows();if(!groups.length)return;const sig=groups.map(g=>g.key+':'+g.rows.map(r=>r.id+':'+r.status).join(',')).join('|');if(section?.isConnected&&section.parentElement===host&&sig===signature)return;signature=sig;render(host,groups)}
function schedule(){if(!queued){queued=true;requestAnimationFrame(scan)}}
const start=()=>{let root=document.querySelector('#catalog');if(!root)return;new MutationObserver(schedule).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-state']});document.addEventListener('gt:world-map-ready',schedule);document.addEventListener('gt:catalog-view',schedule);document.addEventListener('gt:universe-progress',schedule);window.addEventListener('storage',schedule);window.addEventListener('resize',()=>{if(runtime?.svg.isConnected&&viewBox){let center={x:viewBox.x+viewBox.w/2,y:viewBox.y+viewBox.h/2},next=clamp(viewBox);viewBox=clamp({...next,x:center.x-next.w/2,y:center.y-next.h/2});updateBox()}});schedule()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.GTCityAtlas=Object.freeze({refresh:schedule,selectDistrict:selectGroup});
})();
