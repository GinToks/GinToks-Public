/* Illustrated city atlas, additive enhancement of the existing case map. Canonical catalogue/gates remain authoritative. */
(()=>{
'use strict';const lang=document.documentElement.lang==='en'?'en':'ru',ru=lang==='ru',T=(a,b)=>ru?a:b,NS='http://www.w3.org/2000/svg';
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e},B=(label,fn,cls='qca-button')=>{let b=E('button',cls,label);b.type='button';b.addEventListener('click',fn);return b},S=(tag,attrs={},text='')=>{let n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(text)n.textContent=text;return n};
const W=1440,H=980;
const layout={
 training:{x:112,y:260,ru:'Академия',en:'Academy',full:['Обучение','Orientation'],accent:'#70c8aa'},
 'northern-circuit':{x:772,y:156,ru:'Сев. Контур',en:'Northern Bureau',full:['Бюро Северный Контур','Northern Circuit Bureau'],accent:'#9bc7ee'},
 'night-shift':{x:558,y:536,ru:'Ночной фонд',en:'Night collection',full:['Ночная смена','Night Shift'],accent:'#b9a2df'},
 city:{x:330,y:120,ru:'Ратуша · вокзал',en:'Town Hall · Station',full:['Ратуша и вокзал','Town Hall & Station'],accent:'#8ecbd0'},
 campaigns:{x:160,y:465,ru:'Выставочный парк',en:'Exhibition Park',full:['Выставочный парк','Exhibition Park'],accent:'#d9af75'},
 seasonal:{x:565,y:93,ru:'Праздн. площадь',en:'Festival Square',full:['Сезонные дела','Seasonal cases'],accent:'#e5a292'},
 flagship:{x:554,y:211,ru:'Музей света',en:'Museum of Light',full:['Большое дело','Major case'],accent:'#e8be70'},
 independent:{x:420,y:283,ru:'Городской центр',en:'City Centre',full:['Городской центр','City Centre'],accent:'#d8ba91'},
 'practice-digital':{x:263,y:244,ru:'Данные',en:'Records',full:['Цифровые следы','Digital traces'],accent:'#80b9ed'},
 'practice-visual':{x:360,y:507,ru:'Осмотр',en:'Inspection',full:['Визуальная экспертиза','Visual examination'],accent:'#c9a9dc'},
 'practice-lab':{x:535,y:653,ru:'Лаборатория',en:'Laboratory',full:['Лаборатория','Laboratory'],accent:'#77c8b3'},
 'practice-dialogue':{x:110,y:640,ru:'Свидетели',en:'Witnesses',full:['Свидетели и решения','Witnesses and decisions'],accent:'#dfab86'},
 'practice-deduction':{x:315,y:650,ru:'Логика',en:'Reasoning',full:['Логика и проверка','Reasoning & verification'],accent:'#b5c589'},
 crime:{x:130,y:123,ru:'Крим. отдел',en:'Crime Bureau',full:['Криминальный отдел','Serious crime bureau'],accent:'#e29b92'},
 mystic:{x:993,y:520,ru:'Сумеречный квартал',en:'Twilight Ward',full:['Сумеречный квартал','Twilight Ward'],accent:'#c6a9ec'},
 'digital-bureau':{x:691,y:239,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 digital:{x:691,y:239,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 cyber:{x:691,y:239,ru:'Цифровой отдел',en:'Digital Bureau',full:['Цифровой отдел','Digital Bureau'],accent:'#79c6d9'},
 'prequel':{x:560,y:355,ru:'Архив прошлого',en:'Historical archive',full:['Исторические дела','Historical cases'],accent:'#e1bc81',layer:'historic'},
 'historical':{x:560,y:355,ru:'Архив прошлого',en:'Historical archive',full:['Исторические дела','Historical cases'],accent:'#e1bc81',layer:'historic'},
 'under-city':{x:565,y:352,ru:'Нижний город',en:'Under City',full:['Нижний город','Under City'],accent:'#9eccc4',layer:'under'},
 'underworld':{x:565,y:352,ru:'Нижний город',en:'Under City',full:['Нижний город','Under City'],accent:'#9eccc4',layer:'under'},
 'zero-floor':{x:565,y:352,ru:'Нулевой этаж',en:'Zero Floor',full:['Нулевой этаж','Zero Floor'],accent:'#9eccc4',layer:'under'}
};
const stateLabels={available:[ 'Доступно','Available'],started:['В процессе','In progress'],completed:['Завершено','Completed'],locked:['Закрыто','Locked']},status=s=>s.completed?'completed':s.locked?'locked':s.started?'started':'available';
let mapMode='relations',modeSwitch=null,viewLayer='city',selected=null,viewBox=null,section=null,queued=false,signature='',drag=null,pointers=new Map(),swallow=false,search='',runtime=null;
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
function cityBase(svg,hasWard,hasDigital){
 const root=S('g',{'aria-hidden':'true'});rect(root,0,0,1120,760,'qca-water',0);
 // A coherent fictional plan: two shores and a meandering river opening into the harbor.
 const shore='M0 0 H810 Q852 88 819 157 L795 234 Q778 287 821 328 Q865 376 808 427 L757 467 Q716 509 758 568 L796 635 Q784 705 729 760 H0 Z';
 path(root,shore,'qca-land');path(root,'M810 0 Q852 88 819 157 L795 234 Q778 287 821 328 Q865 376 808 427 L757 467 Q716 509 758 568 L796 635 Q784 705 729 760','qca-shore');
 const river='M-10 327 Q103 301 206 336 T425 358 Q518 376 622 332 Q725 288 835 329 L862 386 Q739 352 639 399 Q526 444 414 420 Q296 392 194 383 Q95 360 -10 391 Z';
 path(root,river,'qca-river');path(root,'M-10 327 Q103 301 206 336 T425 358 Q518 376 622 332 Q725 288 835 329 M862 386 Q739 352 639 399 Q526 444 414 420 Q296 392 194 383 Q95 360 -10 391','qca-river-bank');
 for(let y=44;y<760;y+=58)for(let x=846+(y%3)*16;x<1120;x+=87)path(root,`M${x} ${y} q16 -5 32 0 t32 0`,'qca-wave');
 for(const [x,y] of [[30,354],[135,347],[248,371],[380,394],[510,401],[631,368],[725,344],[807,358]])path(root,`M${x} ${y} q13 -5 26 0 t26 0`,'qca-wave');
 // Blocks follow the streets rather than a random checkerboard.
 const zones=[
  ['M24 28 H208 V194 H27 Q18 116 24 28 Z','qca-zone'],['M235 28 H438 V194 H230 Z','qca-zone'],['M466 28 H640 V191 H465 Z','qca-civic-square'],['M663 28 H777 Q802 80 789 183 H663 Z','qca-zone'],
  ['M27 212 H219 V302 Q107 275 27 305 Z','qca-campus'],['M242 210 H433 V320 Q304 302 242 299 Z','qca-zone'],['M460 207 H635 V304 Q527 348 460 327 Z','qca-zone'],['M660 208 H770 Q781 262 797 306 Q730 286 660 303 Z','qca-campus'],
  ['M22 422 Q133 393 257 422 L257 575 H22 Z','qca-park'],['M282 436 Q370 463 447 452 V578 H282 Z','qca-zone'],['M470 453 Q579 469 658 425 L693 577 H470 Z','qca-zone'],['M716 453 Q694 514 730 566 L768 635 H706 Z','qca-zone'],
  ['M25 600 H255 V731 H25 Z','qca-zone'],['M283 600 H452 V731 H283 Z','qca-campus'],['M480 602 H681 L705 724 H480 Z','qca-campus']
 ];for(const [d,cls]of zones)path(root,d,cls);
 // Hierarchy: riverfront avenues and civic spine; smaller street loops and courtyards.
 const majors=['M13 203 H777','M13 49 H782','M226 15 V315','M449 15 V342','M648 18 V306','M16 414 Q118 379 245 407 T447 435 Q571 454 674 406','M17 588 H707','M16 738 H724','M270 421 V741','M463 448 V742','M696 430 Q674 505 706 584 L732 735'];
 majors.forEach(d=>road(root,d,true));
 const minor=['M32 100 H211','M32 156 H211','M110 51 V194','M260 103 H433','M260 157 H435','M328 52 V193','M520 50 V196','M579 50 V195','M676 99 H786','M718 48 V192','M41 241 H206','M38 278 H209','M103 211 V300','M264 248 H432','M350 207 V329','M490 252 H632','M571 205 V319','M672 242 H775','M743 207 V295','M42 483 H249','M47 541 H249','M120 424 V574','M190 424 V574','M299 497 H440','M300 547 H440','M360 443 V576','M493 499 H657','M495 548 H684','M563 453 V575','M626 441 V578','M39 644 H249','M39 695 H249','M117 601 V730','M196 600 V730','M301 643 H447','M301 698 H447','M370 599 V731','M495 645 H689','M499 694 H698','M568 605 V729','M637 603 V729'];minor.forEach(d=>road(root,d));
 // Train corridor follows a northern avenue and connects to the station.
 path(root,'M15 12 H790 Q817 17 827 35','qca-rail');for(let x=24;x<790;x+=20)line(root,x,5,x,19,'qca-rail-tie');
 // River bridges form deliberate connections, not anonymous lines.
 bridge(root,198,312,202,401);bridge(root,452,342,455,437);bridge(root,655,301,678,406);
 // Buildings in clusters (footprints with courts and irregular frontage).
 const blocks=[[40,57,3,2],[127,58,3,2],[41,164,3,1],[132,164,3,1],[248,60,3,2],[347,62,3,2],[249,164,3,1],[349,165,3,1],[480,62,2,2],[588,62,2,2],[674,55,2,2],[738,57,2,2],[674,157,2,1],[42,218,3,1],[135,218,3,1],[39,283,3,1],[143,283,3,1],[251,215,3,1],[362,222,2,1],[254,276,3,1],[365,281,2,1],[478,213,3,1],[581,216,2,1],[486,284,3,1],[672,215,2,1],[730,263,2,1],[285,454,3,1],[373,458,2,1],[291,554,3,1],[373,555,2,1],[477,470,3,1],[575,475,3,1],[480,554,3,1],[592,551,3,1],[32,610,3,1],[128,611,3,1],[33,703,3,1],[132,704,3,1],[288,612,3,1],[385,612,2,1],[288,704,3,1],[385,704,2,1],[486,614,3,1],[582,615,3,1],[486,704,3,1],[586,705,3,1]];
 for(const [x,y,n,m]of blocks)for(let i=0;i<n;i++)for(let j=0;j<m;j++)building(root,x+i*25,y+j*25,17+((i+j)%3)*3,17+((i+j+1)%3)*3,(i+j)%3===0?2:0);
 // Landscaped exhibition park and the civic square.
 for(const [x,y]of [[48,448],[80,450],[151,448],[179,448],[217,447],[47,510],[75,520],[157,508],[214,516],[45,559],[85,561],[151,559],[216,558],[500,76],[625,76],[501,183],[624,183],[625,455],[626,478],[51,304],[290,317],[709,576]])tree(root,x,y);
 rect(root,132,490,30,30,'qca-plaza',12);line(root,147,474,147,532,'qca-inst-line');line(root,117,505,178,505,'qca-inst-line');rect(root,537,112,54,36,'qca-plaza',10);circleFountain(root,564,130);
 // Piers follow the shoreline; separate north and old quay landmarks.
 for(const [x,y,w,h]of [[799,109,91,16],[796,166,75,14],[789,244,83,16],[794,430,92,16],[746,548,102,17],[784,625,90,16]]){rect(root,x,y,w,h,'qca-pier',2);for(let xx=x+10;xx<x+w;xx+=13)line(root,xx,y+2,xx,y+h-2,'qca-pier-tie')}
 for(const [x,y]of [[915,145],[1015,232],[895,560],[1010,690]])path(root,`M${x} ${y} l22 -8 19 8 -6 7 -27 0 z`,'qca-boat');
 path(root,'M900 690 Q967 661 1039 690 L1020 706 Q969 687 917 713 Z','qca-breakwater');
 // Institutional silhouettes have concise labels, and markers use a separate color/backplate.
 icon(root,'tower',305,105);label(root,305,144,T('Часовая башня','Clock Tower'),'qca-landmark-label');
 icon(root,'bureau',398,111);label(root,398,152,T('Ратуша','Town Hall'),'qca-landmark-label');
 icon(root,'rail',730,64);label(root,730,97,T('Вокзал','Station'),'qca-landmark-label');
 icon(root,'museum',565,224);label(root,565,257,T('Музей','Museum'),'qca-landmark-label');
 icon(root,'bureau',765,194);label(root,765,231,T('Бюро','Bureau'),'qca-landmark-label');
 icon(root,'archive',374,260);label(root,374,297,T('Архив','Archive'),'qca-landmark-label');
 icon(root,'press',585,470);label(root,585,510,T('Редакция','Newsroom'),'qca-landmark-label');
 icon(root,'lighthouse',78,483);label(root,78,533,T('Маяк','Lighthouse'),'qca-landmark-label');
 icon(root,'workshop',608,637);label(root,608,673,T('Мастерская','Workshop'),'qca-landmark-label');
 if(hasDigital){icon(root,'screen',700,260);label(root,700,295,T('Цифровой отдел','Digital Bureau'),'qca-landmark-label')}
 label(root,526,389,T('РЕКА','RIVER'),'qca-river-label',{transform:'rotate(-10 526 389)'});
 label(root,970,330,T('ЛАТУННАЯ ГАВАНЬ','BRASS HARBOR'),'qca-water-label',{transform:'rotate(-90 970 330)'});
 label(root,862,99,T('Северная пристань','North Quay'),'qca-water-small');
 label(root,839,596,T('Старая пристань','Old Quay'),'qca-water-small');
 label(root,226,391,T('Северный мост','North Bridge'),'qca-water-small');
 label(root,564,151,T('Городская площадь','Civic Square'),'qca-plan-label');
 label(root,155,573,T('Выставочный парк','Exhibition Park'),'qca-plan-label');
 // The eastern shore, paths and labels do not exist on the artwork before discovery.
 if(hasWard){const east='M942 340 Q1032 312 1120 347 V760 H898 Q871 690 907 625 L891 550 Q867 489 912 426 Z';path(root,east,'qca-ward-land');path(root,east,'qca-ward-shore');bridge(root,804,422,911,436);road(root,'M911 439 Q969 459 1004 515 L1078 573',true);road(root,'M1018 355 V728',true);road(root,'M920 572 H1107');road(root,'M941 640 H1110');for(let i=0;i<4;i++){building(root,930+i*38,513,23,29,(-1)**i*5);building(root,932+i*38,610,23,29,(-1)**i*5);tree(root,936+i*45,690)}icon(root,'tower',1062,438);label(root,1062,479,T('Часовая башня','Clock Tower'),'qca-landmark-label')}
svg.append(root)
}
// A fictional regional survey; decorative geography, not new story locations.
function regionalBase(svg,hasWard,hasDigital){
 const g=S('g',{'aria-hidden':'true',class:'qca-region'});rect(g,0,0,W,H,'qca-water',0);
 const mainland='M0 0 H890 Q960 25 970 120 L160 120 L160 880 H889 Q885 939 812 980 H0 Z';
 path(g,mainland,'qca-land');path(g,'M890 0 Q960 25 970 120 M889 880 Q885 939 812 980','qca-shore');
 const river='M0 420 Q72 426 160 447 L160 511 Q74 482 0 488 Z';path(g,river,'qca-river');path(g,'M0 420 Q72 426 160 447 M0 488 Q74 482 160 511','qca-river-bank');
 const upland='M0 0 H510 L464 100 L160 120 V360 Q74 352 0 390 Z';path(g,upland,'qca-region-wood');
 for(let i=0;i<8;i++)path(g,`M${-20+i*24} ${40+i*18} Q${48+i*24} ${5+i*35} ${160+i*24} ${20+i*30}`,'qca-contour');
 for(let y=42;y<360;y+=28)for(let x=14;x<145;x+=27){if((x+y)%5>1)tree(g,x+(y%3)*3,y)}
 for(let y=15;y<99;y+=25)for(let x=175;x<475;x+=31){if((x+y)%7>2)tree(g,x,y)}
 for(const d of ['M0 323 Q77 300 160 323','M0 169 Q71 168 160 169','M386 0 V120','M609 0 V120','M808 0 V120','M0 708 H160','M430 880 V980','M623 880 Q647 934 700 980','M160 858 Q83 857 0 886'])road(g,d,true);
 for(const d of ['M30 520 V695','M86 523 V694','M8 570 H155','M8 632 H155','M35 720 V857','M105 718 V857','M9 770 H145','M10 820 H145','M177 909 H415','M449 917 H600','M210 880 V970','M315 880 V970','M480 880 V970','M555 880 V970'])road(g,d);
 for(let y=530;y<848;y+=55)for(let x=12;x<140;x+=37){if((x+y)%4!==0)building(g,x,y,18+(x%3)*4,22+(y%5)*2)}
 for(let x=185;x<800;x+=39)for(let y=895;y<967;y+=35){if((x+y)%7!==0)building(g,x,y,23+(x%4)*2,20+(y%3)*3)}
 for(let x=500;x<870;x+=42)for(let y=15;y<104;y+=38)building(g,x,y,27,19+(x%4)*4);
 // Harbor approaches, breakwater, mooring posts, deeper-water contours.
 for(let y=42;y<980;y+=48)for(let x=1300;x<1430;x+=65)path(g,`M${x} ${y} q13 -5 26 0 t26 0`,'qca-wave');
 path(g,'M1210 895 Q1318 855 1385 910 L1365 925 Q1301 881 1230 913 Z','qca-breakwater');
 for(let i=0;i<6;i++)line(g,1235+i*21,900-i*2,1235+i*21,906-i*2,'qca-pier-tie');
 for(const d of ['M1100 5 Q1200 80 1360 115','M1145 0 Q1250 77 1420 65','M1280 493 Q1350 540 1440 519','M1300 575 Q1380 615 1440 590','M1120 950 Q1250 921 1400 980'])path(g,d,'qca-sea-contour');
 svg.append(g);
 const inner=S('g',{transform:'translate(160 120)',class:'qca-core'});cityBase(inner,hasWard,hasDigital);
 const detail=S('g',{'aria-hidden':'true',class:'qca-street-detail'});
 // At a building-scale zoom, finer streets, quays and courtyards become legible.
 for(const [x,y,a,b]of [[112,108,'Северная аллея','Northern lane'],[330,202,'Ратушная улица','Town Hall Street'],[577,202,'Музейная улица','Museum Street'],[110,588,'Парковая аллея','Park Lane'],[375,588,'Южная улица','South Street'],[572,740,'Мастерские','Workshops'],[728,414,'Набережная','Embankment'],[120,36,'Железная дорога','Railway'],[615,430,'Речной проспект','River Avenue']])label(detail,x,y,T(a,b),'qca-detail-street');
 for(const [x,y]of [[42,105],[250,106],[481,105],[675,102],[47,543],[303,498],[495,544],[35,645],[306,646],[498,645]]){rect(detail,x,y,18,8,'qca-crossing',1);for(let n=3;n<17;n+=4)line(detail,x+n,y,x+n,y+8,'qca-crossing-stripe')}
 for(const [x,y]of [[155,490],[560,135],[91,520],[245,216],[427,288],[600,474]]){rect(detail,x,y,10,5,'qca-bench',1);line(detail,x+1,y+5,x+1,y+8,'qca-crossing-stripe');line(detail,x+9,y+5,x+9,y+8,'qca-crossing-stripe')}
 inner.append(detail);svg.append(inner);
 const overlay=S('g',{'aria-hidden':'true',class:'qca-survey'});
 label(overlay,90,54,T('СЕВЕРНЫЕ','NORTHERN'),'qca-region-title');label(overlay,90,78,T('ПРЕДМЕСТЬЯ','OUTSKIRTS'),'qca-region-title');
 label(overlay,87,927,T('ЮЖНАЯ','SOUTHERN'),'qca-region-title');label(overlay,87,947,T('ОКРАИНА','OUTSKIRTS'),'qca-region-title');
 label(overlay,1348,470,T('АКВАТОРИЯ','HARBOR'),'qca-region-title',{transform:'rotate(-90 1348 470)'});
 line(overlay,1384,46,1384,112,'qca-compass-line');path(overlay,'M1384 38 L1372 64 L1384 56 L1396 64 Z','qca-compass');label(overlay,1384,28,'N','qca-geolabel');
 // Decorative subdivision lines are omitted from unrevealed eastern water.
 for(let x=0;x<=W;x+=160){line(overlay,x,0,x,8,'qca-survey-tick');line(overlay,x,H-8,x,H,'qca-survey-tick')}
 for(let y=0;y<=H;y+=140){line(overlay,0,y,8,y,'qca-survey-tick');line(overlay,W-8,y,W,y,'qca-survey-tick')}
 svg.append(overlay)
}

function circleFountain(g,x,y){g.append(S('circle',{cx:x,cy:y,r:12,class:'qca-fountain'}),S('circle',{cx:x,cy:y,r:5,class:'qca-fountain-inner'}))}
function specialBase(svg,layer){let g=S('g',{'aria-hidden':'true'});rect(g,0,0,W,H,layer==='historic'?'qca-history-bg':'qca-under-bg',0);for(let y=20;y<H;y+=50)line(g,0,y,W,y,'qca-special-grid');for(let x=20;x<W;x+=50)line(g,x,0,x,H,'qca-special-grid');if(layer==='historic'){for(let i=0;i<4;i++){let x=160+i*220,y=170+(i%2)*25;rect(g,x-65,y-65,130,130,'qca-historic-block',5);icon(g,i===0?'tower':i===1?'museum':i===2?'bureau':'rail',x,y)}road(g,'M110 300 H1020',true);road(g,'M180 550 H945',true);for(let x=210;x<900;x+=170)road(g,`M${x} 300 V550`);label(g,560,95,T('АРХИВНЫЙ ПЛАСТ','ARCHIVAL LAYER'),'qca-special-label')}
 else{for(let x=130;x<1000;x+=185){rect(g,x,205,105,90,'qca-under-room',10);rect(g,x,465,105,90,'qca-under-room',10);road(g,`M${x+52} 295 V465`)}road(g,'M90 380 H1020',true);label(g,560,105,T('НИЖНИЙ ПЛАСТ','LOWER LAYER'),'qca-special-label')}svg.append(g)}
function shortName(g){return (ru?g.meta.ru:g.meta.en)||g.full}
function marker(svg,g,pos,select){const x=pos.x,y=pos.y,accent=g.meta.accent,text=shortName(g),available=g.counts.available+g.counts.started,done=g.counts.completed,total=g.rows.length;
 let pin=S('g',{transform:`translate(${x} ${y})`,class:'qca-pin',tabindex:'0',role:'button','aria-label':g.full+' · '+T('Доступно ','Available ')+available+' · '+T('Завершено ','Completed ')+done+'/'+total,'aria-pressed':String(selected===g.key),'data-qca-group':g.key});
 pin.style.setProperty('--pin',accent);let width=Math.max(104,Math.min(230,text.length*9.2+20));
 pin.append(S('rect',{x:-width/2,y:-39,width,height:80,rx:11,class:'qca-pin-hit'}),S('path',{d:'M0 22 L-8 12 L8 12 Z',class:'qca-pin-tip'}),S('rect',{x:-width/2+3,y:-33,width:width-6,height:50,rx:8,class:'qca-pin-label'}));
 label(pin,0,-14,text,'qca-pin-name');label(pin,0,5,(available?'○ '+available:'')+(done?'  ✓ '+done:'')+(g.counts.locked?'  ◆ '+g.counts.locked:''),'qca-pin-count');
 pin.append(S('circle',{cx:0,cy:0,r:28,class:'qca-overview-pin'}),S('text',{x:0,y:7,class:'qca-overview-count','text-anchor':'middle'},String(total)));pin.dataset.overviewState=done===total?'completed':available?'available':'locked';let hint=S('title',{},g.full);pin.append(hint);
 pin.addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();return}select(g.key);focusDistrictPin(g.key)});pin.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(g.key);focusDistrictPin(g.key)}});pin.addEventListener('focus',()=>{if(runtime&&runtime.svg===svg){let b=viewBox;if(x<b.x+width/2+12||x>b.x+b.w-width/2-12||y<b.y+45||y>b.y+b.h-45){viewBox=clamp({x:x-b.w/2,y:y-b.h/2,w:b.w,h:b.h});updateBox()}}});svg.append(pin)}
