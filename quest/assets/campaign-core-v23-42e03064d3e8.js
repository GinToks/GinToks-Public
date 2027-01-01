(()=>{'use strict';
const DATA=globalThis.GTCampaignData,KEY='gintoks-quest-campaigns-v1';
const roles=['archive','field','tech'];
const create=(mode='solo',pace=10)=>({v:1,mode,pace,index:0,opened:[],shared:[],role:null,chat:false,forensic:false,questioned:false,order:[],started:0,paused:0,pausedTotal:0,cooldown:0,attempts:0,solved:false,complete:false,history:[]});
const inSet=(x,l)=>typeof x==='string'&&l.includes(x),uniq=(v,list)=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(x=>inSet(x,list));
function valid(s,c){if(!s||typeof s!=='object'||s.v!==1||!['solo','party','host'].includes(s.mode)||![5,10,15].includes(s.pace)||!Number.isInteger(s.index)||s.index<0||s.index>=c.episodes.length)return false;const e=c.episodes[s.index],loc=e.locations.map(x=>x.id);return uniq(s.opened,loc)&&uniq(s.shared,s.opened)&&uniq(s.order,e.fragments.map(x=>x.id))&&(s.role===null||inSet(s.role,roles))&&['started','paused','pausedTotal','cooldown','attempts'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&['chat','forensic','questioned','solved','complete'].every(k=>typeof s[k]==='boolean')&&(!s.chat||s.opened.includes(e.chatProof))&&(!s.questioned||s.opened.includes(e.confrontProof))&&(!s.forensic||s.order.join()===e.order.join())&&(!s.solved||s.chat&&s.forensic&&s.questioned&&loc.every(x=>s.shared.includes(x)))&&(!s.complete||s.solved&&s.index===c.episodes.length-1)&&Array.isArray(s.history)&&s.history.length===s.index&&s.history.every((x,i)=>x&&x.id===c.episodes[i].id&&Number.isSafeInteger(x.elapsed)&&x.elapsed>=0&&Number.isSafeInteger(x.attempts)&&x.attempts>=0);}
function read(){try{const raw=localStorage.getItem(KEY);if(!raw)return {raw:null,data:{},corrupt:false};const data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data)||Object.entries(data).some(([id,s])=>!DATA.campaigns.some(c=>c.id===id&&valid(s,c))))return {raw,data:{},corrupt:true};return {raw,data,corrupt:false}}catch{return {raw:null,data:{},corrupt:true}}}
function elapsed(s,now){return s.started?Math.max(0,Math.floor(((s.paused||now)-s.started-s.pausedTotal)/1000)):0}
function available(s,e,id){const loc=e.locations.find(x=>x.id===id);return !!loc&&e.locations.slice(0,e.locations.indexOf(loc)).every(x=>s.shared.includes(x.id))&&(s.mode==='solo'||s.role===loc.role||s.shared.includes(id))}
function mutate(s,c,action,value,now=Date.now()){
 if(!valid(s,c)||!Number.isSafeInteger(now)||now<0)return null;let n=JSON.parse(JSON.stringify(s)),e=c.episodes[n.index];
 if(n.complete)return null;
 if(action==='role'){if(value!==null&&!roles.includes(value))return null;n.role=value;return n}
 if(action==='pause'){if(n.mode!=='host'||!n.started||n.solved)return null;if(n.paused){n.pausedTotal+=Math.max(0,now-n.paused);n.paused=0}else n.paused=now;return n}
 if(action==='pace'){if(n.mode!=='host'||![5,10,15].includes(value))return null;n.pace=value;return n}
 if(n.paused)return null;
 if(action==='start'){if(n.started)return null;n.started=now;return n}
 if(!n.started)return null;
 if(action==='next'){if(!n.solved)return null;if(n.index===c.episodes.length-1){n.complete=true;return n}const next=create(n.mode,n.pace);next.index=n.index+1;next.history=n.history.concat({id:e.id,elapsed:elapsed(n,now),attempts:n.attempts});next.started=now;return next}
 if(n.solved)return null;
 if(action==='open'){if(!available(n,e,value))return null;if(!n.opened.includes(value))n.opened.push(value);if(n.mode==='solo'&&!n.shared.includes(value))n.shared.push(value)}
 else if(action==='share'){if(!available(n,e,value)||!n.opened.includes(value))return null;if(!n.shared.includes(value))n.shared.push(value)}
 else if(action==='recover'){if(value!==e.chatProof||!n.shared.includes(value))return null;n.chat=true}
 else if(action==='fragment'){if(n.forensic||!e.fragments.some(x=>x.id===value)||n.order.includes(value))return null;n.order.push(value)}
 else if(action==='clear'){if(n.forensic)return null;n.order=[]}
 else if(action==='assemble'){if(n.order.join()!==e.order.join())return null;n.forensic=true}
 else if(action==='question'){if(value!==e.confrontProof||!n.shared.includes(value))return null;n.questioned=true}
 else if(action==='verify'){if(now<n.cooldown||!n.chat||!n.forensic||!n.questioned||!e.locations.every(x=>n.shared.includes(x.id))||!e.options.some(x=>x.id===value))return null;if(value===e.answer){n.solved=true;n.cooldown=0}else{n.attempts++;n.cooldown=now+60000}}
 else return null;return valid(n,c)?n:null;
}
globalThis.GTCampaignCore=Object.freeze({KEY,roles,create,valid,read,mutate,elapsed,available});
})();
