/* GinToks bounded GIF compositor. LZW algorithm adapted from gifuct-js 2.1.2
 * (MIT, Copyright 2015 Matt Way); see worlds-gif-LICENSE.txt.
 * No external requests or WebCodecs dependency. Only bounded, validated GIF data.
 */
(()=>{
'use strict';
const LIMIT=Object.freeze({bytes:180000,side:1024,frames:80,sourcePixels:12000000,outputSide:320,outputPixels:1200000,active:5});
let active=0;
const fail=()=>{throw Error('Invalid or over-budget GIF')};
function parseData(src){
 if(typeof src!=='string'||src.length>240040||!/^data:image\/gif;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))fail();
 const raw=atob(src.slice(22));if(raw.length>LIMIT.bytes||raw.length<14)fail();
 const b=Uint8Array.from(raw,c=>c.charCodeAt(0));let i=0;
 const byte=()=>{if(i>=b.length)fail();return b[i++]};
 const word=()=>byte()|byte()<<8;
 const take=n=>{if(!Number.isInteger(n)||n<0||i+n>b.length)fail();const a=b.subarray(i,i+n);i+=n;return a};
 const ascii=a=>String.fromCharCode(...a);
 const signature=ascii(take(6));if(signature!=='GIF87a'&&signature!=='GIF89a')fail();
 const width=word(),height=word();
 if(!width||!height||width>LIMIT.side||height>LIMIT.side)fail();
 const packed=byte(),bgIndex=byte();byte();
 const table=n=>take(n*3);
 const global=packed&128?table(2<<(packed&7)):null;
 const background=global&&bgIndex*3+2<global.length?'rgb('+global[bgIndex*3]+','+global[bgIndex*3+1]+','+global[bgIndex*3+2]+')':null;
 const frames=[];let pixels=0,control=null,repeats=0,ended=false;
 function blocks(){const parts=[];let size=0,n;while((n=byte())){parts.push(take(n));size+=n}const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length}return bytes;}
 while(i<b.length){
  const tag=byte();
  if(tag===0x3b){ended=true;break;}
  if(tag===0x21){
   const label=byte();
   if(label===0xf9){
    if(byte()!==4)fail();const flags=byte(),delay=word()*10,index=byte();if(byte()!==0)fail();
    const disposal=(flags>>2)&7;if(disposal>3)fail();
    control={disposal,delay,index:flags&1?index:-1};
   }else if(label===0xff){
    const n=byte();if(n!==11)fail();const name=ascii(take(n)),data=blocks();
    if((name==='NETSCAPE2.0'||name==='ANIMEXTS1.0')&&data.length>=3&&data[0]===1){const loops=data[1]|data[2]<<8;repeats=loops===0?Infinity:loops;}
   }else if(label===0xfe){blocks();}
   else fail(); // Unsupported graphic extensions are not partially interpreted.
   continue;
  }
  if(tag!==0x2c)fail();
  const x=word(),y=word(),w=word(),h=word(),flags=byte();
  if(!w||!h||x+w>width||y+h>height||frames.length>=LIMIT.frames)fail();
  pixels+=w*h;if(pixels>LIMIT.sourcePixels)fail();
  const col=flags&128?table(2<<(flags&7)):global;
  if(!col)fail();
  const min=byte();if(min<2||min>8)fail();
  const data=blocks();if(!data.length)fail();
  const gce=control||{disposal:0,delay:100,index:-1};control=null;
  if(gce.index>=0&&gce.index*3+2>=col.length)fail();
  frames.push({x,y,w,h,interlaced:!!(flags&64),col,min,data,...gce});
 }
 if(!ended||!frames.length)fail();
 // Trailer may be followed only by zero padding.
 while(i<b.length){if(byte()!==0)fail();}
 return {width,height,frames,background,repeats};
}
// Bounded typed-array adaptation of gifuct-js's LZW dictionary walk.
// Every input code consumes bits; invalid dictionary references and stack walks are refused.
function lzw(min,data,count){
 const clear=1<<min,end=clear+1,prefix=new Int16Array(4096),suffix=new Uint8Array(4096),stack=new Uint8Array(4097),out=new Uint8Array(count);
 let available=clear+2,size=min+1,old=-1,first=0,pos=0,bit=0;
 for(let n=0;n<clear;n++)suffix[n]=n;
 const read=()=>{if(bit+size>data.length*8)fail();let code=0;for(let j=0;j<size;j++)code|=((data[(bit+j)>>3]>>((bit+j)&7))&1)<<j;bit+=size;return code;};
 while(pos<count){
  let code=read();
  if(code===clear){available=clear+2;size=min+1;old=-1;continue;}
  if(code===end){break;}
  if(old===-1){if(code>=clear)fail();out[pos++]=first=suffix[code];old=code;continue;}
  if(code>available||code>=4096)fail();
  const input=code;let head=0;
  if(code===available){stack[head++]=first;code=old;}
  for(let guard=0;code>=clear;guard++){
   if(code>=available||code===clear||code===end||guard>=4096||head>=4096)fail();
   stack[head++]=suffix[code];const next=prefix[code];if(next>=code||next<0)fail();code=next;
  }
  first=suffix[code];stack[head++]=first;
  if(pos+head>count)fail();
  while(head)out[pos++]=stack[--head];
  if(available<4096){prefix[available]=old;suffix[available]=first;available++;if(available===(1<<size)&&size<12)size++;}
  old=input;
 }
 if(pos!==count)fail();
 return out;
}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function makeComposer(gif,maxOutputPixels){
 const {width:sw,height:sh,frames}=gif;
 const scale=Math.min(1,LIMIT.outputSide/Math.max(sw,sh),Math.sqrt(maxOutputPixels/(sw*sh*frames.length)));
 const w=Math.max(1,Math.floor(sw*scale)),h=Math.max(1,Math.floor(sh*scale));
 const canvas=makeCanvas(w,h),ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
 const patch=makeCanvas(1,1);if(!ctx)fail();
 if(gif.background&&frames[0].index<0){ctx.fillStyle=gif.background;ctx.fillRect(0,0,w,h);}
 let previous=null,restore=null;
 function rectangle(f){const x=Math.min(w-1,Math.floor(f.x*w/sw)),y=Math.min(h-1,Math.floor(f.y*h/sh));return{x,y,w:Math.max(1,Math.min(w-x,Math.ceil((f.x+f.w)*w/sw)-x)),h:Math.max(1,Math.min(h-y,Math.ceil((f.y+f.h)*h/sh)-y))};}
 function frame(n){
  if(previous){
   if(previous.disposal===2){const r=rectangle(previous);ctx.clearRect(r.x,r.y,r.w,r.h);if(gif.background&&previous.index<0){ctx.fillStyle=gif.background;ctx.fillRect(r.x,r.y,r.w,r.h);}}
   else if(previous.disposal===3&&restore){ctx.putImageData(restore,0,0);}
  }
  const f=frames[n],r=rectangle(f);restore=f.disposal===3?ctx.getImageData(0,0,w,h):null;
  const decoded=lzw(f.min,f.data,f.w*f.h);
  let rows=null;if(f.interlaced){rows=new Uint16Array(f.h);let k=0;for(const [start,step] of [[0,8],[4,8],[2,4],[1,2]])for(let y=start;y<f.h;y+=step)rows[y]=k++;}
  patch.width=r.w;patch.height=r.h;const pc=patch.getContext('2d',{alpha:true}),data=pc.createImageData(r.w,r.h);
  // Nearest-neighbor sampling before compositing: alpha-zero pixels retain the prior sheet.
  for(let y=0;y<r.h;y++){
   let sy=Math.min(f.h-1,Math.floor((y+.5)*f.h/r.h));if(rows)sy=rows[sy];
   for(let x=0;x<r.w;x++){const sx=Math.min(f.w-1,Math.floor((x+.5)*f.w/r.w)),idx=decoded[sy*f.w+sx],p=(y*r.w+x)*4;
    if(idx===f.index)continue;
    if(idx*3+2>=f.col.length)fail();
    data.data[p]=f.col[idx*3];data.data[p+1]=f.col[idx*3+1];data.data[p+2]=f.col[idx*3+2];data.data[p+3]=255;
   }
  }
  pc.putImageData(data,0,0);ctx.drawImage(patch,r.x,r.y);
  previous=f;return ctx.getImageData(0,0,w,h);
 }
 return {canvas,frame,release(){patch.width=1;patch.height=1;canvas.width=1;canvas.height=1;restore=null;previous=null;}};
}
function create(src,onFrame,options={}){
 let gif,composer,display,displayCtx,frames=[],cursor=0,play=0,loops=0,timer=null,paused=!!options.paused,disposed=false,held=false,finished=false,status='unsupported';
 const fpsLimit=fps=>Math.max(1,Math.min(12,Number.isFinite(fps)?fps:8));let minimum=1000/fpsLimit(options.maxFps);
 const maxOutputPixels=Math.max(10000,Math.min(LIMIT.outputPixels,Number.isFinite(options.maxOutputPixels)?Math.floor(options.maxOutputPixels):LIMIT.outputPixels));
 const stop=()=>{if(timer!==null){clearTimeout(timer);timer=null;}};
 const release=()=>{if(held){active--;held=false;}if(composer){composer.release();composer=null;}if(display){display.width=1;display.height=1;display=null;displayCtx=null;}gif=null;frames.length=0;};
 const reject=()=>{stop();release();status='unsupported';finished=true;};
 const schedule=(fn,ms)=>{if(!disposed&&!paused&&!finished)timer=setTimeout(()=>{timer=null;if(!disposed&&!paused&&!finished)fn();},ms);};
 function draw(){
  if(disposed||paused||finished||!frames.length)return;
  status='playing';const f=frames[play];try{displayCtx.putImageData(f.image,0,0);onFrame(display);}catch{reject();return;}
  if(disposed||paused||finished)return;
  const delay=Math.max(minimum,Math.min(60000,f.delay||100));
  if(play+1<frames.length)play++;
  else if(loops<gif.repeats){loops++;play=0;}
  else{finished=true;status='finished';if(held){active--;held=false;}frames.length=0;gif=null;return;}
  schedule(draw,delay);
 }
 function prepare(){
  if(disposed||paused||finished)return;
  try{
   status='loading';if(!composer){composer=makeComposer(gif,maxOutputPixels);display=makeCanvas(composer.canvas.width,composer.canvas.height);displayCtx=display.getContext('2d');if(!displayCtx)fail();}
   frames.push({image:composer.frame(cursor),delay:gif.frames[cursor].delay});cursor++;
   if(cursor<gif.frames.length){schedule(prepare,8);return;}
   composer.release();composer=null;play=0;draw();
  }catch{reject();}
 }
 const handle={
  get status(){return status;},
  setMaxFps(fps){minimum=1000/fpsLimit(fps);},
  pause(){if(disposed||finished||status==='unsupported')return;paused=true;stop();status='paused';},
  resume(){if(disposed||finished||status==='unsupported'||!paused)return;paused=false;if(cursor<gif.frames.length)schedule(prepare,0);else schedule(draw,0);},
  dispose(){if(disposed)return;disposed=true;stop();release();status='disposed';}
 };
 try{
  if(typeof onFrame!=='function'||active>=LIMIT.active)fail();gif=parseData(src);
  if(gif.frames.length<2)fail();
  held=true;active++;status=paused?'paused':'loading';if(!paused)schedule(prepare,0);
 }catch{reject();}
 return Object.freeze(handle);
}
function validate(src){try{const gif=parseData(src);return gif.frames.length>0&&gif.frames.length*gif.width*gif.height<=12000000;}catch{return false;}}
function stripMetadata(src){if(!validate(src))fail();const raw=atob(src.slice(22)),b=Uint8Array.from(raw,c=>c.charCodeAt(0)),out=[];let i=0;const take=n=>{if(i+n>b.length)fail();const z=Array.from(b.subarray(i,i+n));i+=n;return z},append=a=>{for(const n of a)out.push(n)},blocks=()=>{const z=[];while(true){const q=take(1);z.push(q[0]);if(!q[0])return z;z.push(...take(q[0]));}};append(take(13));if(b[10]&128)append(take(3*(2<<(b[10]&7))));while(i<b.length){const tag=take(1)[0];if(tag===59){out.push(59);break;}if(tag===44){out.push(tag);const head=take(9);append(head);if(head[8]&128)append(take(3*(2<<(head[8]&7))));append(take(1));append(blocks());continue;}if(tag!==33)fail();const sub=take(1)[0],z=blocks();if(sub===249){out.push(tag,sub);append(z);}else if(sub===255&&z[0]===11&&['NETSCAPE2.0','ANIMEXTS1.0'].includes(String.fromCharCode(...z.slice(1,12)))){if(z.length===17&&z[12]===3&&z[13]===1){out.push(tag,sub);append(z);}}}let binary='';for(let j=0;j<out.length;j+=4096)binary+=String.fromCharCode(...out.slice(j,j+4096));const result='data:image/gif;base64,'+btoa(binary);if(!validate(result))fail();return result;}
window.GinToksWorldGif=Object.freeze({create,limits:LIMIT,validate,stripMetadata});
})();