const ratio=()=>{let r=runtime?.svg.getBoundingClientRect();return r&&r.width>0?Math.max(.35,r.height/r.width):H/W};
const clamp=b=>{if(b.w>=W-.1)return {x:0,y:0,w:W,h:H};let r=ratio(),w=Math.max(220,Math.min(W-.2,H/r,b.w)),h=Math.min(H,w*r);return {w,h,x:Math.max(0,Math.min(W-w,b.x)),y:Math.max(0,Math.min(H-h,b.y))}};
function defaultBox(){let mobile=innerWidth<600,special=viewLayer!=='city',w=mobile&&special?Math.min(660,H/ratio()):W;return clamp({w,h:w*ratio(),x:mobile&&special?Math.max(0,390-w/2):0,y:0})}
function updateBox(){if(!runtime||!viewBox)return;runtime.svg.setAttribute('viewBox',`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`);runtime.scale.textContent=Math.round(W/viewBox.w*100)+'%';runtime.svg.classList.toggle('qca-overview',viewBox.w>1000&&innerWidth<850);runtime.svg.classList.toggle('qca-close-detail',viewBox.w<640);runtime.inBtn.disabled=viewBox.w<=220.1;runtime.outBtn.disabled=viewBox.w>=W-0.1}
function zoom(f,anchor){if(!viewBox||!runtime)return;let b=viewBox,rect=runtime.svg.getBoundingClientRect(),px=anchor?Math.max(0,Math.min(1,(anchor.x-rect.left)/rect.width)):.5,py=anchor?Math.max(0,Math.min(1,(anchor.y-rect.top)/rect.height)):.5;let max=Math.min(W,H/ratio()),w=Math.max(220,Math.min(W,b.w*f));if(f>1&&w>=max-.1)w=W;let h=Math.min(H,w*ratio());viewBox=clamp({w,h,x:b.x+b.w*px-w*px,y:b.y+b.h*py-h*py});updateBox()}
function pan(dx,dy){if(!viewBox)return;viewBox=clamp({...viewBox,x:viewBox.x+dx,y:viewBox.y+dy});updateBox()}
function controls(svg){let ctl=E('div','qca-controls');let out=B('−',()=>zoom(1.25)),inside=B('+',()=>zoom(.8)),reset=B(T('Вписать','Fit'),()=>{viewBox=clamp({x:0,y:0,w:W,h:H});updateBox()});out.setAttribute('aria-label',T('Уменьшить','Zoom out'));inside.setAttribute('aria-label',T('Увеличить','Zoom in'));let scale=E('output','qca-scale-output','100%');scale.setAttribute('aria-live','polite');ctl.append(out,scale,inside,reset);let arrows=E('div','qca-arrows');for(let [icon,dx,dy,lr,le]of [['←',-1,0,'Влево','Left'],['↑',0,-1,'Вверх','Up'],['↓',0,1,'Вниз','Down'],['→',1,0,'Вправо','Right']]){let b=B(icon,()=>pan(dx*viewBox.w*.12,dy*viewBox.h*.12));b.setAttribute('aria-label',T('Сдвиг '+lr,'Pan '+le));arrows.append(b)}ctl.append(arrows);return {ctl,scale,inBtn:inside,outBtn:out}}
function attach(svg){
 svg.addEventListener('keydown',e=>{if(e.target!==svg)return;let k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0','Home'].includes(k)){e.preventDefault();if(k==='+'||k==='=')zoom(.8);else if(k==='-')zoom(1.25);else if(k==='0'||k==='Home'){viewBox=clamp({x:0,y:0,w:W,h:H});updateBox()}else pan(k==='ArrowLeft'?-viewBox.w*.12:k==='ArrowRight'?viewBox.w*.12:0,k==='ArrowUp'?-viewBox.h*.12:k==='ArrowDown'?viewBox.h*.12:0)}});
 svg.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||e.altKey){e.preventDefault();zoom(e.deltaY<0?.85:1.18,{x:e.clientX,y:e.clientY})}},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType!=='touch')return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...viewBox},moved:false,marker:e.target.closest?.('[data-qca-group]')};swallow=false}else if(pointers.size===2){let [a,b]=[...pointers.values()];drag={pinch:true,distance:Math.hypot(a.x-b.x,a.y-b.y),center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},start:{...viewBox},moved:true};swallow=true;for(let id of pointers.keys())try{svg.setPointerCapture(id)}catch{}}});
 svg.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!drag)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});let rect=svg.getBoundingClientRect();if(pointers.size>=2&&drag.pinch){let [a,b]=[...pointers.values()],dist=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),center={x:(a.x+b.x)/2,y:(a.y+b.y)/2},start=drag.start,w=Math.max(220,Math.min(W,start.w*drag.distance/dist)),h=Math.min(H,w*ratio()),ax=(drag.center.x-rect.left)/rect.width,ay=(drag.center.y-rect.top)/rect.height,bx=(center.x-rect.left)/rect.width,by=(center.y-rect.top)/rect.height;viewBox=clamp({w,h,x:start.x+start.w*ax-w*bx,y:start.y+start.h*ay-h*by});updateBox();return}if(!drag.pinch&&drag.id===e.pointerId){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6){drag.moved=true;swallow=true;try{svg.setPointerCapture(e.pointerId)}catch{}viewBox=clamp({...drag.start,x:drag.start.x-dx*drag.start.w/rect.width,y:drag.start.y-dy*drag.start.h/rect.height});updateBox()}}});
 const end=e=>{pointers.delete(e.pointerId);if(pointers.size===0){drag=null;setTimeout(()=>{swallow=false},80)}else if(pointers.size===1){let [id,p]=[...pointers.entries()][0];drag={id,x:p.x,y:p.y,start:{...viewBox},moved:true};swallow=true}};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))end(e)});
}
function selectGroup(key){if(!runtime)return;const target=runtime.groups.find(g=>g.key===key);if(!target)return;const nextLayer=target.meta.layer||'city';if(nextLayer!==viewLayer){const host=atlasHost||section?.parentElement;if(!host)return;viewLayer=nextLayer;selected=key;search='';viewBox=null;render(host,runtime.groups);runtime.svg.querySelector('[data-qca-group="'+CSS.escape(key)+'"]')?.focus({preventScroll:true});return}selected=key;search='';for(let n of runtime.svg.querySelectorAll('[data-qca-group]'))n.setAttribute('aria-pressed',String(n.getAttribute('data-qca-group')===key));renderPanel(runtime.groups,runtime.panel);renderList(runtime.groups,runtime.list)}
// Global search traverses only the same visible canonical groups as the atlas.
let atlasQuery='',atlasStatus='all',expanded=false,expandReturn=null,atlasHost=null;
function atlasSearch(groups){
 const wrap=E('section','qca-global-search'),row=E('div','qca-search-row'),input=E('input','qca-search qca-global-input'),filter=E('select','qca-global-filter'),results=E('div','qca-global-results'),note=E('p','qca-search-note');
 input.type='search';input.placeholder=T('Найти дело или район…','Find a case or district…');input.setAttribute('aria-label',input.placeholder);input.value=atlasQuery;filter.setAttribute('aria-label',T('Статус дела','Case status'));
 for(const [key,title] of [['all',T('Все статусы','All statuses')],...Object.keys(stateLabels).map(k=>[k,displayState(k)])]){let o=E('option','',title);o.value=key;filter.append(o)}filter.value=atlasStatus;
 results.setAttribute('aria-live','polite');
 function fill(){results.replaceChildren();let q=atlasQuery.trim().toLocaleLowerCase(lang);let matches=groups.flatMap(g=>g.rows.filter(r=>(atlasStatus==='all'||atlasStatus===r.status)&&(!q||r.q.title.toLocaleLowerCase(lang).includes(q)||g.full.toLocaleLowerCase(lang).includes(q))).map(r=>({g,r})));if(!q&&atlasStatus==='all'){note.textContent=T('Поиск по открытым районам и известным делам.','Search discovered districts and known cases.');return}note.textContent=T('Найдено: ','Matches: ')+matches.length+(matches.length>12?T(' · уточни запрос, чтобы увидеть остальные',' · refine your search for more'):'');for(const {g,r}of matches.slice(0,12)){let b=B('',()=>{selectGroup(g.key);focusDistrictPin(g.key);const target=runtime.panel.querySelector('[data-qca-case="'+CSS.escape(r.id)+'"]');if(target){target.click()}},'qca-global-result');b.dataset.qcaResult=r.id;b.append(E('strong','',r.q.title),E('small','',g.full+' · '+displayState(r.status)));results.append(b)}if(!matches.length)results.append(E('p','qca-panel-note',T('Ничего не найдено','No matches')))}
 input.addEventListener('input',()=>{atlasQuery=input.value;fill()});filter.addEventListener('change',()=>{atlasStatus=filter.value;fill()});row.append(input,filter);wrap.append(row,note,results);fill();return wrap
}
function setExpanded(on){
 if(!section?.isConnected)return;expanded=Boolean(on);section.classList.toggle('qca-expanded',expanded);const finder=section.querySelector('.qca-finder');if(finder)finder.open=!expanded;document.documentElement.classList.toggle('qca-expanding',expanded);let b=section.querySelector('.qca-expand');if(b){b.textContent=expanded?T('Свернуть карту','Close expanded map'):T('На весь экран','Expand map');b.setAttribute('aria-pressed',String(expanded))}if(expanded){expandReturn=b;document.body.append(section);section.setAttribute('role','dialog');section.setAttribute('aria-modal','true');section.scrollTop=0;section.querySelector('.qca-expand')?.focus({preventScroll:true})}else{atlasHost?.append(section);section.removeAttribute('role');section.removeAttribute('aria-modal');(expandReturn?.isConnected?expandReturn:b)?.focus({preventScroll:true});expandReturn=null}requestAnimationFrame(()=>{if(runtime&&viewBox){let center={x:viewBox.x+viewBox.w/2,y:viewBox.y+viewBox.h/2},next=clamp(viewBox);viewBox=clamp({...next,x:center.x-next.w/2,y:center.y-next.h/2});updateBox()}})
}
function exitExpanded(){if(expanded){expanded=false;document.documentElement.classList.remove('qca-expanding');if(section?.isConnected){section.classList.remove('qca-expanded');section.removeAttribute('role');section.removeAttribute('aria-modal');atlasHost?.append(section)}expandReturn=null}}
document.addEventListener('keydown',e=>{if(!expanded||document.querySelector('.qwm-dialog[open]'))return;if(e.key==='Escape'){e.preventDefault();setExpanded(false)}else if(e.key==='Tab'&&section){let items=[...section.querySelectorAll('button:not(:disabled),input,select,summary,[tabindex="0"]')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');let first=items[0],last=items.at(-1),active=document.activeElement;if(e.shiftKey&&(active===first||!section.contains(active))){e.preventDefault();last?.focus()}else if(!e.shiftKey&&(active===last||!section.contains(active))){e.preventDefault();first?.focus()}}});

function displayState(x){return stateLabels[x][ru?0:1]}
function renderPanel(groups,panel){
 panel.replaceChildren();let g=groups.find(g=>g.key===selected&&((g.meta.layer||'city')===viewLayer));
 if(!g){panel.append(E('h3','',T('Выбери район','Choose a district')),E('p','qca-panel-note',T('Нажми на метку или выбери район из списка. Открываются существующие карточки со всеми прежними условиями доступа.','Select a marker or a district in the list. Existing case cards open with their current access conditions.')));return}
 let title=E('div','qca-panel-head'),left=E('div');left.append(E('small','qca-overline',T('РАЙОН / ','DISTRICT / ')+g.rows.length),E('h3','',g.full));let go=B(T('К связям района ↘','View district connections ↘'),()=>{let first=g.rows[0]?.node;setMapMode('relations',atlasHost||section?.parentElement);let old=first?.closest('.qwm-district'),fold=old?.querySelector('.qwm-fold');if(fold?.getAttribute('aria-expanded')==='false')fold.click();first?.scrollIntoView({block:'center',behavior:'auto'});first?.focus({preventScroll:true})},'qca-button qca-jump');title.append(left,go);panel.append(title);
 let stats=E('div','qca-counts');for(let k of ['available','started','locked','completed'])stats.append(E('span','qca-stat qca-'+k,displayState(k)+' · '+g.counts[k]));panel.append(stats);
 const box=E('div','qca-cases'),filter=E('input','qca-search');filter.type='search';filter.placeholder=T('Найти дело в районе…','Find a case in this district…');filter.setAttribute('aria-label',filter.placeholder);filter.value=search;function fill(){box.replaceChildren();let q=search.trim().toLocaleLowerCase(lang);let rows=g.rows.filter(x=>x.q.title.toLocaleLowerCase(lang).includes(q));for(let r of rows){let b=B('',()=>{const real=[...document.querySelectorAll('.qwm-node[data-case-id]')].find(x=>canon(x.dataset.caseId)===r.id);if(real){let fold=real.closest('.qwm-district')?.querySelector('.qwm-fold');if(fold?.getAttribute('aria-expanded')==='false')fold.click();const scroll={x:scrollX,y:scrollY};real.click();let modal=document.querySelector('.qwm-dialog[open]');if(modal)modal.addEventListener('close',()=>{requestAnimationFrame(()=>{const target=b.isConnected?b:document.querySelector('[data-qca-case="'+CSS.escape(r.id)+'"]');target?.focus({preventScroll:true});window.scrollTo({left:scroll.x,top:scroll.y,behavior:'instant'})})},{once:true})}},'qca-case');b.dataset.qcaCase=r.id;b.dataset.state=r.status;b.setAttribute('aria-label',r.q.title+' · '+displayState(r.status));b.append(E('span','qca-case-title',r.q.title),E('small','qca-case-state',displayState(r.status)));box.append(b)}if(!rows.length)box.append(E('p','qca-panel-note',T('Нет совпадений','No matches')))}
 if(g.rows.length>5){filter.addEventListener('input',()=>{search=filter.value;fill()});panel.append(filter)}fill();panel.append(box)
}
function focusDistrictPin(key){const pin=runtime?.svg.querySelector('[data-qca-group="'+CSS.escape(key)+'"]');if(!pin)return;if(viewLayer==='city'){const m=/translate\(([-.0-9]+)\s+([-.0-9]+)\)/.exec(pin.getAttribute('transform')||'');if(m){const w=Math.min(620,H/ratio()),h=Math.min(H,w*ratio());viewBox=clamp({w,h,x:Number(m[1])-w/2,y:Number(m[2])-h/2});updateBox()}}pin.focus({preventScroll:true})}function renderList(groups,list){list.replaceChildren();if(runtime?.picker){const sel=runtime.picker;sel.replaceChildren(E('option','',T('Выбрать район…','Select a district…')));sel.firstChild.value='';for(const g of groups.filter(g=>(g.meta.layer||'city')===viewLayer)){const o=E('option','',g.full+' · '+g.rows.length);o.value=g.key;sel.append(o)}sel.value=selected||'';}for(let g of groups.filter(g=>(g.meta.layer||'city')===viewLayer)){let b=B('',()=>{selectGroup(g.key);let pin=runtime.svg.querySelector('[data-qca-group="'+CSS.escape(g.key)+'"]');if(pin){pin.focus({preventScroll:true})}},'qca-list-button');b.setAttribute('aria-pressed',String(selected===g.key));b.dataset.qcaDistrict=g.key;b.append(E('span','qca-list-name',g.full),E('small','',g.rows.length+' · '+T('завершено ','done ')+g.counts.completed));list.append(b)}}
function render(host,groups){atlasHost=host;
 if(section?.isConnected)section.remove();section=E('section','qca-atlas');section.id='qca-atlas';section.setAttribute('aria-label',T('Интерактивная карта Латунной гавани','Interactive map of Brass Harbor'));let visibleLayers=['city',...['historic','under'].filter(k=>groups.some(g=>g.meta.layer===k))];if(!visibleLayers.includes(viewLayer)){viewLayer='city';viewBox=null;selected=null}
 const head=E('div','qca-top'),copy=E('div');copy.append(E('small','qca-overline',T('GINTOKS / ГОРОДСКОЙ АТЛАС','GINTOKS / CITY ATLAS')),E('h3','',T('Латунная гавань','Brass Harbor')),E('p','qca-panel-note',T('Схематический план районов и учреждений, не географический масштаб.','Schematic districts and institutions, not a geographic scale.')));head.append(copy);const pickField=E('label','qca-district-picker',T('Район','District'));const picker=E('select','');picker.setAttribute('aria-label',T('Выбрать район карты города','Choose city map district'));picker.addEventListener('change',()=>{if(picker.value){selectGroup(picker.value);focusDistrictPin(picker.value)}});pickField.append(picker);head.append(pickField);const expand=B(T('На весь экран','Expand map'),()=>setExpanded(!expanded),'qca-button qca-expand');expand.setAttribute('aria-pressed',String(expanded));head.append(expand);const global=atlasSearch(groups),finder=E('details','qca-finder');finder.open=!expanded;finder.append(E('summary','',T('Поиск и фильтры','Search & filters')),global);section.append(head,finder);section.classList.toggle('qca-expanded',expanded);if(expanded){expand.textContent=T('Свернуть карту','Close expanded map')}
 let tabs=E('nav','qca-layers');for(let l of visibleLayers){let key=l,b=B(({city:T('Город','City'),historic:T('Исторический пласт','Historical layer'),under:T('Нижний пласт','Lower layer')})[l],()=>{viewLayer=key;viewBox=defaultBox();selected=null;search='';render(host,groups);runtime.svg.focus({preventScroll:true})});b.dataset.qcaLayer=l;b.setAttribute('aria-pressed',String(l===viewLayer));tabs.append(b)}if(visibleLayers.length>1)section.append(tabs);
 let svg=S('svg',{class:'qca-svg',viewBox:`0 0 ${W} ${H}`,role:'group',tabindex:'0','aria-label':T('Карта. Стрелки сдвигают, плюс и минус меняют масштаб.','Map. Arrows pan, plus and minus zoom.'),preserveAspectRatio:'xMidYMid meet'});let viewport=E('div','qca-viewport');viewport.append(svg);let ctrl=controls(svg);let panel=E('section','qca-panel'),list=E('div','qca-district-list'),grid=E('div','qca-layout'),mapWrap=E('div','qca-mapwrap');mapWrap.append(viewport,ctrl.ctl,E('p','qca-hint',T('Перетаскивай карту, своди два пальца или используй +/−. На компьютере Ctrl + колесо меняет масштаб.','Drag, pinch, or use +/−. On desktop Ctrl + wheel changes zoom.')));panel.setAttribute('aria-live','polite');grid.append(mapWrap,panel);section.append(grid);
 let details=E('details','qca-list-details');details.open=false;details.append(E('summary','',T('Районы списком','District list')),list);section.append(details);
 if(expanded){document.body.append(section);section.setAttribute('role','dialog');section.setAttribute('aria-modal','true')}else host.append(section);
 runtime={svg,scale:ctrl.scale,inBtn:ctrl.inBtn,outBtn:ctrl.outBtn,panel,list,groups,picker};if(!viewBox)viewBox=defaultBox();else viewBox=clamp(viewBox);
 let actual=groups.filter(g=>(g.meta.layer||'city')===viewLayer);if(viewLayer==='city')regionalBase(svg,actual.some(g=>g.key==='mystic'),actual.some(g=>['digital-bureau','digital','cyber'].includes(g.key)));else specialBase(svg,viewLayer);
 const occupied=new Map();for(let [i,g]of actual.entries()){let pos=viewLayer==='city'?{x:g.meta.x+160,y:g.meta.y+120}:{x:380+(i%3)*340,y:450+Math.floor(i/3)*155};let k=pos.x+'/'+pos.y,dupe=occupied.get(k)||0;occupied.set(k,dupe+1);if(dupe)pos={x:pos.x+dupe*105,y:pos.y+dupe*55};marker(svg,g,pos,selectGroup)}if(selected&&!actual.some(g=>g.key===selected))selected=null;
 attach(svg);updateBox();renderPanel(groups,panel);renderList(groups,list)
}
function applyMode(host){if(!host)return;const city=mapMode==='city',map=host.closest('#qwm-map');for(const n of host.querySelectorAll(':scope > .qwm-atlas-head,:scope > .qwm-atlas-terrain,:scope > .qwm-atlas-pins'))if(n.hidden!==city)n.hidden=city;for(const n of map?.querySelectorAll(':scope > .qwm-controls,:scope > .qwm-board,:scope > .qwm-footnote,:scope > .qwm-ward-reveal,.qwm-hero .qwm-intro')||[])if(n.hidden!==city)n.hidden=city;if(modeSwitch?.isConnected)for(const b of modeSwitch.querySelectorAll('button[data-qca-mode]'))b.setAttribute('aria-pressed',String(b.dataset.qcaMode===mapMode));if(map)map.dataset.qcaMode=mapMode;}
function setMapMode(value,host=document.querySelector('#qwm-map:not([hidden]) .qwm-atlas')){if(!host)return;const next=value==='city'?'city':'relations';mapMode=next;if(next==='relations'){exitExpanded();if(section?.isConnected)section.remove();section=null;runtime=null;signature='';applyMode(host);return}applyMode(host);const groups=groupRows();if(groups.length){signature=groups.map(g=>g.key+':'+g.rows.map(r=>r.id+':'+r.status).join(',')).join('|');render(host,groups)}}
function mountModes(host){if(modeSwitch?.isConnected&&modeSwitch.closest('#qwm-map')===host.closest('#qwm-map'))return;modeSwitch=E('div','qwm-switch qca-mode-switch');modeSwitch.setAttribute('role','group');modeSwitch.setAttribute('aria-label',T('Вид карты дел','Case map type'));for(const [id,title] of [['relations',T('Связи дел','Case connections')],['city',T('Карта города','City map')]]){const b=B(title,()=>setMapMode(id,host),'qwm-tab qca-mode-option');b.dataset.qcaMode=id;b.setAttribute('aria-pressed',String(id===mapMode));b.setAttribute('aria-controls','qwm-map');modeSwitch.append(b)}const heading=host.closest('#qwm-map')?.querySelector('#qwm-title');if(heading)heading.after(modeSwitch);else host.before(modeSwitch)}
function scan(){queued=false;let host=document.querySelector('#qwm-map:not([hidden]) .qwm-atlas');if(!host)return;mountModes(host);applyMode(host);if(mapMode!=='city')return;let groups=groupRows();if(!groups.length)return;const sig=groups.map(g=>g.key+':'+g.rows.map(r=>r.id+':'+r.status).join(',')).join('|');if(section?.isConnected&&(section.parentElement===host||expanded&&section.parentElement===document.body)&&sig===signature)return;signature=sig;render(host,groups)}
function schedule(){if(!queued){queued=true;requestAnimationFrame(scan)}}
const start=()=>{let root=document.querySelector('#catalog');if(!root)return;new MutationObserver(schedule).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-state']});document.addEventListener('gt:world-map-ready',schedule);document.addEventListener('gt:catalog-view',e=>{if(e.detail?.view!=='map'){exitExpanded();mapMode='relations';section=null;runtime=null;signature=''}schedule()});document.addEventListener('gt:universe-progress',schedule);window.addEventListener('storage',schedule);window.addEventListener('resize',()=>{if(runtime?.svg.isConnected&&viewBox){let center={x:viewBox.x+viewBox.w/2,y:viewBox.y+viewBox.h/2},next=clamp(viewBox);viewBox=clamp({...next,x:center.x-next.w/2,y:center.y-next.h/2});updateBox()}});schedule()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.GTCityAtlas=Object.freeze({refresh:schedule,selectDistrict:selectGroup,setMode:setMapMode,getMode:()=>mapMode});
})();
