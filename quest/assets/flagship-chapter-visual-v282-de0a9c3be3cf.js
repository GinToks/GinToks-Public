/* GinToks Protocol Zero Hour, chapter 2. Native SVG and controller-local state. */
(()=>{'use strict';
const L=(ru,en)=>({ru,en}),NS='http://www.w3.org/2000/svg';
const obj=(type,id,x,y,w,h,mark,label,extra={})=>({type,id,x,y,w,h,mark,label,...extra});
const v=(ctx,x)=>typeof x==='object'&&x!==null?String(x[ctx.lang==='en'?'en':'ru']||''):String(x??'');
const E=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const S=(p,tag,a={},txt)=>{const n=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(a))n.setAttribute(k,String(val));if(txt!==undefined)n.textContent=txt;p?.append(n);return n};
const rect=(p,x,y,w,h,fill,stroke='#26332d',sw=2,rx=4)=>S(p,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw,rx});
const poly=(p,points,fill,stroke='#26332d',sw=2)=>S(p,'polygon',{points,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'});
const line=(p,x1,y1,x2,y2,stroke='#92a895',sw=2)=>S(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':sw,'stroke-linecap':'round'});
const circle=(p,cx,cy,r,fill,stroke='#23342a',sw=2)=>S(p,'circle',{cx,cy,r,fill,stroke,'stroke-width':sw});
const path=(p,d,stroke='#b9ccaf',sw=3,fill='none')=>S(p,'path',{d,stroke,'stroke-width':sw,fill,'stroke-linecap':'round','stroke-linejoin':'round'});
function text(p,x,y,str,fill='#ecf1d7',size=22,anchor='middle'){if(!str)return;const sz=Math.max(9,Math.min(size,340/Math.max(1,str.length)));return S(p,'text',{x,y,fill,'font-size':sz,'font-family':'ui-monospace,monospace','font-weight':700,'text-anchor':anchor,'dominant-baseline':'middle'},str)}
function shape(p,k,cx,cy,r,fill,stroke,sw=3){
 if(k==='triangle')return poly(p,`${cx},${cy-r} ${cx+r},${cy+r} ${cx-r},${cy+r}`,fill,stroke,sw)
 if(k==='diamond')return poly(p,`${cx},${cy-r} ${cx+r},${cy} ${cx},${cy+r} ${cx-r},${cy}`,fill,stroke,sw)
 return circle(p,cx,cy,r,fill,stroke,sw)
}
function button(label,fn,cls='m2-btn'){const b=E('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
function change(ctx,fn){fn(ctx.state);ctx.save?.()}
function note(ctx,msg){ctx.event?.(msg)}
function validChoice(ctx,ok,message,fail,status,submit){if(!ok){status.textContent=fail;return}status.textContent=message;submit.disabled=true;ctx.complete(message)}
function safeIndex(n,max){return Number.isInteger(n)&&n>=0&&n<max?n:0}
function setList(ctx,key,val){change(ctx,s=>{const a=Array.isArray(s[key])?s[key].filter(x=>typeof x==='string'):[];s[key]=[...new Set([...a,val])].slice(0,40)})}
function seen(ctx,key,val){return Array.isArray(ctx.state[key])&&ctx.state[key].includes(val)}
function environment(svg,kind){
 rect(svg,0,0,800,440,'#314437','#314437',0,0);
 poly(svg,'0,310 800,310 800,440 0,440','#465246','#465246',0);
 line(svg,0,310,800,310,'#899183',2);line(svg,42,440,275,310,'#657863',1);line(svg,756,440,525,310,'#657863',1);
 rect(svg,10,10,780,420,'none','#a8b8a270',2,9);
 if(kind==='gallery'){
  rect(svg,46,36,708,253,'#263b30','#607862',3);
  for(const x of [65,340,615]){rect(svg,x,48,120,165,'#43594a','#728c70',2,2)}
  poly(svg,'160,320 640,320 720,354 82,354','#697f69','#26382b',3);
  rect(svg,82,354,638,58,'#425746','#26382b',3);
 }
 if(kind==='desk'||kind==='loading'){
  rect(svg,40,47,720,240,'#3b5140','#657962',3);
  for(const x of [65,390]){rect(svg,x,68,295,142,'#2c4735','#718a70',3);line(svg,x+147,68,x+147,210,'#5e7d61',2)}
  poly(svg,'32,307 716,307 768,342 80,342','#74836d','#2c3c2c',3);rect(svg,80,342,688,66,'#405542','#2e402e',3);
 }
 if(kind==='corridor'){
  poly(svg,'0,40 800,40 633,310 164,310','#485d4b','#627b62',2);
  rect(svg,89,80,154,230,'#3b503d','#8aa183',4);rect(svg,557,80,154,230,'#3b503d','#8aa183',4);
  line(svg,400,310,400,440,'#92a77e',3);line(svg,231,310,111,440,'#738e70',2);line(svg,569,310,689,440,'#738e70',2);
 }
 if(kind==='archive'){
  rect(svg,38,57,724,326,'#273b2f','#81957b',3);
  for(const yy of [142,235,330])rect(svg,40,yy,720,12,'#82907a','#334b37',2,0);
  for(const xx of [245,550])rect(svg,xx,60,12,322,'#5d775c','#304633',2,0);
 }
 for(const [x,y,dx,dy] of [[22,22,32,32],[778,22,-32,32],[22,418,32,-32],[778,418,-32,-32]]){line(svg,x,y,x+dx,y,'#b4d7aa',3);line(svg,x,y,x,y+dy,'#b4d7aa',3)}
}
function draw(svg,item,ctx,choose,flipped=false,selected=false){
 const {x,y,w,h,type,id}=item,g=S(svg,'g',{transform:`translate(${x} ${y}) scale(${w/200} ${h/140})`,class:'m2-object'+(selected?' m2-selected':''),'data-m2-object':id});
 const ink='#21372a',paper='#d6dfc2',mark=v(ctx,flipped&&item.back?item.back:item.mark);
 if(choose){g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',v(ctx,item.label));S(g,'title',{},v(ctx,item.label))}
 switch(type){
 case 'pedestal':
 poly(g,'16,31 184,31 198,45 2,45','#93a68c',ink,3);rect(g,11,45,178,91,'#617d5f',ink,3,2);rect(g,57,67,86,44,'#e1e6c8',ink,2,2);text(g,100,89,mark,ink,23);break;
 case 'receipt':case 'note':
 rect(g,8,7,184,126,paper,'#65765e',2,5);
 for(const y of [24,111])line(g,23,y,177,y,'#97a18a',2);
 if(flipped&&item.back){rect(g,15,37,170,61,'#f1e7b6','#b18d53',3,2);text(g,100,67,mark,ink,23)}
 else{text(g,100,69,mark,ink,23)}
 break;
 case 'box':{
 const c=item.color==='amber'?'#c5a56d':item.color==='gray'?'#9aa59e':item.color==='red'?'#ac6254':'#6987a4';
 poly(g,'5,34 44,9 194,9 154,34',c,ink,3);poly(g,'154,34 194,9 194,112 154,138','#718975',ink,3);rect(g,5,34,149,104,c,ink,3,2);
 for(let i=0;i<(item.bands||0);i++)poly(g,`${22+i*50},35 ${37+i*50},35 ${112+i*40},138 ${96+i*40},138`,'#e6ead1','none',0);
 if(item.padded){for(const y of [62,93,123])line(g,14,y,145,y,'#b1915d',2);line(g,43,36,43,136,'#b1915d',2);line(g,89,36,89,136,'#b1915d',2)}if(item.shape){shape(g,item.shape,130,76,23,item.blue?'#6599bd':'#e6cf8b',ink,3);text(g,130,79,mark,ink,19)}else if(mark){rect(g,25,61,110,40,paper,ink,2,2);text(g,80,81,mark,ink,24)}if(item.seal){circle(g,54,102,24,'#dcd7ad',ink,3);circle(g,54,102,17,'none','#516749',4);text(g,54,102,'C-4',ink,14)}
 break;}
 case 'tag':rect(g,10,13,180,114,paper,'#809a7a',3,6);if(item.shape==='triangle'){shape(g,'triangle',56,66,29,'#6599bd','#224960',3);circle(g,142,66,31,'#e7e4c5',ink,3);circle(g,142,66,23,'none','#54734e',4);text(g,142,66,mark,ink,16)}else text(g,100,72,mark,ink,25);break;
 case 'sign':rect(g,3,18,194,104,'#263f2e','#8b9b81',3,5);text(g,100,70,mark,'#dff1d3',25);break;
 case 'lamp':
 rect(g,23,26,154,91,'#263c30','#82937c',3,10);
 if(item.on){circle(g,100,71,41,'#c7e38b','#eaffad',5);circle(g,100,71,29,'#e9f4b2','#e9f4b2',0)}
 else{circle(g,100,71,34,'#3a5140','#81937c',4);circle(g,100,71,22,'#273d30','#273d30',0)}
 break;
 case 'shelf':rect(g,5,5,190,130,'#455f48','#8ba686',3);line(g,5,55,195,55,'#99a890',7);line(g,5,105,195,105,'#99a890',7);rect(g,60,14,80,26,paper,ink,2,3);text(g,100,27,mark,ink,20);break;
 case 'relief':
 rect(g,18,14,164,108,'#a99669','#d2ba77',4);circle(g,100,68,39,'#c0ab6d','#877747',4);path(g,'M63 81 Q102 34 137 81','#7e6a3b',4);circle(g,100,63,17,'#e0c58a','#8e7c45',2);text(g,100,118,mark,ink,18);break;
 case 'panel':
 rect(g,5,8,190,124,'#283f32','#83a184',3,7);rect(g,15,18,170,102,'#153225','#789979',2);text(g,100,68,mark,'#bfeab9',29);break;
 }
 if(choose){
 const hit=rect(g,0,0,200,140,'transparent','transparent',0);hit.setAttribute('class','m2-hit');
 rect(g,1,1,198,138,'none','#eff0a4',3,3).setAttribute('class','m2-outline');
 circle(g,185,15,12,'#1b3729','#d6efbb',2);text(g,185,15,'+', '#e8f5d2',17);
 g.addEventListener('click',()=>choose(id));g.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(id)}})
 }
 return g;
}
function setup(ctx,title,intro){
 const host=ctx.host;host.replaceChildren();const panel=E('section','m2-stage');panel.append(E('h3','m2-title',v(ctx,title)),E('p','m2-instruction',v(ctx,intro)));host.append(panel);return panel
}
function panorama(ctx,panel,views){
 const box=E('section','m2-panorama'),bar=E('div','m2-view-nav'),status=E('p','m2-status'),viewport=E('div','m2-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440',role:'group','aria-label':ctx.t('Панорама комнаты с предметами для осмотра','Room panorama with inspectable objects')});viewport.append(svg);
 const tools=E('div','m2-tools'),detail=E('p','m2-detail',ctx.t('Выбери предмет, чтобы приблизить его.','Select an object to inspect it.'));detail.setAttribute('aria-live','polite');
 let idx=safeIndex(ctx.state.view,views.length),selected=typeof ctx.state.focus==='string'?ctx.state.focus:null,zoom=Number.isFinite(ctx.state.zoom)?Math.max(1,Math.min(3,ctx.state.zoom)):1;
 const flip=button(ctx.t('Осмотреть оборот','Inspect reverse'),()=>{const item=current();if(!item?.back)return;setList(ctx,'flipped',item.id);note(ctx,ctx.t('Осмотрен оборот улики','Reverse side inspected'));paint();},'m2-btn m2-flip');flip.hidden=true;
 const minus=button('−',()=>{zoom=Math.max(1,zoom-.5);if(zoom===1)selected=null;persist();crop()});minus.setAttribute('aria-label',ctx.t('Уменьшить','Zoom out'));
 const plus=button('+',()=>{zoom=Math.min(3,zoom+.5);persist();crop()});plus.setAttribute('aria-label',ctx.t('Приблизить','Zoom in'));
 const reset=button(ctx.t('Вся комната','Whole view'),()=>{selected=null;zoom=1;persist();paint()});
 const percent=E('span','m2-percent','100%');tools.append(minus,percent,plus,reset,flip);
 function current(){return views[idx].items.find(o=>o.id===selected)}
 function persist(){change(ctx,s=>{s.view=idx;s.focus=selected;s.zoom=zoom})}
 function crop(){const item=current();const vw=800/zoom,vh=440/zoom,cx=item?item.x+item.w/2:400,cy=item?item.y+item.h/2:220;svg.setAttribute('viewBox',`${Math.max(0,Math.min(800-vw,cx-vw/2))} ${Math.max(0,Math.min(440-vh,cy-vh/2))} ${vw} ${vh}`);percent.textContent=Math.round(zoom*100)+'%';minus.disabled=zoom===1;plus.disabled=zoom===3;flip.hidden=!item?.back;flip.textContent=seen(ctx,'flipped',item?.id)?ctx.t('Оборот открыт','Reverse revealed'):ctx.t('Осмотреть оборот','Inspect reverse');flip.disabled=seen(ctx,'flipped',item?.id)}
 function select(id){selected=id;const item=current();if(!item)return;zoom=Math.max(1.5,Math.min(3,Math.min(800/(item.w+90),440/(item.h+60))));setList(ctx,'inspected',id);persist();note(ctx,ctx.t('Предмет осмотрен','Object inspected'));paint()}
 function paint(){const view=views[idx];svg.replaceChildren();environment(svg,view.env);for(const o of view.items)draw(svg,o,ctx,select,seen(ctx,'flipped',o.id),o.id===selected);status.textContent=ctx.t('Панорама ','Panorama ')+(idx+1)+' / '+views.length+' · '+v(ctx,view.title);detail.textContent=current()?v(ctx,current().label):ctx.t('Выбери предмет, чтобы приблизить его.','Select an object to inspect it.');for(const [i,b] of [...bar.children].entries())b.setAttribute('aria-pressed',String(i===idx));crop()}
 views.forEach((view,i)=>{const b=button(v(ctx,view.title),()=>{idx=i;selected=null;zoom=1;persist();paint()});bar.append(b)});
 box.append(bar,status,viewport,tools,detail);panel.append(box);paint();return box;
}
function options(ctx,panel,key,items,title){
 const wrap=E('div','m2-choice-block');wrap.append(E('h4','',v(ctx,title)));const list=E('div','m2-choices');
 function paint(){for(const b of list.children)b.setAttribute('aria-pressed',String(ctx.state[key]===b.dataset.choice))}
 for(const [id,label] of items){const b=button(v(ctx,label),()=>{change(ctx,s=>s[key]=id);paint()},'m2-btn m2-option');b.dataset.choice=id;list.append(b)}
 wrap.append(list);panel.append(wrap);paint()
}
function submit(ctx,panel,verify,good,fail){const status=E('p','m2-feedback');status.setAttribute('role','status');const b=button(ctx.t('Проверить решение','Check solution'),()=>validChoice(ctx,verify(),v(ctx,good),v(ctx,fail),status,b),'m2-btn m2-primary');panel.append(b,status);return b}
const packViews=[
 {env:'gallery',title:L('Зал A','Hall A'),items:[obj('pedestal','stand',275,145,250,220,'L-17',L('Пустой постамент оригинала L-17','Empty pedestal for original L-17')),obj('sign','hall',585,55,142,72,'A',L('Зал A','Hall A'))]},
 {env:'loading',title:L('Упаковка Лины · 20:30','Lina’s packing · 20:30'),items:[obj('box','amber',252,145,290,224,'',L('Янтарный мягкий футляр, синяя треугольная бирка и непрерывная круглая пломба C-4','Amber padded case, blue triangular tag and continuous circle seal C-4'),{color:'amber',padded:true,shape:'triangle',blue:true,seal:true}),obj('receipt','lina',61,245,185,112,'20:30 / L-17',L('Запись Лины: оригинал L-17 в янтарном футляре','Lina’s record: original L-17 in the amber case'))]},
 {env:'loading',title:L('Схема со слов Олега · 20:38','Oleg’s witness sketch · 20:38'),items:[obj('box','red',252,153,290,214,'T-9',L('Красный учебный футляр T-9, который видел Олег; это не кадр камеры','Red training case T-9 seen by Oleg; not camera footage'),{color:'red'})]}
];
function renderPack(c){
 const p=setup(c,L('Панорама: два футляра','Panorama: two cases'),L('Осмотри пустую витрину и запись Лины о переносе оригинала. Отдельно открой схему со слов Олега. Не принимай красный учебный футляр за оригинал.','Inspect the empty display and Lina’s transfer record. Separately open Oleg’s witness sketch. Do not confuse the red training case with the original.'));
 panorama(c,p,packViews);options(c,p,'answer',[['amber',L('Янтарный мягкий, синий треугольник, непрерывный круг C-4','Amber padded, blue triangle, continuous circle C-4')],['red',L('Красный учебный T-9','Red training T-9')],['unknown',L('Ни один футляр не подтверждён','Neither case is supported')]],L('Визуальная подпись оригинала','Visual signature of the original'));
 submit(c,p,()=>seen(c,'inspected','amber')&&seen(c,'inspected','lina')&&seen(c,'inspected','red')&&c.state.answer==='amber',L('Оригинал: янтарный мягкий футляр, синяя треугольная бирка, непрерывный круг C-4. T-9 — отдельный учебный футляр.','Original: amber padded case, blue triangular tag, continuous circle C-4. T-9 is a separate training case.'),L('Сначала осмотри футляр и запись Лины, затем отдельную схему со слов Олега.','Inspect the case and Lina’s record, then Oleg’s separate witness sketch.'))
}
/* An inspection-light simulation; does not introduce new fluorescence or chemical facts. */
function renderSeal(c){
 const p=setup(c,L('Осмотровый свет и лупа','Inspection light and magnifier'),L('На видеозаписи мелкие детали теряются. Чтобы сверять предмет на камерах, направь условный осмотровый свет на синюю бирку и круглую пломбу. Увеличь каждую область и запомни форму бирки и отметку пломбы.','Small details get lost in footage. For comparison, move the simulated inspection light over the blue tag and circular seal. Magnify both areas and note the tag shape and seal mark.'));
 const box=E('section','m2-panorama'),bar=E('div','m2-tools'),status=E('p','m2-status'),view=E('div','m2-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440',role:'group','aria-label':c.t('Синий треугольник и непрерывная круглая пломба','Blue triangle and continuous circle seal')});view.append(svg);
 const toggle=button('',()=>{change(c,s=>s.lamp=!s.lamp);record();paint()});toggle.dataset.m2Lamp='1';
 const tag=button(c.t('Луч на бирку','Beam over tag'),()=>move('tag'));tag.dataset.m2Area='tag';
 const seal=button(c.t('Луч на пломбу','Beam over seal'),()=>move('seal'));seal.dataset.m2Area='seal';
 const zoom=button(c.t('Увеличить область','Magnify area'),()=>{change(c,s=>s.zoom=!s.zoom);record();paint()});zoom.dataset.m2Zoom='1';
 const reset=button(c.t('Весь кадр','Full view'),()=>{change(c,s=>{s.zoom=false;s.area=null});paint()});
 function move(a){change(c,s=>{s.area=a;s.zoom=false});paint()}
 function record(){if(c.state.lamp&&c.state.zoom&&['tag','seal'].includes(c.state.area))setList(c,'seen',c.state.area)}
 function paint(){
  const area=c.state.area,on=!!c.state.lamp,large=!!c.state.zoom;
  toggle.textContent=on?c.t('Выключить свет','Turn light off'):c.t('Включить свет','Turn light on');toggle.setAttribute('aria-pressed',String(on));zoom.textContent=large?c.t('Уменьшить','Zoom out'):c.t('Увеличить область','Magnify area');zoom.disabled=!area;
  svg.replaceChildren();rect(svg,0,0,800,440,'#1b3026','#1b3026',0,0);rect(svg,52,55,696,326,'#a78d61','#d8c194',3,20);for(const y of [112,166,220,274,328])line(svg,68,y,730,y,'#b59d6e',2);for(let x=112;x<720;x+=100)line(svg,x,73,x,365,'#b59d6e',2);
  // Only the canonical tag shape/color and seal mark are in the graphic.
  poly(svg,'250,100 330,250 170,250','#669bc0','#224960',5);circle(svg,550,188,86,'#e7e4c5','#314e37',4);circle(svg,550,188,65,'none','#54734e',8);text(svg,550,188,'C-4','#283c2b',42);
  if(!on)rect(svg,0,0,800,440,'#121b1a','none',0,0).setAttribute('opacity','.48');
  if(on&&area){const x=area==='tag'?250:550;circle(svg,x,185,130,'#e9ecbb','none',0).setAttribute('opacity','.14');circle(svg,x,185,130,'none','#e5f1c5',3)}
  if(large&&area)svg.setAttribute('viewBox',area==='tag'?'100 38 300 300':'400 38 300 300');else svg.setAttribute('viewBox','0 0 800 440');
  status.textContent=on&&large&&area==='tag'?c.t('Синяя треугольная бирка.','Blue triangular tag.'):on&&large&&area==='seal'?c.t('Непрерывный круг; обозначение C-4.','Continuous circle; C-4 marking.'):c.t('Направь свет на одну метку и увеличь её.','Aim the light at one mark and magnify it.');
 }
 svg.addEventListener('pointerdown',e=>{const r=svg.getBoundingClientRect();if(!c.state.zoom)move((e.clientX-r.left)/r.width<.5?'tag':'seal')});
 bar.append(toggle,tag,seal,zoom,reset);box.append(view,bar,status);p.append(box);
 options(c,p,'answer',[['ok',L('Синий треугольник + непрерывный круг C-4','Blue triangle + continuous circle C-4')],['red',L('Красная бирка + разорванный круг','Red tag + broken circle')],['other',L('Синий круг + треугольная пломба','Blue circle + triangular seal')]],L('Метки для проверки видеозаписи','Marks for footage comparison'));
 submit(c,p,()=>seen(c,'seen','tag')&&seen(c,'seen','seal')&&c.state.answer==='ok',L('Метки осмотрены: синий треугольник и непрерывный круг C-4.','Marks inspected: blue triangle and continuous circle C-4.'),L('Включи свет и увеличь обе области по очереди перед выбором.','Enable the light and magnify both areas before choosing.'));paint()
}
function time(n){n=(n+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const syncA=[{time:1241,on:false},{time:1242,on:true},{time:1243,on:false}],syncB=[{time:1244,on:false},{time:1245,on:true},{time:1246,on:false}];
function renderSync(c){
 const p=setup(c,L('Синхронизация по общей лампе','Synchronization by the shared lamp'),L('Обе камеры видят один и тот же световой импульс. Найди на каждой ленте момент вспышки и приведи отображаемое время камеры B к шкале камеры A.','Both cameras see the same light pulse. Find that moment in both recordings and correct camera B time to the camera A scale.'));
 const grid=E('div','m2-camera-grid'),status=E('p','m2-status');status.setAttribute('aria-live','polite');const panes={},sets={a:syncA,b:syncB},offset=E('div','m2-offset'),label=E('strong','',c.t('Поправка B','B correction')),value=E('span','m2-percent');let shift=Number.isInteger(c.state.offset)?Math.max(-6,Math.min(6,c.state.offset)):0;
 function delta(d){shift=Math.max(-6,Math.min(6,shift+d));change(c,s=>s.offset=shift);paint()}
 const minus=button('−1',()=>delta(-1)),plus=button('+1',()=>delta(1));minus.dataset.m2Offset='minus';plus.dataset.m2Offset='plus';minus.setAttribute('aria-label',c.t('Уменьшить поправку','Decrease correction'));plus.setAttribute('aria-label',c.t('Увеличить поправку','Increase correction'));offset.append(label,minus,value,plus);p.append(offset);
 for(const k of ['a','b']){const pane=E('section','m2-camera-pane'),title=E('h4','',c.t('Камера ','Camera ')+k.toUpperCase()),clock=E('div','m2-camera-time'),view=E('div','m2-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440',role:'img','aria-label':c.t('Кадр камеры ','Camera frame ')+k.toUpperCase()}),nav=E('div','m2-view-nav');view.append(svg);sets[k].forEach((f,i)=>{const b=button(time(f.time),()=>{change(c,s=>s[k]=i);paint()});b.dataset.m2Frame=k+'-'+i;nav.append(b)});pane.append(title,clock,view,nav);grid.append(pane);panes[k]={clock,svg,nav}}
 function paint(){const ai=safeIndex(c.state.a,3),bi=safeIndex(c.state.b,3);value.textContent=(shift>0?'+':'')+shift+' '+c.t('мин','min');for(const [k,i] of [['a',ai],['b',bi]]){const f=sets[k][i],pane=panes[k];pane.svg.replaceChildren();environment(pane.svg,'corridor');rect(pane.svg,315,92,170,191,'#2d4233','#7c9678',5,9);circle(pane.svg,400,187,57,f.on?'#e4f2aa':'#344735',f.on?'#f0ffc2':'#75906f',5);if(f.on)circle(pane.svg,400,187,74,'none','#d2ec91',5);pane.clock.textContent=k==='a'?time(f.time):time(f.time)+' → '+time(f.time+shift)+' '+c.t('по A','on A');for(const [ix,b] of [...pane.nav.children].entries())b.setAttribute('aria-pressed',String(ix===i))}status.textContent=c.t('Сравнение: A ','Comparison: A ')+time(syncA[ai].time)+' · B '+time(syncB[bi].time+shift)+' '+c.t('по шкале A','on A scale')}
 p.append(grid,status);paint();submit(c,p,()=>{const ai=safeIndex(c.state.a,3),bi=safeIndex(c.state.b,3);return syncA[ai].on&&syncB[bi].on&&shift===-3&&syncA[ai].time===syncB[bi].time+shift},L('Общий импульс: A 20:42 = B 20:45. Поправка камеры B −3 минуты.','Shared pulse: A 20:42 = B 20:45. Camera B correction −3 minutes.'),L('Выбери общий импульс в обеих лентах и выставь поправку B.','Choose the shared pulse in both recordings and set the B correction.'))
}
/* Two actual observed frames, plus a clearly separate witness sketch. */
const routeViews=[
 {env:'corridor',title:L('Камера A · 20:42 · восточный коридор','Camera A · 20:42 · east corridor'),items:[obj('box','a',276,150,275,216,'',L('Янтарный футляр в восточном коридоре, камера A 20:42','Amber case in east corridor, camera A 20:42'),{color:'amber',padded:true,shape:'triangle',blue:true,seal:true})]},
 {env:'corridor',title:L('Камера B · 20:49 · ворота хранилища','Camera B · 20:49 · vault gate'),items:[obj('box','b',340,158,248,207,'',L('Янтарный футляр у ворот хранилища, камера B 20:49','Amber case at vault gate, camera B 20:49'),{color:'amber',padded:true,shape:'triangle',blue:true,seal:true}),obj('sign','gate',70,63,149,79,'K-4',L('Ворота хранилища K-4','Vault gate K-4'))]},
 {env:'loading',title:L('Отдельное наблюдение Олега · 20:38','Separate Oleg observation · 20:38'),items:[obj('box','witness',275,152,282,216,'T-9',L('Красный учебный T-9; наблюдение Олега, а не видео','Red training T-9; Oleg’s observation, not footage'),{color:'red'})]}
];
function renderRoute(c){
 const p=setup(c,L('Один футляр, две камеры','One case, two cameras'),L('Поправка B известна: −3 минуты. Сравни два кадра с янтарным футляром и отдельно наблюдение Олега. Приблизь футляры; найди фактическое время камеры B и интервал от A.','The B correction is known: −3 minutes. Compare the two amber-case frames and the separate Oleg observation. Zoom into the cases; establish B’s actual time and elapsed interval from A.'));
 panorama(c,p,routeViews);options(c,p,'actual',[['2046',L('20:46','20:46')],['2049',L('20:49','20:49')],['2045',L('20:45','20:45')]],L('Фактическое время у ворот','Actual time at the gate'));options(c,p,'gap',[['4',L('4 минуты','4 minutes')],['7',L('7 минут','7 minutes')],['3',L('3 минуты','3 minutes')]],L('Интервал от восточного коридора','Elapsed from east corridor'));
 submit(c,p,()=>seen(c,'inspected','a')&&seen(c,'inspected','b')&&seen(c,'inspected','witness')&&c.state.actual==='2046'&&c.state.gap==='4',L('Один янтарный футляр: A 20:42 → B 20:46 по эталону. Интервал четыре минуты.','One amber case: A 20:42 → B 20:46 reference time. Four-minute interval.'),L('Осмотри обе записи и отдельно красный T-9. Примени поправку B к 20:49, затем сравни с A.','Inspect both recordings and the separate red T-9. Apply the B correction to 20:49, then compare with A.'))
}
const receiptViews=[
 {env:'desk',title:L('Приёмка Марка · K-4','Mark’s receipt · K-4'),items:[obj('receipt','receipt',239,158,326,173,'K-4 / 20:48',L('Приёмка Марка в хранилище K-4, 20:48','Mark’s receipt at vault K-4, 20:48'),{back:'C-4'}),obj('tag','tag',570,164,162,112,'C-4',L('Приёмка подтверждает синюю треугольную бирку и непрерывный круг C-4','Receipt confirms the blue triangular tag and continuous circle C-4'),{shape:'triangle'})]}
];
const events=[
 {id:'witness',label:L('Олег · красный T-9 · 20:38','Oleg · red T-9 · 20:38'),item:obj('box','r',60,50,230,150,'T-9',L('Учебный футляр','Training case'),{color:'red'})},
 {id:'a',label:L('Камера A · 20:42','Camera A · 20:42'),item:obj('box','a',60,50,230,150,'',L('Янтарный футляр','Amber case'),{color:'amber',padded:true,blue:true,shape:'triangle',seal:true})},
 {id:'b',label:L('Камера B · 20:49 → 20:46','Camera B · 20:49 → 20:46'),item:obj('box','b',60,50,230,150,'',L('Янтарный футляр','Amber case'),{color:'amber',padded:true,blue:true,shape:'triangle',seal:true})},
 {id:'receipt',label:L('Марк · K-4 · 20:48','Mark · K-4 · 20:48'),item:obj('receipt','doc',60,50,230,150,'K-4 / 20:48',L('Приёмка','Receipt'))}
];
function renderReceipt(c){
 const p=setup(c,L('Приёмка и цепочка движения','Receipt and movement chain'),L('В хранилище K-4 есть подтверждение Марка. Осмотри квитанцию и отметку C-4, затем выложи по порядку только три звена движения оригинального янтарного футляра. Красный T-9 относится к отдельному наблюдению.','Vault K-4 contains Mark’s confirmation. Inspect the receipt and C-4 marking, then arrange only the three events tracing the original amber case. The red T-9 belongs to a separate observation.'));
 panorama(c,p,receiptViews);
 const board=E('div','m2-final-board'),sequence=E('ol','m2-sequence'),tools=E('div','m2-tools');p.append(E('h4','',c.t('Выбери звенья по порядку','Choose the links in order')));
 function selected(){return Array.isArray(c.state.chain)?c.state.chain.filter(x=>events.some(y=>y.id===x)).slice(0,4):[]}
 function paint(){const order=selected();sequence.replaceChildren();for(const id of order){const e=events.find(x=>x.id===id);sequence.append(E('li','',v(c,e.label)))}for(const b of board.children)b.setAttribute('aria-pressed',String(order.includes(b.dataset.m2Chain)))}
 for(const e of events){const b=button('',()=>{const order=selected();if(order.includes(e.id))return;change(c,s=>s.chain=[...order,e.id]);paint()},'m2-btn m2-final-card');b.dataset.m2Chain=e.id;const svg=S(null,'svg',{viewBox:'0 0 350 260',role:'img','aria-label':v(c,e.item.label)});rect(svg,0,0,350,260,'#263c2d','#759475',2,12);draw(svg,e.item,c);b.append(svg,E('strong','',v(c,e.label)));board.append(b)}
 const undo=button(c.t('Убрать последнее','Undo last'),()=>{change(c,s=>s.chain=selected().slice(0,-1));paint()});undo.dataset.m2ChainUndo='1';const clear=button(c.t('Очистить порядок','Clear order'),()=>{change(c,s=>s.chain=[]);paint()});clear.dataset.m2ChainClear='1';tools.append(undo,clear);p.append(board,sequence,tools);paint();
 submit(c,p,()=>seen(c,'inspected','receipt')&&seen(c,'inspected','tag')&&selected().join(',')==='a,b,receipt',L('Маршрут подтверждён: A 20:42 → B 20:46 → приёмка Марка K-4 20:48, пломба C-4 и бирка совпадают.','Route confirmed: A 20:42 → B 20:46 → Mark’s K-4 receipt 20:48; C-4 seal and tag match.'),L('Осмотри приёмку и отметку, оставь только кадры оригинала в фактическом времени и квитанцию.','Inspect the receipt and mark; retain only original-case recordings in actual time and the receipt.'))
}
(window.GTMegaChapters??=[]).push({order:2,stages:[
 {id:'m2-packing',title:L('Панорама упаковочной','Packing-room panorama'),story:L('В музее света Северной пристани оригинал L-17 снят с витрины. В записи Лины 20:30 фигурирует янтарный мягкий футляр. Олег в 20:38 видел красный учебный T-9. Сравни визуальные признаки, а не только показания.','At the North Quay light museum, original L-17 is no longer on display. Lina’s 20:30 record identifies an amber padded case. Oleg saw a red training T-9 at 20:38. Compare visual features, not just accounts.'),hint:L('Схема со слов Олега — отдельный источник, не кадр оригинала.','Oleg’s sketch is a separate source, not a camera frame of the original.'),render:renderPack},
 {id:'m2-seal',title:L('Метки оригинала','Original case marks'),story:L('Для проверки дальнейших кадров нужна однозначная визуальная подпись футляра. Осмотри бирку и целостность пломбы. Осмотровый свет лишь подсвечивает известные метки, не является новым лабораторным результатом.','To check subsequent footage, establish an unambiguous visual signature. Inspect the tag and seal integrity. The inspection light highlights known marks; it is not a new laboratory result.'),hint:L('Увеличь обе области при включённом свете.','Magnify both areas with the light enabled.'),render:renderSeal},
 {id:'m2-sync',title:L('Калибровка двух камер','Two-camera calibration'),story:L('Камеры A и B записывают один световой импульс, но их отметки времени не совпадают. Найди одинаковый момент на обеих лентах.','Cameras A and B record one light pulse, but their timestamps differ. Find the same moment in both feeds.'),hint:L('Прибавляй поправку к времени B, чтобы общий импульс совпал со временем A.','Add the correction to B time so the shared pulse matches A time.'),render:renderSync},
 {id:'m2-route',title:L('Восточный коридор и ворота','East corridor and gate'),story:L('Камера A записала янтарный футляр в восточном коридоре. Камера B позднее увидела его у ворот хранилища. Поправка B уже известна.','Camera A recorded the amber case in the east corridor. Camera B later saw it at the vault gate. The B correction is known.'),hint:L('20:49 на B — это не 20:49 по общей шкале. Красный T-9 не входит в видеомаршрут.','20:49 on B is not 20:49 on the reference scale. Red T-9 is not part of this footage trail.'),render:renderRoute},
 {id:'m2-receipt',title:L('Подтверждённая приёмка','Confirmed receipt'),story:L('В ведомости хранилища K-4 есть приёмка Марка в 20:48, подтверждающая бирку и пломбу. Восстанови последовательность движения оригинала по независимым источникам.','Vault K-4 records Mark’s receipt at 20:48, confirming the tag and seal. Reconstruct the original’s movement from independent sources.'),hint:L('Кадр A, исправленный кадр B, приёмка. Красный футляр Олега относится к другому предмету.','Frame A, corrected frame B, receipt. Oleg’s red case is a different object.'),render:renderReceipt}
]});
})();
