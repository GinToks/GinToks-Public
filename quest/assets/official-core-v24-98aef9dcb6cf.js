/* GinToks Quest v24 — data-only official case player core. No storage, DOM, fetch or network.
 * Local/offline state is not an authoritative anti-cheat system: the bundled answer data remains inspectable.
 * The UI owns storage revisions, Web Locks, user-facing timers and localization. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GTCaseCore24=api})(globalThis,function(){
'use strict';
const VERSION=24,COOLDOWN=60000,MAX_COUNT=1000000,MAX_REV=Number.MAX_SAFE_INTEGER-1,MAX_TIME=8640000000000000-COOLDOWN,types=['choice','sequence','multiselect','match','map','dial','inspect'],kinds=['chat','memo','log','camera','map','web','interview','object','ledger','note'],levels=['easy','medium','hard','impossible'],modes=['relaxed','strict'],forbidden=new Set(['constructor','prototype','__proto__']),trustedCases=new WeakSet();
const isPlain=o=>o&&typeof o==='object'&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null),list=(a,min,max)=>Array.isArray(a)&&a.length>=min&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value')&&d.enumerable),keys=(o,required,optional=[])=>isPlain(o)&&required.every(k=>Object.hasOwn(o,k))&&Reflect.ownKeys(o).every(k=>typeof k==='string'&&(required.includes(k)||optional.includes(k))&&(()=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&d.enumerable&&Object.hasOwn(d,'value')})()),integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max,id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,59}$/.test(v)&&!forbidden.has(v),digits=v=>typeof v==='string'&&/^[0-9]$/.test(v),unique=a=>new Set(a).size===a.length,sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),sameOrder=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function fail(path){throw new TypeError('Quest v24: invalid '+path)}
function need(test,path){if(!test)fail(path)}
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)&&!/<\s*(?:\/?[a-zA-Z]|[!?])/.test(v),bi=(v,max)=>keys(v,['ru','en'])&&text(v.ru,max)&&text(v.en,max),safeURL=(v,lang)=>typeof v==='string'&&v.length<=180&&new RegExp('^/quest/'+lang+'/(?:[a-z0-9][a-z0-9-]*/){1,8}(?:index\\.html)?$').test(v),copy=v=>JSON.parse(JSON.stringify(v));
function deepFreeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v)}return v}
function cloneFrozen(v){return deepFreeze(copy(v))}
const allowedIDs=(a,allowed,min,max)=>list(a,min,max)&&unique(a)&&a.every(x=>id(x)&&allowed.includes(x));
function taskShape(task,evidenceIds,path){
 need(keys(task,['type','answer','proof'],['options','targets'])&&types.includes(task.type),path+'.task');const type=task.type;
 need(allowedIDs(task.proof,evidenceIds,1,3),path+'.proof');
 const coords=type==='map'||type==='inspect',opts=task.options;
 if(type==='dial'){
  if(opts!==undefined&&!list(opts,0,0)){need(list(opts,10,10),path+'.dial.options');for(const opt of opts)need(keys(opt,['id','label'],['detail'])&&digits(opt.id)&&bi(opt.label,160)&&(opt.detail===undefined||bi(opt.detail,1500)),path+'.dial.option');need(unique(opts.map(x=>x.id)),path+'.dial.options.duplicate')}
  need(task.targets===undefined&&list(task.answer,2,6)&&task.answer.every(digits),path+'.dial.answer');return;
 }
 const bounds=type==='choice'?[4,8]:type==='match'?[3,6]:[3,10];need(list(opts,...bounds),path+'.options');
 for(const opt of opts){need(keys(opt,coords?['id','label','x','y']:['id','label'],['detail'])&&id(opt.id)&&bi(opt.label,160)&&(opt.detail===undefined||bi(opt.detail,1500)),path+'.option');if(coords)need(integer(opt.x,1,99)&&integer(opt.y,1,99),path+'.coordinates')}
 const ids=opts.map(x=>x.id);need(unique(ids),path+'.duplicate.options');if(coords)need(unique(opts.map(x=>x.x+'|'+x.y)),path+'.duplicate.coordinates');
 if(type==='match'){
  need(list(task.targets,opts.length,opts.length),path+'.targets');for(const x of task.targets)need(keys(x,['id','label'])&&id(x.id)&&bi(x.label,160),path+'.target');const ts=task.targets.map(x=>x.id);need(unique(ts),path+'.duplicate.targets');
  need(keys(task.answer,ids)&&Object.keys(task.answer).length===ids.length&&unique(Object.values(task.answer))&&Object.values(task.answer).every(x=>ts.includes(x)),path+'.match.answer');return;
 }
 need(task.targets===undefined,path+'.unexpected.targets');
 if(type==='choice')need(id(task.answer)&&ids.includes(task.answer),path+'.choice.answer');
 else if(type==='sequence')need(allowedIDs(task.answer,ids,ids.length,ids.length),path+'.sequence.answer');
 else if(type==='map')need(allowedIDs(task.answer,ids,2,ids.length),path+'.map.answer');
 else need(allowedIDs(task.answer,ids,1,ids.length),path+'.selection.answer');
}
function validateCase(c){
 need(keys(c,['id','level','minutes','title','intro','summary','ending','roles','stages'])&&id(c.id)&&levels.includes(c.level)&&integer(c.minutes,1,240)&&bi(c.title,200)&&bi(c.intro,4000)&&bi(c.summary,2000)&&bi(c.ending,6000),'case');
 need(list(c.roles,2,4),'roles');for(const r of c.roles)need(keys(r,['id','name','desc'])&&id(r.id)&&bi(r.name,100)&&bi(r.desc,1200),'role');const roles=c.roles.map(x=>x.id);need(unique(roles),'roles.duplicate');
 need(list(c.stages,4,15),'stages');const stageIds=[],taskTypes=[];
 for(let i=0;i<c.stages.length;i++){
  const s=c.stages[i],p='stages['+i+']';need(keys(s,['id','title','story','question','evidence','task','hints','success'])&&id(s.id)&&bi(s.title,200)&&bi(s.story,8000)&&bi(s.question,2000)&&bi(s.success,4500),p);stageIds.push(s.id);
  need(list(s.evidence,2,16),p+'.evidence');const ev=[];
  for(const e of s.evidence){need(keys(e,['id','kind','title','body'],['role','url'])&&id(e.id)&&kinds.includes(e.kind)&&bi(e.title,200)&&bi(e.body,10000),p+'.evidence.item');if(e.role!==undefined)need(roles.includes(e.role),p+'.evidence.role');if(e.url!==undefined)need(keys(e.url,['ru','en'])&&safeURL(e.url.ru,'ru')&&safeURL(e.url.en,'en'),p+'.evidence.url');ev.push(e.id)}
  need(unique(ev),p+'.duplicate.evidence');taskShape(s.task,ev,p);taskTypes.push(s.task.type);need(i===0||taskTypes[i-1]!==taskTypes[i],p+'.consecutive.task');need(list(s.hints,2,3)&&s.hints.every(x=>bi(x,1800)),p+'.hints');
 }
 need(unique(stageIds),'stages.duplicate');need(new Set(taskTypes).size>=4,'stages.task.variety');need(JSON.stringify(c).length<=1200000,'case.size');
 const result=cloneFrozen(c);trustedCases.add(result);return result;
}
const caseOf=c=>trustedCases.has(c)?c:validateCase(c);
function evidenceIDs(s){return s.evidence.map(x=>x.id)}
function reviewed(s,opened){return s.task.proof.every(x=>opened.includes(x))}
function hasProof(s,opened,selected){return sameSet(selected,s.task.proof)&&reviewed(s,opened)}
function investigated(s,mode,opened,selected){return mode==='strict'?hasProof(s,opened,selected):reviewed(s,opened)}
function validateStageState(s,r,path,passed=false){
 const ev=evidenceIDs(s);need(allowedIDs(r.opened,ev,0,ev.length)&&allowedIDs(r.proof,ev,0,ev.length)&&r.proof.every(x=>r.opened.includes(x)),path+'.evidence');need(integer(r.attempts,passed?1:0,MAX_COUNT)&&integer(r.hintsUsed,0,s.hints.length),path+'.counts');
}
function shapeResult(s,r,mode,path){
 need(keys(r,['stageId','attempts','hintsUsed','investigated','opened','proof'])&&r.stageId===s.id&&typeof r.investigated==='boolean',path);validateStageState(s,r,path,true);need(r.investigated===investigated(s,mode,r.opened,r.proof)&&(mode!=='strict'||r.investigated),path+'.investigated');
}
function validateRun(c,run){
 c=caseOf(c);need(keys(run,['v','caseId','runId','revision','mode','players','index','phase','opened','proof','answerAccepted','attempts','hintsUsed','cooldownUntil','results'])&&run.v===VERSION&&run.caseId===c.id&&typeof run.runId==='string'&&/^[a-f0-9]{32}$/.test(run.runId)&&integer(run.revision,0,MAX_REV)&&modes.includes(run.mode)&&integer(run.players,1,c.roles.length)&&integer(run.index,0,c.stages.length-1)&&['playing','passed','completed'].includes(run.phase)&&typeof run.answerAccepted==='boolean'&&integer(run.cooldownUntil,0,MAX_TIME+COOLDOWN),'run');
 const s=c.stages[run.index],passed=run.phase!=='playing';validateStageState(s,run,'run.stage',passed);need(list(run.results,passed?run.index+1:run.index,passed?run.index+1:run.index),'run.results.length');for(let i=0;i<run.results.length;i++)shapeResult(c.stages[i],run.results[i],run.mode,'run.results['+i+']');
 if(passed){
  need(run.answerAccepted&&run.cooldownUntil===0,'run.passed');need(run.phase!=='completed'||run.index===c.stages.length-1,'run.completed.index');const r=run.results[run.index];need(r.attempts===run.attempts&&r.hintsUsed===run.hintsUsed&&sameOrder(r.opened,run.opened)&&sameOrder(r.proof,run.proof),'run.result.snapshot');
 }else if(run.answerAccepted){need(run.mode==='strict'&&run.attempts>=1&&run.cooldownUntil===0&&!hasProof(s,run.opened,run.proof),'run.awaiting.proof');}
 else{need((run.attempts===0&&run.cooldownUntil===0)||(run.attempts>0&&run.cooldownUntil>=COOLDOWN),'run.attempt.cooldown');}
 const minimumRevision=run.results.reduce((n,x)=>n+x.attempts+x.hintsUsed+x.opened.length+x.proof.length,0)+run.index+(run.phase==='completed'?1:0)+(passed?0:run.attempts+run.hintsUsed+run.opened.length+run.proof.length);need(run.revision>=minimumRevision,'run.revision.progress');
 return cloneFrozen(run);
}
function runId(){const a=new Uint8Array(16);if(!globalThis.crypto?.getRandomValues)fail('secure.random.unavailable');globalThis.crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
function newRun(c,mode='relaxed',players=1){c=caseOf(c);need(modes.includes(mode)&&integer(players,1,c.roles.length),'run.options');return validateRun(c,{v:VERSION,caseId:c.id,runId:runId(),revision:0,mode,players,index:0,phase:'playing',opened:[],proof:[],answerAccepted:false,attempts:0,hintsUsed:0,cooldownUntil:0,results:[]})}
function changed(c,r,fn){need(r.revision<MAX_REV,'run.revision.capacity');const n=copy(r);n.revision++;fn(n);return validateRun(c,n)}
function completeStage(c,n){const s=c.stages[n.index];n.phase='passed';n.answerAccepted=true;n.cooldownUntil=0;n.results.push({stageId:s.id,attempts:n.attempts,hintsUsed:n.hintsUsed,investigated:investigated(s,n.mode,n.opened,n.proof),opened:[...n.opened],proof:[...n.proof]})}
function openEvidence(c,run,eid){c=caseOf(c);const r=validateRun(c,run),s=c.stages[r.index];need(evidenceIDs(s).includes(eid),'evidence.id');if(r.phase!=='playing'||r.opened.includes(eid))return r;return changed(c,r,n=>{n.opened.push(eid);if(n.answerAccepted&&hasProof(s,n.opened,n.proof))completeStage(c,n)})}
function toggleProof(c,run,eid){c=caseOf(c);const r=validateRun(c,run),s=c.stages[r.index];need(evidenceIDs(s).includes(eid),'proof.id');if(r.phase!=='playing'||!r.opened.includes(eid))return r;return changed(c,r,n=>{if(n.proof.includes(eid))n.proof=n.proof.filter(x=>x!==eid);else n.proof.push(eid);if(n.answerAccepted&&hasProof(s,n.opened,n.proof))completeStage(c,n)})}
function answerShape(task,a){
 if(task.type==='choice')return id(a)&&task.options.some(x=>x.id===a);
 if(task.type==='dial')return list(a,task.answer.length,task.answer.length)&&a.every(digits);
 if(task.type==='match'){const ids=task.options.map(x=>x.id),targets=task.targets.map(x=>x.id);return keys(a,ids)&&Object.keys(a).length===ids.length&&unique(Object.values(a))&&Object.values(a).every(x=>targets.includes(x));}
 const ids=task.options.map(x=>x.id);if(task.type==='sequence')return allowedIDs(a,ids,ids.length,ids.length);if(task.type==='map')return allowedIDs(a,ids,2,ids.length);return allowedIDs(a,ids,1,ids.length);
}
function answerCorrect(task,a){if(task.type==='choice')return a===task.answer;if(task.type==='match')return Object.keys(task.answer).every(k=>Object.hasOwn(a,k)&&a[k]===task.answer[k]);if(task.type==='multiselect'||task.type==='inspect')return sameSet(a,task.answer);return sameOrder(a,task.answer)}
function outcome(status,run,remainingMs){const out={status,run};if(remainingMs!==undefined)out.remainingMs=remainingMs;return Object.freeze(out)}
function check(c,run,answer,now=Date.now()){
 c=caseOf(c);const r=validateRun(c,run),s=c.stages[r.index];need(integer(now,0,MAX_TIME),'clock');
 if(r.phase!=='playing')return outcome('completed',r);
 if(r.answerAccepted)return outcome('proof-required',r); // already proven correct; no further answers or penalties
 if(r.cooldownUntil>now)return outcome('cooldown',r,r.cooldownUntil-now);
 if(!answerShape(s.task,answer))return outcome('invalid',r);
 need(r.attempts<MAX_COUNT,'attempt.capacity');
 if(!answerCorrect(s.task,answer))return outcome('incorrect',changed(c,r,n=>{n.attempts++;n.cooldownUntil=now+COOLDOWN}),COOLDOWN);
 const proofNeeded=r.mode==='strict'&&!hasProof(s,r.opened,r.proof),n=changed(c,r,v=>{v.attempts++;v.answerAccepted=true;v.cooldownUntil=0;if(!proofNeeded)completeStage(c,v)});return outcome(proofNeeded?'proof-required':'correct',n);
}
function next(c,run){c=caseOf(c);const r=validateRun(c,run);if(r.phase!=='passed')return r;return changed(c,r,n=>{if(n.index===c.stages.length-1){n.phase='completed';return}n.index++;n.phase='playing';n.opened=[];n.proof=[];n.answerAccepted=false;n.attempts=0;n.hintsUsed=0;n.cooldownUntil=0})}
function hint(c,run){c=caseOf(c);const r=validateRun(c,run);if(r.phase!=='playing'||r.hintsUsed>=c.stages[r.index].hints.length)return r;return changed(c,r,n=>{n.hintsUsed++})}
function summary(c,run){c=caseOf(c);const r=validateRun(c,run),results=r.results,playing=r.phase==='playing';let attempts=results.reduce((a,x)=>a+x.attempts,0),incorrect=results.reduce((a,x)=>a+x.attempts-1,0),hintsUsed=results.reduce((a,x)=>a+x.hintsUsed,0),opened=results.reduce((a,x)=>a+x.opened.length,0);if(playing){attempts+=r.attempts;incorrect+=r.attempts-(r.answerAccepted?1:0);hintsUsed+=r.hintsUsed;opened+=r.opened.length}const investigated=results.filter(x=>x.investigated).length;return Object.freeze({stagesTotal:c.stages.length,stagesPassed:results.length,investigated,guessed:results.length-investigated,attempts,incorrectAttempts:incorrect,hintsUsed,evidenceOpened:opened,completed:r.phase==='completed',mode:r.mode,players:r.players})}
return Object.freeze({VERSION,COOLDOWN,validateCase,newRun,validateRun,openEvidence,toggleProof,check,next,hint,summary,restart:newRun,reset:newRun});
});
