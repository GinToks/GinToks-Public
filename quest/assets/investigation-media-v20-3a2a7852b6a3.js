(function(){
'use strict';
const presets=[
 ['hotel','Коридор отеля','Hotel corridor'],['archive','Архив','Archive'],['cafe','Кафе','Café'],['platform','Железнодорожная платформа','Train platform'],['street','Ночная улица','Night street'],['office','Офис','Office'],['winter','Зимняя площадь','Winter square'],['warehouse','Склад','Warehouse'],['home','Дом','Home'],['gallery','Галерея','Gallery']
].map(([id,ru,en])=>Object.freeze({id,ru,en}));
const objectKinds=[
 ['person','Силуэт человека','Person'],['case','Чемодан','Briefcase'],['box','Коробка','Box'],['letter','Конверт','Envelope'],['key','Ключ','Key'],['phone','Телефон','Phone'],['bag','Сумка','Bag'],['umbrella','Зонт','Umbrella'],['cup','Чашка','Cup'],['flower','Цветы','Flowers'],['clock','Часы','Clock'],['book','Книга','Book'],['footprint','След','Footprint'],['seal','Печать','Seal']
].map(([id,ru,en])=>Object.freeze({id,ru,en}));
const angles=['front','left','right','high'],lights=['normal','dark','warm'];
const MAX_INPUT=8*1024*1024,MAX_DATA=240000,MAX_PIXELS=24e6;
const isSafeImage=s=>typeof s==='string'&&s.length<=MAX_DATA&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(s)&&(()=>{try{const [h,b]=s.split(',');if(b.length%4)return false;const raw=atob(b.slice(0,32));return h.includes('jpeg')?raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216&&raw.charCodeAt(2)===255:h.includes('png')?raw.startsWith('\x89PNG\r\n\x1a\n'):raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'}catch{return false}})();
const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const val=(v,def,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):def;
const color=v=>typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v)?v:'#e8a65f';
function normalizeFrame(f){
 f=f&&typeof f==='object'?f:{};
 return {preset:presets.some(p=>p.id===f.preset)?f.preset:'hotel',time:text(f.time,40),caption:text(f.caption,500),angle:angles.includes(f.angle)?f.angle:'front',light:lights.includes(f.light)?f.light:'normal',objects:Array.isArray(f.objects)?f.objects.slice(0,24).filter(o=>o&&objectKinds.some(k=>k.id===o.kind)).map(o=>({kind:o.kind,x:val(o.x,50,5,95),y:val(o.y,60,8,92),color:color(o.color)})):[],...(isSafeImage(f.image)?{image:f.image}:{})}
}
async function readImage(file){
 if(!(file instanceof Blob)||file.size<16||file.size>MAX_INPUT||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Unsupported or oversized raster image');
 const a=new Uint8Array(await file.slice(0,16).arrayBuffer()),header=Array.from(a);
 const accepted=file.type==='image/jpeg'?a[0]===255&&a[1]===216&&a[2]===255:file.type==='image/png'?[137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v):String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP';
 if(!accepted)throw Error('Image content does not match type');
 let bitmap;
 try{bitmap=await createImageBitmap(file);if(bitmap.width<1||bitmap.height<1||bitmap.width*bitmap.height>MAX_PIXELS)throw Error('Invalid image dimensions');
 let scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height));const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas unavailable');for(let tries=0;tries<6;tries++){c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));ctx.fillStyle='#eee';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',.84-tries*.08);if(isSafeImage(data))return data;scale*=.75}throw Error('Image too large after compression')
 }catch(e){throw Error('Image could not be decoded or safely compressed')}finally{bitmap?.close()}
}
const SVG='http://www.w3.org/2000/svg';
function el(tag,cl,txt){const n=document.createElement(tag);if(cl)n.className=cl;if(txt!==undefined)n.textContent=txt;return n}
function shape(parent,tag,attrs){const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n}
const rect=(p,x,y,w,h,fill,stroke='none',extra={})=>shape(p,'rect',{x,y,width:w,height:h,fill,stroke,...extra});
const line=(p,x1,y1,x2,y2,stroke,w=1)=>shape(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':w});
const poly=(p,points,fill,stroke='none')=>shape(p,'polygon',{points,fill,stroke});
const circ=(p,cx,cy,r,fill,stroke='none')=>shape(p,'circle',{cx,cy,r,fill,stroke});
const path=(p,d,fill,stroke='none',w=1)=>shape(p,'path',{d,fill,stroke,'stroke-width':w});
const svgText=(p,x,y,t,fill='#dce6e5',size=13)=>{const a=shape(p,'text',{x,y,fill,'font-size':size,'font-family':'monospace','text-anchor':'middle'});a.textContent=t;return a}
const palette={hotel:['#242a37','#aa9a89','#64574b','#d9be98'],archive:['#1b2b30','#8c9a8b','#4d605a','#afa255'],cafe:['#2c3435','#b18461','#6e5041','#ffc572'],platform:['#20323e','#718898','#445d69','#cfb887'],street:['#101d2a','#485a6f','#242e42','#e6bb65'],office:['#31404b','#848f91','#52646b','#bbd1bb'],winter:['#253a50','#8296af','#b0c1d0','#f0c77b'],warehouse:['#2e3735','#7c8470','#5b645b','#c5a35c'],home:['#33302d','#c5a98e','#786347','#f5c486'],gallery:['#252938','#aaa9bb','#6e7187','#e8d4af']};
function scene(s,preset,lang){
 const [sky,wall,floor,accent]=palette[preset];rect(s,0,0,800,450,sky);
 let outdoors=['platform','street','winter'].includes(preset);
 if(!outdoors){
 poly(s,'0,0 800,0 610,138 190,138',sky);poly(s,'0,0 190,138 190,280 0,450',wall);
 poly(s,'800,0 610,138 610,280 800,450',wall);rect(s,190,138,420,142,wall);
 poly(s,'0,450 190,280 610,280 800,450',floor);
 for(let i=0;i<5;i++){line(s,i*200,450,190+i*105,280,'#ffffff25',2);line(s,0,310+i*30,800,310+i*30,'#ffffff1c')}
 for(let i=0;i<4;i++){const x=255+i*82;rect(s,x,50+i*15,60-i*8,6,accent)}
 }else{
 rect(s,0,0,800,270,sky);poly(s,'0,270 800,270 800,450 0,450',floor);for(let i=0;i<7;i++)line(s,i*133,450,350+i*16,270,'#ffffff20');
 }
 if(preset==='hotel'){
 for(const [x,y,w,h] of [[15,86,124,306],[166,155,60,162],[661,86,124,306],[574,155,60,162]]){rect(s,x,y,w,h,'#332c29','#c0a789',{'stroke-width':4});rect(s,x+8,y+9,w-16,h-18,'#564943');circ(s,x+w-15,y+h*.52,4,accent);rect(s,x+8,y+12,w-16,20,'#a8987e');svgText(s,x+w/2,y+26,x<400?'204':'207','#352c27')}
 rect(s,365,160,70,120,'#383d43','#dbc5a2');rect(s,375,170,50,98,'#566069');line(s,400,170,400,268,'#282b31');rect(s,385,141,30,11,accent);
 }else if(['archive','warehouse'].includes(preset)){
 for(const x of [18,282,545]){rect(s,x,94,238,214,'#202820','#b5a68a',{'stroke-width':4});for(let y of [112,174,236]){rect(s,x+5,y+41,228,8,'#b49a74');for(let j=0;j<5;j++){let w=preset==='archive'?30:40;rect(s,x+10+j*45,y,w,40,['#897452','#746d56','#a38d70'][j%3],'#312e2b');rect(s,x+15+j*45,y+11,w-10,10,'#ddd2b0')}}}
 }else if(preset==='cafe'){
 rect(s,40,130,720,54,'#2d2521');rect(s,40,184,720,24,'#c38d51');for(let i=0;i<5;i++){rect(s,100+i*135,145,35,18,accent);circ(s,115+i*135,153,15,'#40352d')}
 for(let x of [150,400,650]){shape(s,'ellipse',{cx:x,cy:295,rx:70,ry:27,fill:'#c8a47a',stroke:'#67462f'});line(s,x,319,x,396,'#382b22',9);circ(s,x-58,360,22,'#42362e');circ(s,x+58,360,22,'#42362e')}
 rect(s,310,75,180,60,'#253632','#b78755');svgText(s,400,100,lang==='ru'?'КАФЕ':'CAFÉ',accent,18);svgText(s,400,122,lang==='ru'?'ОТКРЫТО':'OPEN');
 }else if(preset==='platform'){
 rect(s,0,125,800,145,'#324d59');rect(s,18,151,748,120,'#526b77','#a6b0af');for(let i=0;i<6;i++)rect(s,50+i*120,165,80,46,'#22323e','#a6b0af',{rx:5});rect(s,0,254,800,8,accent);rect(s,0,282,800,12,'#bcb6a2');for(let y of [320,375])line(s,0,y,800,y+12,'#2e353c',9);
 for(let x of [20,270,520,770]){line(s,x,45,x,276,'#8c9797',10);circ(s,x,46,16,accent)}rect(s,300,58,200,40,'#18262d');svgText(s,400,84,lang==='ru'?'ПЛАТФОРМА 2':'PLATFORM 2',accent,19);
 }else if(preset==='street'||preset==='winter'){
 for(let i=0;i<7;i++){const x=i*122,y=45+(i%3)*36;rect(s,x,y,105,260-y,wall);for(let j=0;j<3;j++)for(let row=0;row<3;row++)rect(s,x+12+j*29,y+18+row*42,17,25,(j+row+i)%3?'#1f2c3b':accent)}
 for(let x of [60,390,730]){line(s,x,142,x,302,'#232a32',8);circ(s,x,138,13,accent);circ(s,x,138,25,'#ffc98020')}
 if(preset==='winter'){for(let i=0;i<44;i++)circ(s,((i*177)%791),((i*61)%438),2+(i%3),'#d7e8efb9');poly(s,'400,107 340,240 460,240','#2b5851');poly(s,'400,140 312,286 488,286','#28574e');for(let i=0;i<10;i++)circ(s,355+i*10,240+(i%3)*10,5,accent)}
 else{line(s,0,357,800,357,'#d7c693',5);for(let i=0;i<8;i++)rect(s,i*116,350,68,7,'#c4b585');}
 }else if(preset==='office'){
 for(let x of [44,320,595]){rect(s,x,170,160,86,'#344e5a','#a4b7b9');rect(s,x+25,184,110,62,'#152c36');rect(s,x+15,260,130,8,'#364c53');rect(s,x-25,268,210,26,'#9b8a73');line(s,x-15,294,x-15,385,'#343c42',8);line(s,x+175,294,x+175,385,'#343c42',8)}
 }else if(preset==='home'){
 rect(s,253,140,294,140,'#d9b795','#453d36',{rx:25});rect(s,221,225,360,92,'#a98c65','#543f2f',{rx:22});rect(s,240,240,320,44,'#c8af85','none',{rx:8});rect(s,284,82,232,54,'#42504a','#d2b292');for(let i=0;i<3;i++)rect(s,300+i*70,90,54,30,'#a59c7c');shape(s,'ellipse',{cx:400,cy:365,rx:125,ry:39,fill:'#75614b',stroke:accent});
 }else if(preset==='gallery'){
 for(let i=0;i<5;i++){const x=32+i*152;rect(s,x,145,122,104,'#5d4940','#e3cda9',{'stroke-width':6});rect(s,x+12,157,98,79,'#303e4d');poly(s,x+12+',220 '+(x+58)+',167 '+(x+108)+',220','#698779');circ(s,x+91,175,12,accent);rect(s,x+40,259,44,7,'#b5afa0')}
 }
}
function drawObject(s,o){
 let x=o.x*8,y=o.y*4.5;const g=shape(s,'g',{transform:'translate('+x+' '+y+')'}),c=o.color,d='#101a21';shape(g,'ellipse',{cx:0,cy:9,rx:24,ry:5,fill:'#07101555'});
 switch(o.kind){
 case 'person':circ(g,0,-66,12,d);path(g,'M -16 -53 L 15 -53 L 19 -14 L 9 -14 L 8 8 L -1 8 L -3 -12 L -10 8 L -19 8 L -15 -19 Z',c,d,2);line(g,-14,-44,-27,-17,d,6);line(g,14,-44,27,-17,d,6);break;
 case 'case':rect(g,-23,-25,46,31,c,d,{rx:4,'stroke-width':2});path(g,'M -9 -25 V -33 H 9 V -25','none',d,4);line(g,0,-25,0,6,d,2);rect(g,-4,-15,8,8,'#dec27d',d);break;
 case 'box':poly(g,'-27,-22 1,-36 27,-22 27,7 -27,7',c,d);line(g,1,-36,1,7,d,2);line(g,-27,-22,27,-22,d,2);break;
 case 'letter':rect(g,-25,-22,50,29,c,d,{rx:2});path(g,'M -24 -20 L 0 -3 24 -20','none',d,2);break;
 case 'key':circ(g,-12,-12,8,'none',c);line(g,-4,-12,24,-12,c,6);line(g,12,-12,12,-4,c,4);line(g,21,-12,21,-4,c,4);break;
 case 'phone':rect(g,-13,-35,26,40,c,d,{rx:4,'stroke-width':2});rect(g,-9,-30,18,26,'#213c49');circ(g,0,1,2,d);break;
 case 'bag':path(g,'M -23 -25 H 23 L 29 6 H -29 Z',c,d,2);path(g,'M -11 -25 Q -11 -45 11 -45 L 11 -25','none',d,4);break;
 case 'umbrella':path(g,'M -32 -28 Q 0 -70 32 -28 L -32 -28',c,d,2);path(g,'M 0 -28 V 2 Q 8 15 14 2','none',d,4);break;
 case 'cup':rect(g,-15,-24,30,28,c,d,{rx:4});path(g,'M 15 -21 Q 34 -20 17 -5','none',d,4);break;
 case 'flower':for(const dx of [-13,0,13]){line(g,0,5,dx,-33,'#385d4e',3);circ(g,dx,-33,10,c,d)}break;
 case 'clock':circ(g,0,-20,23,c,d);circ(g,0,-20,18,'#f3edc8');line(g,0,-20,0,-34,d,2);line(g,0,-20,12,-20,d,2);break;
 case 'book':rect(g,-22,-25,44,30,c,d);line(g,-15,-25,-15,5,d,3);rect(g,-9,-18,24,7,'#ece3cc');break;
 case 'footprint':for(let i=0;i<2;i++){shape(g,'ellipse',{cx:-9+i*18,cy:-12-i*14,rx:7,ry:15,fill:c,transform:'rotate('+(i?20:-20)+' '+(-9+i*18)+' '+(-12-i*14)+')'})}break;
 case 'seal':circ(g,0,-15,16,c,d);circ(g,0,-15,11,'none',d);svgText(g,0,-11,'•',d,16);break;
 }
}
function renderFrame(container,frame,opts={}){
 if(!container||typeof container.replaceChildren!=='function')return null;const f=normalizeFrame(frame),lang=opts.language==='en'?'en':'ru',label=presets.find(p=>p.id===f.preset)[lang],wrap=el('figure','gtim-frame');
 const canvas=el('div','gtim-scene gtim-angle-'+f.angle+' gtim-light-'+f.light);let svg=shape(canvas,'svg',{viewBox:'0 0 800 450',role:'img','aria-label':label,preserveAspectRatio:'xMidYMid slice'});
 if(f.image){const img=el('img','gtim-photo');img.src=f.image;img.alt=label;canvas.prepend(img);svg.classList.add('gtim-layer');img.addEventListener('error',()=>{img.remove();svg.classList.remove('gtim-layer');scene(svg,f.preset,lang);f.objects.forEach(o=>drawObject(svg,o));},{once:true})}else scene(svg,f.preset,lang);
 f.objects.forEach(o=>drawObject(svg,o));
 const stamp=el('div','gtim-stamp');stamp.append(el('span','gtim-rec',lang==='ru'?'● КАМЕРА':'● CAMERA'));if(f.time)stamp.append(el('time','',f.time));canvas.append(stamp,el('div','gtim-vignette'));
 const foot=el('figcaption','gtim-caption');foot.append(el('strong','',label),el('span','',f.caption|| (lang==='ru'?'Сценическая реконструкция':'Scene reconstruction')));wrap.append(canvas,foot);container.replaceChildren(wrap);return wrap
}
function renderCamera(container,frames,opts={}){
 const lang=opts.language==='en'?'en':'ru',data=(Array.isArray(frames)?frames.slice(0,24):[]).map(normalizeFrame);
 if(!data.length){container.replaceChildren(el('p','gtim-empty',lang==='ru'?'Нет кадров':'No frames'));return null}
 const camera=el('section','gtim-camera'),screen=el('div','gtim-screen'),control=el('div','gtim-controls'),range=el('input','gtim-range');range.type='range';range.min='0';range.max=String(data.length-1);range.step='1';range.value='0';range.disabled=data.length===1;range.setAttribute('aria-label',lang==='ru'?'Выбор кадра':'Select frame');
 const previous=el('button','gtim-step','‹'),next=el('button','gtim-step','›'),status=el('output','gtim-status');previous.type=next.type='button';previous.setAttribute('aria-label',lang==='ru'?'Предыдущий кадр':'Previous frame');next.setAttribute('aria-label',lang==='ru'?'Следующий кадр':'Next frame');
 status.setAttribute('aria-live','polite');let index=0;
 function set(i,emit=true){index=Math.max(0,Math.min(data.length-1,Number(i)||0));renderFrame(screen,data[index],opts);range.value=String(index);previous.disabled=index===0;next.disabled=index===data.length-1;status.textContent=(index+1)+' / '+data.length+(data[index].time?' · '+data[index].time:'');if(emit&&typeof opts.onSelect==='function')opts.onSelect(data[index],index)}
 range.addEventListener('input',()=>set(range.value));previous.addEventListener('click',()=>set(index-1));next.addEventListener('click',()=>set(index+1));control.append(previous,range,next,status);camera.append(screen,control);container.replaceChildren(camera);set(Math.floor(val(opts.index,0,0,data.length-1)),false);return {setIndex:set,getIndex:()=>index}
}
function renderGallery(container,frames,opts={}){const gallery=el('div','gtim-gallery');(Array.isArray(frames)?frames.slice(0,24):[]).forEach(f=>{const cell=el('div','gtim-gallery-cell');renderFrame(cell,f,opts);gallery.append(cell)});container.replaceChildren(gallery);return gallery}
window.GinToksInvestigationMedia=Object.freeze({presets:Object.freeze(presets),objectKinds:Object.freeze(objectKinds),normalizeFrame,renderFrame,renderCamera,renderGallery,readImage,isSafeImage,angles:Object.freeze(angles),lights:Object.freeze(lights),limits:Object.freeze({maxInputBytes:MAX_INPUT,maxDataChars:MAX_DATA,maxFrames:24,maxObjects:24})});
})();
