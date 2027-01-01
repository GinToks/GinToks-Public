(()=>{'use strict';
// Deliberately local. Binary clips live in IndexedDB, never localStorage or a network request.
const DB='gintoks-worlds-media-v1',VERSION=1,META='video-meta',DATA='video-data';
const limits=Object.freeze({file:15*1024*1024,total:60*1024*1024,count:12,seconds:60,pixels:1920*1080,maxDimension:1920});
const fail=code=>Object.assign(new Error(code),{code});
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9._:-]{1,140}$/.test(id)&&!['__proto__','prototype','constructor'].includes(id);
function checkId(id){if(!validId(id))throw fail('id');}
let opening=null;
function database(){
 if(opening)return opening;
 if(!globalThis.indexedDB)return Promise.reject(fail('unavailable'));
 opening=new Promise((resolve,reject)=>{
  let req;
  try{req=indexedDB.open(DB,VERSION);}catch{reject(fail('unavailable'));return;}
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(META))db.createObjectStore(META,{keyPath:'id'});if(!db.objectStoreNames.contains(DATA))db.createObjectStore(DATA)};
  req.onerror=()=>reject(fail('unavailable'));req.onblocked=()=>reject(fail('blocked'));
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)};
 }).catch(e=>{opening=null;throw e;});
 return opening;
}
function result(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(fail('storage'))});}
function done(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(fail(tx.error?.name==='QuotaExceededError'?'quota':'storage'));tx.onerror=()=>reject(fail(tx.error?.name==='QuotaExceededError'?'quota':'storage'))})}
function signature(bytes){
 const t=(i,n)=>String.fromCharCode(...bytes.slice(i,i+n));
 // ISO-BMFF: require ftyp, allow one small leading free/skip atom only.
 let i=0;
 for(let retry=0;retry<3&&i+12<=bytes.length;retry++){
  const size=new DataView(bytes.buffer,bytes.byteOffset+i,4).getUint32(0);const kind=t(i+4,4);
  if(kind==='ftyp'&&size>=12&&size<=bytes.length-i)return 'video/mp4';
  if(kind!=='free'&&kind!=='skip'&&kind!=='wide')break;
  if(size<8||size>bytes.length-i)break;i+=size;
 }
 if(bytes.length>8&&bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3&&t(0,Math.min(4096,bytes.length)).toLowerCase().includes('webm'))return 'video/webm';
 return null;
}
async function inspect(file){
 if(!(file instanceof Blob)||!file.size||file.size>limits.file)throw fail('size');
 // Sniff the actual container. An empty extension/type from a phone picker is common.
 const type=signature(new Uint8Array(await file.slice(0,65536).arrayBuffer()));
 if(!type||file.type&&file.type!=='application/octet-stream'&&file.type!==type)throw fail('format');
 const blob=file.slice(0,file.size,type),video=document.createElement('video');video.preload='metadata';video.muted=true;video.playsInline=true;
 if(!video.canPlayType(type))throw fail('unsupported');
 const url=URL.createObjectURL(blob);
 try{
  const meta=await new Promise((resolve,reject)=>{
   let finished=false,timer;
   const finish=(error,value)=>{if(finished)return;finished=true;clearTimeout(timer);video.onloadedmetadata=video.onerror=null;error?reject(error):resolve(value)};
   timer=setTimeout(()=>finish(fail('unsupported')),8000);
   video.onerror=()=>finish(fail('unsupported'));
   video.onloadedmetadata=()=>finish(null,{duration:video.duration,width:video.videoWidth,height:video.videoHeight});
   video.src=url;
  });
  const {duration,width,height}=meta;if(!Number.isFinite(duration)||duration<=0||duration>limits.seconds+.05)throw fail('duration');
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>limits.pixels||Math.max(width,height)>limits.maxDimension)throw fail('resolution');
  const name=String(file.name|| (type==='video/mp4'?'video.mp4':'video.webm')).replace(/[\x00-\x1f\x7f/\\]/g,'_').slice(0,130)||'video';
  return {blob,name,type,size:blob.size,duration:Math.round(duration*100)/100,width,height};
 }finally{video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}
}
async function save(id,file){
 checkId(id);const v=await inspect(file),db=await database();
 // Two stores keep getAll() small (metadata only). Both writes and quota check are serialized.
 return new Promise((resolve,reject)=>{
  const tx=db.transaction([META,DATA],'readwrite'),meta=tx.objectStore(META),data=tx.objectStore(DATA),r=meta.getAll();
  let specific=null,record=null;
  tx.oncomplete=()=>resolve({...record,blob:v.blob});
  tx.onabort=()=>reject(specific||fail(tx.error?.name==='QuotaExceededError'?'quota':'storage'));
  tx.onerror=()=>{if(!specific)specific=fail(tx.error?.name==='QuotaExceededError'?'quota':'storage')};
  r.onsuccess=()=>{
   const all=r.result.filter(x=>x.id!==id),total=all.reduce((a,x)=>a+(Number.isFinite(x.size)?x.size:limits.total),0);
   if(all.length>=limits.count||total+v.size>limits.total){specific=fail('quota');tx.abort();return}
   record={id,name:v.name,type:v.type,size:v.size,duration:v.duration,width:v.width,height:v.height,updatedAt:Date.now()};
   try{meta.put(record);data.put(v.blob,id);}catch{specific=fail('storage');tx.abort()}
  };
  r.onerror=()=>{specific=fail('storage')};
 });
}
async function get(id){
 checkId(id);const db=await database(),tx=db.transaction([META,DATA],'readonly'),completion=done(tx);
 try{const [m,b]=await Promise.all([result(tx.objectStore(META).get(id)),result(tx.objectStore(DATA).get(id))]);await completion;if(!m||!(b instanceof Blob)||b.size!==m.size||b.type!==m.type)return null;return {...m,blob:b}}catch(e){try{await completion}catch{}throw e}
}
async function has(id){
 checkId(id);const db=await database(),tx=db.transaction(META,'readonly'),completion=done(tx);
 try{const n=await result(tx.objectStore(META).count(id));await completion;return n===1}catch(e){try{await completion}catch{}throw e}
}
async function remove(id){
 checkId(id);const db=await database();
 return new Promise((resolve,reject)=>{let present=false;const tx=db.transaction([META,DATA],'readwrite'),m=tx.objectStore(META),r=m.count(id);tx.oncomplete=()=>resolve(present);tx.onabort=()=>reject(fail('storage'));tx.onerror=()=>{};r.onsuccess=()=>{present=r.result>0;m.delete(id);tx.objectStore(DATA).delete(id)}});
}
window.GinToksWorldVideo=Object.freeze({save,get,has,remove,limits});
})();
