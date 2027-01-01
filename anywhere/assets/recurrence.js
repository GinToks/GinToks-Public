/* GinToks finance calendar — UTC date-only arithmetic, never records real payments. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GTRecurrence=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const DAY=86400000,MIN='1900-01-01',MAX='2199-12-31';
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=MIN&&d<=MAX&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const epoch=d=>Date.parse(d+'T00:00:00Z'),split=d=>d.split('-').map(Number),iso=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10);
const monthDays=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function occurrence(rule,index){
 if(!Number.isSafeInteger(index)||index<0)return null;
 const [y,m,d]=split(rule.start);let out;
 if(rule.frequency==='weekly'){const millis=epoch(rule.start)+DAY*7*index;if(!Number.isFinite(millis)||millis>epoch(MAX))return null;out=new Date(millis).toISOString().slice(0,10);}
 else if(rule.frequency==='monthly'||rule.frequency==='yearly'){
  const pos=y*12+(m-1)+index*(rule.frequency==='yearly'?12:1),yy=Math.floor(pos/12),mm=pos%12+1;if(yy>2199)return null;out=iso(yy,mm,Math.min(d,monthDays(yy,mm)));
 }else return null;
 return validDate(out)&&(!rule.end||out<=rule.end)?out:null;
}
function indexAt(rule,date){
 if(!validDate(date)||date<rule.start)return 0;
 if(rule.frequency==='weekly')return Math.floor((epoch(date)-epoch(rule.start))/(DAY*7));
 const [y,m]=split(date),[yy,mm]=split(rule.start);
 return Math.max(0,Math.floor(((y-yy)*12+m-mm)/(rule.frequency==='yearly'?12:1)));
}
function scheduled(rule,date){return validDate(date)&&date>=rule.start&&occurrence(rule,indexAt(rule,date))===date;}
function rows(rule,start,end,{skipped=false}={}){
 if(!validDate(start)||!validDate(end)||start>end||rule.start>end)return [];
 const results=[],seen=new Set(),exceptions=new Map(rule.exceptions.map(x=>[x.scheduled,x]));
 const add=(date,ex)=>{if(seen.has(date))return;seen.add(date);const cancelled=ex?.status==='skip';const due=ex?.status==='edit'?ex.date:date;if(due<start||due>end||(!skipped&&cancelled))return;
  results.push({ruleId:rule.id,scheduled:date,date:due,title:rule.title,type:rule.type,category:rule.category,currency:rule.currency,amount:ex?.status==='edit'?ex.amount:rule.amount,cancelled,edited:ex?.status==='edit'});
 };
 // Exceptions moved inside the range from a distant scheduled date are considered independently.
 for(const ex of rule.exceptions)add(ex.scheduled,ex);
 for(let i=indexAt(rule,start);;i++){const date=occurrence(rule,i);if(!date||date>end)break;if(date>=start)add(date,exceptions.get(date));}
 return results.sort((a,b)=>a.date.localeCompare(b.date)||a.scheduled.localeCompare(b.scheduled));
}
return {validDate,monthDays,occurrence,indexAt,scheduled,rows};
});
