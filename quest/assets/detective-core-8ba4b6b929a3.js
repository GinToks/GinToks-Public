/* GinToks Detective v1 — original local case data, strict validation. */
(function(root,factory){const x=factory();if(typeof module==='object'&&module.exports)module.exports=x;else root.GTDetectiveCore=x})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const FORMAT='gintoks-detective-v1',LEVELS=['easy','medium','hard','impossible'],KINDS=['note','web','ledger','report','source'],MAX_BYTES=96000,MAX_SHARE=28000;
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(x);
const text=(x,max,complete=false)=>typeof x==='string'&&x.length<=max&&(!complete||!!x.trim());
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const exact=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const copy=x=>JSON.parse(JSON.stringify(x));
const normal=x=>String(x).normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase();
function sourceOk(value){
 if(!text(value,500))return false;if(!value)return true;
 try{const u=new URL(value);return u.protocol==='https:'&&u.hostname&&u.username===''&&u.password===''&&!/\s|[\x00-\x1f\x7f]/u.test(value)}catch{return false}
}
function valid(value,complete=false){
 if(!exact(value,['format','id','level','title','summary','intro','documents','stages','final','ending'])||value.format!==FORMAT||!id(value.id)||!LEVELS.includes(value.level)||!text(value.title,100,complete)||!text(value.summary,180)||!text(value.intro,1200,complete)||!text(value.ending,1200,complete)||!Array.isArray(value.documents)||value.documents.length<1||value.documents.length>16||!Array.isArray(value.stages)||value.stages.length<1||value.stages.length>10)throw Error('case');
 const docs=new Set(),stages=new Set(),available=new Set();
 for(const d of value.documents){
  if(!exact(d,['id','title','kind','body','source'])||!id(d.id)||docs.has(d.id)||!KINDS.includes(d.kind)||!text(d.title,100,complete)||!text(d.body,2600,complete)||!(complete?sourceOk(d.source):text(d.source,500)))throw Error('document');docs.add(d.id)
 }
 for(const s of value.stages){
  if(!exact(s,['id','title','prompt','files','answer','hint'])||!id(s.id)||stages.has(s.id)||!text(s.title,100,complete)||!text(s.prompt,800,complete)||!text(s.answer,120,complete)||!text(s.hint,300,complete)||!Array.isArray(s.files)||s.files.length>8||new Set(s.files).size!==s.files.length||s.files.some(x=>!docs.has(x))||(complete&&!s.files.length))throw Error('stage');stages.add(s.id);s.files.forEach(d=>available.add(d))
 }
 const f=value.final;if(!exact(f,['prompt','options','correct','proof','evidenceHint'])||!text(f.prompt,800,complete)||!Array.isArray(f.options)||f.options.length<4||f.options.length>6||!Array.isArray(f.proof)||f.proof.length>5||new Set(f.proof).size!==f.proof.length||f.proof.some(x=>!docs.has(x))||!text(f.evidenceHint,300,complete))throw Error('final');
 const options=new Set();for(const o of f.options){if(!exact(o,['id','label','feedback'])||!id(o.id)||options.has(o.id)||!text(o.label,180,complete)||!text(o.feedback,300,complete))throw Error('option');options.add(o.id)}
 if(!options.has(f.correct))throw Error('correct');
 if(complete&&(f.proof.length<1||f.proof.some(x=>!available.has(x))||new Set(f.options.map(x=>normal(x.label))).size!==f.options.length||!normal(value.stages[0].answer)||f.proof.some(x=>!available.has(x))))throw Error('proof');
 if(JSON.stringify(value).length>MAX_BYTES)throw Error('size');
 return copy(value)
}
function decode(s){if(typeof s!=='string'||s.length>MAX_SHARE||!/^[a-zA-Z0-9_-]+$/.test(s))throw Error('link');const bytes=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return valid(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),true)}
function encode(q){const a=new TextEncoder().encode(JSON.stringify(valid(q,true)));let data='';for(const b of a)data+=String.fromCharCode(b);const link=btoa(data).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');if(link.length>MAX_SHARE)throw Error('link size');return link}
function tag(q){let h=2166136261;for(const c of JSON.stringify(q)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return q.id+'-'+(h>>>0).toString(16).padStart(8,'0')}
function assess(q,selected,proof){const right=selected===q.final.correct,actual=new Set(proof),exactProof=actual.size===q.final.proof.length&&q.final.proof.every(x=>actual.has(x));return {right,exactProof,passed:right&&exactProof}}
return Object.freeze({FORMAT,LEVELS,KINDS,MAX_BYTES,MAX_SHARE,valid,encode,decode,tag,assess,normal,sourceOk,copy});
});
