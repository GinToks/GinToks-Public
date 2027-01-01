/* GinToks Flow: exact minor-unit calculations. No bank access, payments or automatic postings. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GTFlowInsights=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const add=(d,n)=>{const a=new Date(d+'T00:00:00Z');a.setUTCDate(a.getUTCDate()+n);return a.toISOString().slice(0,10)};
const monthEnd=d=>{const [y,m]=d.split('-').map(Number);return new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)};
const sum=(xs,fn=x=>x.amount)=>xs.reduce((n,x)=>n+fn(x),0);
const net=xs=>sum(xs,x=>x.type==='income'?x.amount:-x.amount);
const inRange=(xs,a,b)=>xs.filter(x=>x.date>=a&&x.date<=b);
const byType=(xs,type)=>sum(xs.filter(x=>x.type===type));
function monthly(s,c,m,asOf){return s.ledger.filter(r=>r.currency===c&&r.date.slice(0,7)===m&&r.type==='expense'&&r.date<=asOf)}
function envelopeReport(s,c,m,asOf){
 const spent=monthly(s,c,m,asOf),caps=s.envelopes.filter(r=>r.currency===c&&r.month===m),budget=s.budgets.find(r=>r.currency===c&&r.month===m);
 const rows=caps.map(r=>{const used=sum(spent.filter(x=>x.category===r.category));return {...r,spent:used,remaining:r.limit-used}});
 const assigned=sum(rows,r=>r.limit),totalSpent=sum(spent),assignedSpent=sum(rows,r=>r.spent);
 return {rows,assigned,totalSpent,assignedSpent,unallocatedSpent:totalSpent-assignedSpent,budget:budget?budget.limit:null,unassigned:budget?budget.limit-assigned:null};
}
function spendable(s,c,date,upcoming){
 const m=date.slice(0,7),end=monthEnd(date),days=Number(end.slice(8))-Number(date.slice(8))+1,actualRows=s.ledger.filter(r=>r.currency===c&&r.date<=date),actual=net(actualRows)+(globalThis.GTFlowV14?.openingTotal(s,c,date)||0);
 const expenses=byType(inRange(upcoming.filter(r=>r.currency===c&&!r.cancelled),date,end),'expense'),expectedIncome=byType(inRange(upcoming.filter(r=>r.currency===c&&!r.cancelled),date,end),'income');
 const currentSpent=sum(actualRows.filter(r=>r.date.slice(0,7)===m&&r.type==='expense'));
 const limit=s.budgets.find(r=>r.currency===c&&r.month===m)?.limit??null;
 const reserve=s.reserves.find(r=>r.currency===c&&r.month===m)?.amount??0;
 const cash=actual-expenses-reserve,cap=limit===null?null:limit-currentSpent-expenses,available=Math.max(0,cap===null?cash:Math.min(cash,cap));
 return {hasData:actualRows.length>0||!!globalThis.GTFlowV14?.hasOpening(s,c,date),actual,expenses,expectedIncome,reserve,limit,currentSpent,cap,cash,available,daily:Math.floor(available/days),days,end,shortfall:Math.max(0,-cash,cap===null?0:-cap)};
}
function radar(s,c,date,upcoming){
 const end=add(date,6),actualRows=s.ledger.filter(r=>r.currency===c&&r.date<=date),hasData=actualRows.length>0||!!globalThis.GTFlowV14?.hasOpening(s,c,date),actual=net(actualRows)+(globalThis.GTFlowV14?.openingTotal(s,c,date)||0);
 const entries=inRange(upcoming.filter(r=>r.currency===c&&!r.cancelled),date,end),overdue=s.plans.filter(r=>r.currency===c&&r.date<date);
 let forecast=actual,conservative=actual;
 const days=Array.from({length:7},(_,i)=>{const day=add(date,i),items=entries.filter(x=>x.date===day);const income=byType(items,'income'),expense=byType(items,'expense');forecast+=income-expense;conservative-=expense;return {date:day,income,expense,forecast,conservative,items}});
 return {hasData,actual,end,days,overdueCount:overdue.length,overdueExpense:byType(overdue,'expense'),risk:hasData?days.find(x=>x.conservative<0)?.date??null:null,baseRisk:hasData?days.find(x=>x.forecast<0)?.date??null:null,expense:byType(entries,'expense'),income:byType(entries,'income')};
}
function weekly(s,c,date){
 const start=add(date,-6),prevStart=add(date,-13),prevEnd=add(date,-7),rows=s.ledger.filter(r=>r.currency===c),current=inRange(rows,start,date),previous=inRange(rows,prevStart,prevEnd);
 const totals=xs=>({income:byType(xs,'income'),expense:byType(xs,'expense'),net:net(xs),count:xs.length});
 const categories=[...new Set([...current,...previous].filter(r=>r.type==='expense').map(r=>r.category))].map(category=>{const cur=sum(current.filter(r=>r.type==='expense'&&r.category===category)),prev=sum(previous.filter(r=>r.type==='expense'&&r.category===category));return {category,current:cur,previous:prev,delta:cur-prev}}).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)||a.category.localeCompare(b.category));
 const ids=new Set(s.goals.filter(g=>g.currency===c).map(g=>g.id)),moves=s.contributions.filter(x=>ids.has(x.goalId));const savings=xs=>sum(xs,x=>x.type==='add'?x.amount:-x.amount);
 return {start,end:date,prevStart,prevEnd,current:totals(current),previous:totals(previous),categories,savings:savings(inRange(moves,start,date)),prevSavings:savings(inRange(moves,prevStart,prevEnd))};
}
return {add,monthEnd,spendable,radar,envelopeReport,weekly};
});
