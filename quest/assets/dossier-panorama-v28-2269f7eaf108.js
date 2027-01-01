/* GinToks original official case. Native SVG, no network, no external assets. */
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
function button(label,fn,cls='pn-btn'){const b=E('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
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
 const {x,y,w,h,type,id}=item,g=S(svg,'g',{transform:`translate(${x} ${y}) scale(${w/200} ${h/140})`,class:'pn-object'+(selected?' pn-selected':''),'data-pn-object':id});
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
 const c=item.color==='gray'?'#9aa59e':item.color==='red'?'#ac755f':'#6987a4';
 poly(g,'5,34 44,9 194,9 154,34',c,ink,3);poly(g,'154,34 194,9 194,112 154,138','#718975',ink,3);rect(g,5,34,149,104,c,ink,3,2);
 for(let i=0;i<(item.bands||0);i++)poly(g,`${22+i*50},35 ${37+i*50},35 ${112+i*40},138 ${96+i*40},138`,'#e6ead1','none',0);
 if(item.shape){shape(g,item.shape,130,80,25,'#e6cf8b',ink,3);text(g,130,84,mark,ink,19)}else if(mark){rect(g,25,61,110,40,paper,ink,2,2);text(g,80,81,mark,ink,24)}
 break;}
 case 'tag':rect(g,10,13,180,114,paper,'#809a7a',3,6);text(g,100,72,mark,ink,25);break;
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
 const hit=rect(g,0,0,200,140,'transparent','transparent',0);hit.setAttribute('class','pn-hit');
 rect(g,1,1,198,138,'none','#eff0a4',3,3).setAttribute('class','pn-outline');
 circle(g,185,15,12,'#1b3729','#d6efbb',2);text(g,185,15,'+', '#e8f5d2',17);
 g.addEventListener('click',()=>choose(id));g.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(id)}})
 }
 return g;
}
function setup(ctx,title,intro){
 const host=ctx.host;host.replaceChildren();const panel=E('section','pn-stage');panel.append(E('h3','pn-title',v(ctx,title)),E('p','pn-instruction',v(ctx,intro)));host.append(panel);return panel
}
function panorama(ctx,panel,views){
 const box=E('section','pn-panorama'),bar=E('div','pn-view-nav'),status=E('p','pn-status'),viewport=E('div','pn-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440',role:'group','aria-label':ctx.t('Панорама комнаты с предметами для осмотра','Room panorama with inspectable objects')});viewport.append(svg);
 const tools=E('div','pn-tools'),detail=E('p','pn-detail',ctx.t('Выбери предмет, чтобы приблизить его.','Select an object to inspect it.'));detail.setAttribute('aria-live','polite');
 let idx=safeIndex(ctx.state.view,views.length),selected=typeof ctx.state.focus==='string'?ctx.state.focus:null,zoom=Number.isFinite(ctx.state.zoom)?Math.max(1,Math.min(3,ctx.state.zoom)):1;
 const flip=button(ctx.t('Осмотреть оборот','Inspect reverse'),()=>{const item=current();if(!item?.back)return;setList(ctx,'flipped',item.id);note(ctx,ctx.t('Осмотрен оборот улики','Reverse side inspected'));paint();},'pn-btn pn-flip');flip.hidden=true;
 const minus=button('−',()=>{zoom=Math.max(1,zoom-.5);if(zoom===1)selected=null;persist();crop()});minus.setAttribute('aria-label',ctx.t('Уменьшить','Zoom out'));
 const plus=button('+',()=>{zoom=Math.min(3,zoom+.5);persist();crop()});plus.setAttribute('aria-label',ctx.t('Приблизить','Zoom in'));
 const reset=button(ctx.t('Вся комната','Whole view'),()=>{selected=null;zoom=1;persist();paint()});
 const percent=E('span','pn-percent','100%');tools.append(minus,percent,plus,reset,flip);
 function current(){return views[idx].items.find(o=>o.id===selected)}
 function persist(){change(ctx,s=>{s.view=idx;s.focus=selected;s.zoom=zoom})}
 function crop(){const item=current();const vw=800/zoom,vh=440/zoom,cx=item?item.x+item.w/2:400,cy=item?item.y+item.h/2:220;svg.setAttribute('viewBox',`${Math.max(0,Math.min(800-vw,cx-vw/2))} ${Math.max(0,Math.min(440-vh,cy-vh/2))} ${vw} ${vh}`);percent.textContent=Math.round(zoom*100)+'%';minus.disabled=zoom===1;plus.disabled=zoom===3;flip.hidden=!item?.back;flip.textContent=seen(ctx,'flipped',item?.id)?ctx.t('Оборот открыт','Reverse revealed'):ctx.t('Осмотреть оборот','Inspect reverse');flip.disabled=seen(ctx,'flipped',item?.id)}
 function select(id){selected=id;const item=current();if(!item)return;zoom=Math.max(1.5,Math.min(3,Math.min(800/(item.w+90),440/(item.h+60))));setList(ctx,'inspected',id);persist();note(ctx,ctx.t('Предмет осмотрен','Object inspected'));paint()}
 function paint(){const view=views[idx];svg.replaceChildren();environment(svg,view.env);for(const o of view.items)draw(svg,o,ctx,select,seen(ctx,'flipped',o.id),o.id===selected);status.textContent=ctx.t('Панорама ','Panorama ')+(idx+1)+' / '+views.length+' · '+v(ctx,view.title);detail.textContent=current()?v(ctx,current().label):ctx.t('Выбери предмет, чтобы приблизить его.','Select an object to inspect it.');for(const [i,b] of [...bar.children].entries())b.setAttribute('aria-pressed',String(i===idx));crop()}
 views.forEach((view,i)=>{const b=button(v(ctx,view.title),()=>{idx=i;selected=null;zoom=1;persist();paint()});bar.append(b)});
 box.append(bar,status,viewport,tools,detail);panel.append(box);paint();return box;
}
function options(ctx,panel,key,items,title){
 const wrap=E('div','pn-choice-block');wrap.append(E('h4','',v(ctx,title)));const list=E('div','pn-choices');
 function paint(){for(const b of list.children)b.setAttribute('aria-pressed',String(ctx.state[key]===b.dataset.choice))}
 for(const [id,label] of items){const b=button(v(ctx,label),()=>{change(ctx,s=>s[key]=id);paint()},'pn-btn pn-option');b.dataset.choice=id;list.append(b)}
 wrap.append(list);panel.append(wrap);paint()
}
function submit(ctx,panel,verify,good,fail){const status=E('p','pn-feedback');status.setAttribute('role','status');const b=button(ctx.t('Проверить решение','Check solution'),()=>validChoice(ctx,verify(),v(ctx,good),v(ctx,fail),status,b),'pn-btn pn-primary');panel.append(b,status);return b}
const views1=[
 {env:'gallery',title:L('Левая витрина','Left display'),items:[obj('pedestal','decoy',64,137,261,223,'L-71',L('Этикетка соседнего экспоната L-71','Adjacent exhibit L-71')),obj('relief','replica',413,112,227,187,'L-71',L('Соседний рельеф L-71 на месте','Adjacent relief L-71 remains'))]},
 {env:'gallery',title:L('Главная витрина','Main display'),items:[obj('pedestal','plaque',276,148,250,218,'L-17',L('Пустой постамент: инвентарная метка L-17','Empty pedestal: inventory plate L-17')),obj('sign','poster',580,62,143,89,L('ВЫСТАВКА','EXHIBIT'),L('Общий плакат выставки','General exhibition poster'))]},
 {env:'desk',title:L('Стол хранителя','Keeper desk'),items:[obj('receipt','receipt',264,194,278,162,L('ВЕДОМОСТЬ','REGISTER'),L('Ведомость, оборот можно осмотреть','Register; reverse side can be inspected'),{back:'L-17 → C-4'}),obj('note','schedule',61,111,170,105,L('20:00','20:00'),L('Расписание закрытия, 20:00','Closing schedule, 20:00'))]}
];
const views2=[
 {env:'loading',title:L('Левая тележка','Left trolley'),items:[obj('box','c7',254,163,285,207,'C-7',L('Синяя коробка C-7, одна полоса и круглая бирка','Blue C-7 crate, one stripe and round tag'),{bands:1,shape:'circle'})]},
 {env:'loading',title:L('Центральная тележка','Central trolley'),items:[obj('box','c4',254,154,285,216,'C-4',L('Синяя коробка C-4, две полосы и треугольная бирка','Blue C-4 crate, two stripes and triangular tag'),{bands:2,shape:'triangle'}),obj('sign','bay',566,78,159,78,'B2',L('Табличка направления B2','Direction plate B2'))]},
 {env:'loading',title:L('Правая тележка','Right trolley'),items:[obj('box','c1',254,154,285,216,'C-1',L('Серая коробка C-1 без полос','Gray C-1 crate, no stripes'),{color:'gray'})]}
];
const views5=[
 {env:'archive',title:L('Полка S-7','Shelf S-7'),items:[obj('shelf','s7',80,72,640,302,'S-7',L('Полка S-7','Shelf S-7')),obj('box','c7',314,183,181,125,'C-7',L('Коробка C-7 на полке S-7','C-7 crate on shelf S-7'),{bands:1,shape:'circle'})]},
 {env:'archive',title:L('Полка S-4','Shelf S-4'),items:[obj('shelf','s4',80,72,640,302,'S-4',L('Полка S-4','Shelf S-4')),obj('box','c4',277,145,185,137,'C-4',L('Коробка C-4 на полке S-4','C-4 crate on shelf S-4'),{bands:2,shape:'triangle'}),obj('relief','relief',497,145,171,128,'L-17',L('Сохранившийся рельеф L-17','Intact relief L-17'))]},
 {env:'desk',title:L('Контрольный стол B2','B2 audit desk'),items:[obj('note','approval',245,173,304,168,L('ПЕРЕНОС','TRANSFER'),L('Лист разрешения на перенос; осмотри оборот','Transfer authorization; inspect the reverse'),{back:L('M-2 / B2 → S-4','M-2 / B2 → S-4')}),obj('sign','b2',579,65,123,72,'B2',L('Архив B2','Archive B2'))]}
];
function render1(ctx){const p=setup(ctx,L('Панорама галереи','Gallery panorama'),L('Смести обзор влево и вправо. Приблизь пустой постамент и осмотри оборот ведомости. Какой контейнер относится к исчезнувшему рельефу?','Move the view left and right. Inspect the empty pedestal and turn over the register. Which crate belongs to the missing relief?'));panorama(ctx,p,views1);options(ctx,p,'answer',[['L-71/C-7',L('L-71 → C-7','L-71 → C-7')],['L-17/C-4',L('L-17 → C-4','L-17 → C-4')],['L-17/C-1',L('L-17 → C-1','L-17 → C-1')]],L('Связь инвентарной метки и контейнера','Inventory plate and crate'));submit(ctx,p,()=>seen(ctx,'inspected','plaque')&&seen(ctx,'flipped','receipt')&&ctx.state.answer==='L-17/C-4',L('Связь установлена: L-17 передали в C-4.','Connection established: L-17 was transferred into C-4.'),L('Сопоставь метку пустого постамента с оборотом ведомости.','Compare the empty pedestal plate with the reverse of the register.'))}
function render2(ctx){const p=setup(ctx,L('Панорама погрузочной','Loading bay panorama'),L('В камерах мелкий номер может не читаться. Осмотри коробку C-4 и запомни её отличимые признаки, не перепутай с соседними.','The small number may be unreadable on surveillance cameras. Inspect C-4 and learn its visible features without confusing the other crates.'));panorama(ctx,p,views2);options(ctx,p,'answer',[['two-triangle',L('Две полосы + треугольник','Two stripes + triangle')],['one-circle',L('Одна полоса + круг','One stripe + circle')],['gray',L('Серая коробка без полос','Gray crate without stripes')]],L('Визуальная подпись C-4','C-4 visual signature'));submit(ctx,p,()=>seen(ctx,'inspected','c4')&&ctx.state.answer==='two-triangle',L('Видеопоиск: две полосы и треугольная бирка.','Video search: two stripes and triangular tag.'),L('Приблизь C-4 именно на центральной тележке и сравни её с C-7.','Zoom into C-4 on the central trolley and compare it with C-7.'))}
function time(n){n=(n+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const syncA=[{time:1208,on:false},{time:1210,on:true},{time:1212,on:false}],syncB=[{time:1211,on:false},{time:1213,on:true},{time:1215,on:false}];
const camA=[{time:1211,place:'A / BAY',kind:'c7',bands:1,shape:'circle'},{time:1212,place:'A / BAY',kind:'c4',bands:2,shape:'triangle'},{time:1214,place:'A / BAY',kind:'c1',color:'gray'}],camB=[{time:1215,place:'B / LIFT',kind:'c7',bands:1,shape:'circle'},{time:1216,place:'B / LIFT B2',kind:'c4',bands:2,shape:'triangle'},{time:1217,place:'B / LIFT',kind:'c1',color:'gray'}];
function cameraBoard(ctx,panel,a,b,sync){
 const grid=E('div','pn-camera-grid'),status=E('p','pn-status');status.setAttribute('aria-live','polite');
 const panes={},sets={a,b};let shift=sync?(Number.isInteger(ctx.state.offset)?Math.max(-6,Math.min(6,ctx.state.offset)):0):-3;
 const offset=E('div','pn-offset'),label=E('strong','',ctx.t('Поправка камеры B','Camera B correction')),value=E('span','pn-percent');
 function delta(d){shift=Math.max(-6,Math.min(6,shift+d));change(ctx,s=>s.offset=shift);paint()}
 if(sync){const minus=button('−1',()=>delta(-1)),plus=button('+1',()=>delta(1));minus.setAttribute('aria-label',ctx.t('Уменьшить поправку на минуту','Decrease correction by a minute'));plus.setAttribute('aria-label',ctx.t('Увеличить поправку на минуту','Increase correction by a minute'));offset.append(label,minus,value,plus);panel.append(offset)}
 for(const k of ['a','b']){
  const pane=E('section','pn-camera-pane'),title=E('h4','',ctx.t('Камера ','Camera ')+k.toUpperCase()),clock=E('div','pn-camera-time'),view=E('div','pn-viewport'),svg=S(null,'svg',{viewBox:'0 0 800 440','aria-label':ctx.t('Кадр камеры ','Camera frame ')+k.toUpperCase(),role:'img'}),nav=E('div','pn-view-nav');view.append(svg);
  sets[k].forEach((f,i)=>{const b=button(time(f.time),()=>{change(ctx,s=>s[k]=i);paint()},'pn-btn');b.dataset.cameraFrame=k+'-'+i;nav.append(b)});
  pane.append(title,clock,view,nav);grid.append(pane);panes[k]={clock,svg,nav}
 }
 function paint(){
  const ai=safeIndex(ctx.state.a,a.length),bi=safeIndex(ctx.state.b,b.length);value.textContent=(shift>0?'+':'')+shift+' '+ctx.t('мин','min');
  for(const [k,i] of [['a',ai],['b',bi]]){
   const f=sets[k][i],pane=panes[k];pane.svg.replaceChildren();environment(pane.svg,'corridor');
   if(sync){
    draw(pane.svg,obj('lamp','lamp',298,93,207,181,'',L('Контрольная лампа','Control light'),{on:f.on}),ctx);
    draw(pane.svg,obj('sign','gate',92,247,155,63,k.toUpperCase(),L('Камера','Camera')),ctx);
   }else{
    draw(pane.svg,obj('sign','sign',64,62,220,75,f.place,L('Табличка камеры','Camera sign')),ctx);
    draw(pane.svg,obj('box','box',k==='a'?280:386,174,238,172,'',L('Контейнер','Crate'),{bands:f.bands,shape:f.shape,color:f.color}),ctx);
   }
   pane.clock.textContent=k==='a'?time(f.time):time(f.time)+' → '+time(f.time+shift)+' '+ctx.t('по A','on A');
   for(const [ix,b] of [...pane.nav.children].entries())b.setAttribute('aria-pressed',String(ix===i));
  }
  status.textContent=ctx.t('Сравнение: A ','Comparison: A ')+time(a[ai].time)+' · B '+time(b[bi].time+shift)+' '+ctx.t('по шкале A','on A scale');
 }
 panel.append(grid,status);paint();return()=>({a:safeIndex(ctx.state.a,a.length),b:safeIndex(ctx.state.b,b.length),shift})
}
function render3(ctx){const p=setup(ctx,L('Синхронизация камер','Camera synchronization'),L('Обе камеры видят контрольную лампу, которая вспыхивает одновременно. На каждой ленте найди именно этот кадр и выставь поправку B, чтобы эталонное время совпало.','Both cameras see a control lamp that lights simultaneously. Find that frame on each feed and adjust B so the reference time matches.'));const get=cameraBoard(ctx,p,syncA,syncB,true);submit(ctx,p,()=>{const x=get();return syncA[x.a].on&&syncB[x.b].on&&x.shift===-3&&syncA[x.a].time===syncB[x.b].time+x.shift},L('Камера B опережает A на три минуты. Поправка B = −3 мин.','Camera B is three minutes ahead of A. B correction = −3 min.'),L('Выбери горящую лампу в обоих кадрах и уравняй показания.','Choose the lit lamp in both frames and align their times.'))}
function render4(ctx){const p=setup(ctx,L('Один объект, две камеры','One object, two cameras'),L('Камеру B уже привели к часам A. Найди на каждой ленте контейнер с визуальной подписью C-4. Сравни время выхода из погрузочной и появления у лифта.','Camera B is now synchronized to A. Find the C-4 visual signature in each feed. Compare departure from the loading bay with arrival at the lift.'));const get=cameraBoard(ctx,p,camA,camB,false);options(ctx,p,'gap',[['0',L('Одновременно','At the same time')],['1',L('Через 1 минуту','1 minute later')],['4',L('Через 4 минуты','4 minutes later')]],L('Интервал между двумя наблюдениями','Interval between observations'));submit(ctx,p,()=>{const x=get();return camA[x.a].kind==='c4'&&camB[x.b].kind==='c4'&&ctx.state.gap==='1'},L('C-4: A 20:12 → B 20:13 по A. След ведёт к лифту B2.','C-4: A 20:12 → B 20:13 on A time. Trail leads to lift B2.'),L('Сравни две полосы и треугольник, затем используй время B после поправки.','Compare two stripes and the triangle, then use corrected B time.'))}
function render5(ctx){const p=setup(ctx,L('Архив B2','Archive B2'),L('Лифт B2 ведёт к закрытым полкам. Осмотри панораму, найди нужную коробку и проверь оборот разрешения на перенос.','Lift B2 leads to the closed shelves. Inspect the panorama, find the correct crate, and check the reverse of the transfer authorization.'));panorama(ctx,p,views5);options(ctx,p,'shelf',[['S-7',L('Полка S-7','Shelf S-7')],['S-4',L('Полка S-4','Shelf S-4')],['other',L('Нет в архиве','Not in archive')]],L('Место рельефа','Relief location'));options(ctx,p,'permit',[['M-4',L('M-4','M-4')],['M-2',L('M-2','M-2')],['none',L('Разрешения нет','No authorization')]],L('Отметка разрешения','Authorization mark'));submit(ctx,p,()=>seen(ctx,'inspected','relief')&&seen(ctx,'flipped','approval')&&ctx.state.shelf==='S-4'&&ctx.state.permit==='M-2',L('L-17 найден на S-4; оборот разрешения M-2 подтверждает перенос.','L-17 found on S-4; authorization M-2 on the reverse confirms the transfer.'),L('Приблизь рельеф на полке и осмотри оборот листа на контрольном столе.','Inspect the relief on the shelf and the reverse of the audit desk sheet.'))}
function render6(ctx){const p=setup(ctx,L('Вердикт','Verdict'),L('Собери доказательства: инвентарная ведомость, визуальная подпись контейнера, синхронизированная линия камер и разрешение в архиве. Выбери объяснение, которому не противоречит ни одна улика.','Combine the evidence: inventory register, crate signature, synchronized camera timeline and archive authorization. Choose the explanation consistent with every clue.'));const board=E('div','pn-final-board');const cards=[
 [L('Ведомость','Register'),obj('receipt','r',60,55,230,150,'L-17 → C-4',L('Связь L-17 и C-4','L-17 and C-4 link'))],
 [L('Видеоподпись','Video signature'),obj('box','b',60,55,230,150,'C-4',L('Две полосы, треугольник','Two stripes, triangle'),{bands:2,shape:'triangle'})],
 [L('Перенос','Transfer'),obj('note','n',60,55,230,150,'M-2 → S-4',L('Разрешение M-2','Authorization M-2'))],
 [L('Рельеф','Relief'),obj('relief','f',60,55,230,150,'L-17',L('Рельеф L-17 в архиве','L-17 in archive'))]
 ];for(const [title,item] of cards){const card=E('section','pn-final-card');card.append(E('h4','',v(ctx,title)));const svg=S(null,'svg',{viewBox:'0 0 350 260',role:'img','aria-label':v(ctx,item.label)});rect(svg,0,0,350,260,'#263c2d','#759475',2,12);draw(svg,item,ctx);card.append(svg);board.append(card)}p.append(board);
 options(ctx,p,'answer',[['theft',L('Рельеф украли через неизвестный маршрут','Relief was stolen by an unknown route')],['wrong',L('Коробку перепутали с C-7','Crate confused with C-7')],['authorized',L('Рельеф перенесли по разрешению M-2 в B2/S-4','Relief transferred under authorization M-2 to B2/S-4')],['clock',L('Номер контейнера неверен из-за часов','Container ID is wrong because of the clocks')]],L('Итог расследования','Investigation conclusion'));submit(ctx,p,()=>ctx.state.answer==='authorized',L('Разрешённый перенос доказан: объект цел, путь подтверждён независимыми уликами.','Authorized transfer proven: object intact, route supported by independent clues.'),L('Вывод должен учитывать номер контейнера, поправку часов и найденное разрешение.','The conclusion must account for container ID, clock correction and authorization.'))}
const module={id:'panorama-night-relief',title:L('Ночной рельеф','The Midnight Relief'),summary:L('Рельеф исчез из витрины перед закрытием музея. Осматривай комнаты, синхронизируй камеры и проследи один контейнер до закрытого архива.','A relief vanishes from a display before closing. Inspect rooms, synchronize cameras and follow one crate into the closed archive.'),intro:L('Музей тишины готовит утреннюю выставку. В полутёмной галерее обнаружен пустой постамент, а архивный журнал закрыт до конца ночной проверки. Дежурный утверждает, что всё было на месте в начале смены. Тебе передают разрешение осмотреть комнаты, архивные кадры двух камер и контрольные листы. Не доверяй совпадению цвета коробок или цифр часов: каждая деталь должна подтвердить путь одного предмета.','The Museum of Silence is preparing its morning exhibition. An empty pedestal is found in the dim gallery, and the archive ledger is closed until the night audit ends. The attendant insists everything was in place at the start of the shift. You receive access to the rooms, recordings from two cameras and audit sheets. Do not trust matching crate colors or clock digits: each detail must confirm the path of a single object.'), level:'hard',minutes:35,mechanics:[L('Панорамный осмотр','Panoramic inspection'),L('Скрытые детали','Hidden details'),L('Синхронизация камер','Camera synchronization'),L('Отслеживание объекта','Object tracking'),L('Реконструкция маршрута','Route reconstruction')],
 stages:[
 {id:'gallery',title:L('Пустая витрина','Empty display'),story:L('В основном зале пустует постамент. Соседние экспонаты остались на месте. Хранитель положил ведомость на стол, но её лицевая сторона ничего не объясняет.','The main gallery pedestal is empty. Nearby exhibits remain. The keeper left a register on the desk, but its front explains nothing.'),hint:L('На постаменте есть инвентарная метка. У ведомости бывает оборот.','The pedestal has an inventory plate. The register has a reverse side.'),render:render1},
 {id:'signature',title:L('Подпись контейнера','Crate signature'),story:L('В погрузочной стоят три похожих контейнера. На записи камер номера могут быть размыты: запомни другие признаки нужного ящика.','Three similar crates stand in the loading bay. Camera footage may not resolve the numbers: learn other features of the right crate.'),hint:L('Смотри на количество полос и форму бирки у C-4.','Look at C-4 stripe count and tag shape.'),render:render2},
 {id:'synchronize',title:L('Часы разошлись','Clocks disagree'),story:L('Два видеопотока показывают одну контрольную лампу, которую включили один раз. Встроенные часы камер показывают разные отметки. Приведи их к общей шкале.','Two camera feeds show one control lamp switched on once. Their built-in clocks disagree. Bring them onto one reference scale.'),hint:L('Горящие лампы обозначают одно и то же событие. Поправку добавляй к показанию B.','The lit lamps mark the same event. Add the correction to the B reading.'),render:render3},
 {id:'tracking',title:L('След на двух камерах','Trail across two cameras'),story:L('Камера A смотрит на погрузочную, камера B на лифт. После синхронизации можно понять, какой контейнер и когда перешёл из первого помещения во второе.','Camera A overlooks the loading bay and B the lift. After synchronization you can identify which crate moved between the rooms and when.'),hint:L('Треугольная бирка и две полосы не меняются при смене ракурса.','The triangular tag and two stripes do not change with camera angle.'),render:render4},
 {id:'archive',title:L('Закрытые полки','Closed shelves'),story:L('Маршрут приводит к архиву B2. Три зоны доступны для осмотра: две полки и контрольный стол. Нужно установить, где предмет и кто разрешил перенос.','The route leads to archive B2. Three inspection zones are available: two shelves and an audit desk. Establish where the relief is and who authorized the transfer.'),hint:L('Проверь инвентарную метку самого рельефа и оборот контрольного листа.','Check the relief plate itself and the reverse of the audit sheet.'),render:render5},
 {id:'verdict',title:L('Последняя проверка','Final check'),story:L('Перед рассветом осталось оформить вывод. Улики из разных источников должны согласоваться: один предмет, одна коробка, одна цепочка событий.','Before dawn, write the conclusion. Evidence from different sources must agree: one object, one crate, one chain of events.'),hint:L('Не объединяй C-7 и C-4. Разрешение на перенос найдено отдельно от записей камер.','Do not combine C-7 and C-4. The transfer authorization was found separately from the camera records.'),render:render6}
 ], ending:L('Ты восстановил маршрут L-17: ведомость связала его с C-4, визуальная подпись совпала в двух синхронизированных видеопотоках, а в архиве B2 на полке S-4 найден сам рельеф и разрешение M-2. Хранитель обновит отметку экспозиции перед открытием. Ночная проверка завершилась: ни совпадающие цвета, ни несовпадающие часы не смогли сбить расследование.','You reconstructed L-17’s route: the register tied it to C-4, its visual signature matched both synchronized feeds, and the relief and authorization M-2 were found on S-4 in archive B2. The keeper will update the exhibition status before opening. The night audit is complete: neither matching colors nor disagreeing clocks derailed the investigation.')};
(window.GTNewCaseModules??=[]).push(module);
})();
