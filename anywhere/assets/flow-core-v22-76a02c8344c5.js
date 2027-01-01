/* Flow v22 local financial tools: integer minor units, no network or bank access. */
(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.GTFlow22=v})(globalThis,function(){
'use strict';
const C=['RUB','USD','EUR','GBP','SGD','CNY','KZT'],cats=['food','transport','housing','shopping','services','fun','travel','salary','other'],MAX=99999999999;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(x),str=(x,l=120)=>typeof x==='string'&&x.length<=l&&!x.includes('\0'),keys=(o,a)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===a.length&&a.every(k=>Object.hasOwn(o,k)),int=(x,lo=0,hi=MAX)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi,date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='1900-01-01'&&x<='2199-12-31'&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x,day=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10),sum=(a,f=x=>x.amount)=>a.reduce((n,x)=>n+f(x),0),net=a=>sum(a,x=>x.type==='income'?x.amount:-x.amount);
const defaults=()=>({flowConfirmations:[],flowCheckpoints:[],flowImports:[],flowSplits:[],flowReviews:[],flowPlanLinks:[]});
function validate(o){
 const cap={flowConfirmations:7,flowCheckpoints:500,flowImports:1000,flowSplits:500,flowReviews:7,flowPlanLinks:500};for(const [k,n] of Object.entries(cap))if(!Array.isArray(o[k])||o[k].length>n)throw Error(k);
 const unique=(list,f)=>{if(new Set(list.map(f)).size!==list.length)throw Error('duplicate')},w=id=>o.wallets.find(w=>w.id===id);
 unique(o.flowConfirmations,x=>x.currency);for(const x of o.flowConfirmations)if(!keys(x,['currency','key'])||!C.includes(x.currency)||!str(x.key,130)||!/^([pr]:[a-zA-Z0-9-]{1,60})(:\d{4}-\d{2}-\d{2})?$/.test(x.key))throw Error('confirmation');
 unique(o.flowCheckpoints,x=>x.walletId+'|'+x.date);for(const x of o.flowCheckpoints)if(!keys(x,['walletId','date','balance'])||!id(x.walletId)||!w(x.walletId)||!date(x.date)||x.date<w(x.walletId).date||!int(x.balance,-MAX))throw Error('checkpoint');
 unique(o.flowImports,x=>x.walletId+'|'+x.key);for(const x of o.flowImports){
  if(!keys(x,['batchId','batchDate','walletId','key','sig','ledgerId','created','snapshot'])||!id(x.batchId)||!date(x.batchDate)||!id(x.walletId)||!w(x.walletId)||!str(x.key,100)||!/^(file|fit):[a-f0-9]{64}(:\d{1,4})?$/.test(x.key)||!/^[a-f0-9]{64}$/.test(x.sig)||!id(x.ledgerId)||typeof x.created!=='boolean')throw Error('import');
  const r=x.snapshot;if(!keys(r,['id','date','type','category','currency','amount','note'])||r.id!==x.ledgerId||!date(r.date)||!['income','expense'].includes(r.type)||!cats.includes(r.category)||w(x.walletId).currency!==r.currency||!int(r.amount,1)||!str(r.note))throw Error('import snapshot');
 }
 unique(o.flowSplits,x=>x.id);for(const r of o.flowSplits)if(!keys(r,['id','date','title','partner','currency','total','mine','payer','settled'])||!id(r.id)||!date(r.date)||!str(r.title,80)||!r.title.trim()||!str(r.partner,60)||!r.partner.trim()||!C.includes(r.currency)||!int(r.total,1)||!int(r.mine,0,r.total)||!['me','partner'].includes(r.payer)||!int(r.settled,0,Math.abs(owed(r))))throw Error('split');
 unique(o.flowReviews,x=>x.currency);for(const x of o.flowReviews)if(!keys(x,['currency','date'])||!date(x.date)||!C.includes(x.currency))throw Error('review');
 unique(o.flowPlanLinks,x=>x.key);unique(o.flowPlanLinks,x=>x.ledgerId);for(const x of o.flowPlanLinks)if(!keys(x,['key','ledgerId','plannedDate','amount','type','currency'])||typeof x.key!=='string'||!/^([pr]:[a-zA-Z0-9-]{1,60})(:\d{4}-\d{2}-\d{2})?$/.test(x.key)||!id(x.ledgerId)||!date(x.plannedDate)||!int(x.amount,1)||!C.includes(x.currency)||!['income','expense'].includes(x.type))throw Error('plan links');
 return true;
}
const account=(s,r)=>s.allocations.find(x=>x.ledgerId===r.id)?.walletId||'default-'+r.currency;
function walletBalance(s,w,d){if(w.date>d)return 0;const cp=(s.flowCheckpoints||[]).filter(x=>x.walletId===w.id&&x.date<=d).sort((a,b)=>b.date.localeCompare(a.date))[0],after=r=>r.date<=d&&(!cp||r.date>cp.date);
 return (cp?cp.balance:w.opening)+net(s.ledger.filter(r=>after(r)&&account(s,r)===w.id))+sum(s.transfers.filter(after),r=>(r.to===w.id?r.amount:0)-(r.from===w.id?r.amount:0));
}
function actual(s,c,d){return sum(s.wallets.filter(w=>w.currency===c),w=>walletBalance(s,w,d))}
function hasData(s,c,d){return s.ledger.some(r=>r.currency===c&&r.date<=d)||s.wallets.some(w=>w.currency===c&&w.date<=d&&(w.opening!==0||(s.flowCheckpoints||[]).some(x=>x.walletId===w.id&&x.date<=d)))}
const keyFor=r=>r.ruleId?'r:'+r.ruleId+':'+r.scheduled:r.debtId?'d:'+r.debtId+':'+r.index:r.id?'p:'+r.id:'';
function linked(s,r,asof){const link=(s.flowPlanLinks||[]).find(x=>x.key===keyFor(r));if(!link||link.plannedDate!==r.date||link.amount!==r.amount||link.type!==r.type||link.currency!==r.currency)return false;const actual=s.ledger.find(x=>x.id===link.ledgerId);return !!actual&&actual.date<=asof&&actual.amount===link.amount&&actual.type===link.type&&actual.currency===link.currency}
function unlinked(s,entries,asof){return entries.filter(r=>!linked(s,r,asof))}
function radar(s,c,start,entries,{days=30,confirmed=null}={}){
 const max=day(start,days-1),all=entries.filter(r=>r.currency===c&&r.date>=start&&r.date<=max&&!r.cancelled),candidate=all.find(r=>r.type==='income'&&keyFor(r)===confirmed),end=candidate?.date||max,commitments=all.filter(r=>r.type==='expense'&&r.date<=end),cash=actual(s,c,start),reserve=s.reserves.find(r=>r.currency===c&&r.month===start.slice(0,7))?.amount||0;
 let remaining=cash,firstShortfall=cash<reserve?start:null,min=cash,minDay=start;const points=[];
 for(let d=start;d<=end;d=day(d,1)){remaining-=sum(commitments.filter(r=>r.date===d));if(remaining<min){min=remaining;minDay=d}if(!firstShortfall&&remaining<reserve)firstShortfall=d;points.push({date:d,balance:remaining})}
 const n=Math.floor((Date.parse(end)-Date.parse(start))/86400000)+1,free=Math.max(0,min-reserve);
 return {cash,reserve,end,confirmed:!!candidate,confirmedAmount:candidate?.amount??null,commitments:sum(commitments),pendingIncome:sum(all.filter(r=>r.type==='income'&&r.date<=end)),min,minDay,shortfall:Math.max(0,reserve-min),firstShortfall,free,daily:Math.floor(free/n),days:n,hasData:hasData(s,c,start),points};
}
function forecast(s,c,start,entries,scenario=null,horizon=60){
 const end=day(start,horizon-1),valid=entries.filter(r=>r.currency===c&&r.date>=start&&!r.cancelled),rows=valid.map(r=>({...r}));
 if(scenario){if(scenario.kind==='delay'){const r=rows.find(x=>x.type==='income'&&keyFor(x)===scenario.key);if(!r)throw Error('income changed');if(!int(scenario.days,1,90))throw Error('delay');r.date=day(r.date,scenario.days)}
 else{if(!date(scenario.date)||scenario.date<start||scenario.date>end||!int(scenario.amount,1))throw Error('scenario');rows.push({type:'expense',date:scenario.date,amount:scenario.amount,currency:c})}}
 const reserve=s.reserves.find(r=>r.currency===c&&r.month===start.slice(0,7))?.amount||0;
 let bal=actual(s,c,start),min=bal,minDate=start,first=bal<0?start:null,belowReserve=bal<reserve?start:null;const points=[];
 for(let d=start;d<=end;d=day(d,1)){bal+=net(rows.filter(x=>x.date===d));if(bal<min){min=bal;minDate=d}if(!first&&bal<0)first=d;if(!belowReserve&&bal<reserve)belowReserve=d;points.push({date:d,balance:bal})}
 return {end,ending:bal,min,minDate,first,belowReserve,points,hasData:hasData(s,c,start)}
}
function share(total,mode,value){if(!int(total,1))throw Error('amount');if(mode==='half')return Math.floor(total/2);if(mode==='percent'){if(!int(value,0,10000))throw Error('percent');return Number((BigInt(total)*BigInt(value)+5000n)/10000n)}if(mode==='fixed'&&int(value,0,total))return value;throw Error('share')}
function owed(r){return r.payer==='me'?r.total-r.mine:-r.mine} // positive = partner owes me
function remaining(r){const x=owed(r);return Math.sign(x)*(Math.abs(x)-r.settled)}
function parseCSV(input,delim){
 if(typeof input!=='string'||input.length>700000||![';',',','\t'].includes(delim))throw Error('file');
 input=input.replace(/^\uFEFF/,'');let rows=[],row=[],field='',q=false,closed=false;
 const push=()=>{row.push(field);field='';closed=false;if(row.length>40)throw Error('columns')},end=()=>{push();if(row.some(s=>s.trim()))rows.push(row);row=[];if(rows.length>501)throw Error('rows')};
 for(let i=0;i<input.length;i++){const ch=input[i];if(q){if(ch==='"'){if(input[i+1]==='"'){field+='"';i++}else{q=false;closed=true}}else field+=ch}
 else if(ch===delim)push();else if(ch==='\r'||ch==='\n'){if(ch==='\r'&&input[i+1]==='\n')i++;end()}else if(ch==='"'&&!field&&!closed)q=true;else{if(closed||ch==='"')throw Error('quotes');field+=ch}if(field.length>20000)throw Error('cell')}
 if(q)throw Error('quote');if(field||row.length)end();if(rows.length<2||rows[0].length<2||rows.some(r=>r.length!==rows[0].length))throw Error('shape');return rows
}
function detectCSV(text){const valid=[';',',','\t'].map(d=>{try{return {d,rows:parseCSV(text,d)}}catch{return null}}).filter(Boolean).sort((a,b)=>b.rows[0].length-a.rows[0].length);if(!valid.length)throw Error('csv');return valid[0]}
function amount(s,decimalSep='.'){
 let x=String(s).trim().replace(/^'(?=[+\-])/,'').replace(/\u00a0|\u202f/g,' ');
 let sign=1;if(x.startsWith('-')){sign=-1;x=x.slice(1)}else if(x.startsWith('+'))x=x.slice(1);
 const sep=decimalSep===','?',':'\\.',group=decimalSep===','?'\\.':'[,]';
 // Strict grouping or ungrouped decimals; don't guess locale or silently truncate.
 if(!new RegExp('^(?:\\d{1,9}|\\d{1,3}(?: '+ '\\d{3}){1,2}|\\d{1,3}(?:'+group+'\\d{3}){1,2})(?:'+sep+'\\d{1,2})?$').test(x))throw Error('amount');
 x=x.replace(/ /g,'').split(decimalSep);let whole=x[0].replace(/[,.]/g,''),part=x[1]||'';const n=Number(whole)*100+Number(part.padEnd(2,'0'));if(!int(n,1))throw Error('amount');return sign*n
}
function parseDate(x,format){x=x.trim();let out=x;if(format==='dmy'){const m=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(x);if(!m)throw Error('date');out=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}else if(format==='mdy'){const m=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(x);if(!m)throw Error('date');out=m[3]+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0')}if(!date(out))throw Error('date');return out}
const clean=(s,n)=>String(s||'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function csvRows(rows,opts){const top=rows[0],ix=k=>opts[k]===undefined||opts[k]===null||opts[k]===''?-1:Number(opts[k]);const d=ix('date'),a=ix('amount'),debit=ix('debit'),credit=ix('credit'),ty=ix('type'),note=ix('note'),cat=ix('category'),currency=ix('currencyColumn'),ref=ix('ref'),used=[d,a,debit,credit,ty,note,cat,currency,ref].filter(x=>x>=0);if(d<0||(a<0&&debit<0&&credit<0)||(a>=0&&(debit>=0||credit>=0))||(a<0&&ty>=0)||used.some(x=>!Number.isInteger(x)||x>=top.length)||new Set(used).size!==used.length)throw Error('columns');
 const optionalAmount=x=>!x.trim()||/^[+-]?0(?:[.,]0{1,2})?$/.test(x.trim())?0:Math.abs(amount(x,opts.decimal));
 return rows.slice(1).map((r,i)=>{let n,type;if(a>=0){n=amount(r[a],opts.decimal);const s=ty===-1?'':r[ty].trim().toLowerCase();type=n<0?'expense':'income';if(s){if(['expense','расход','debit','d','dr'].includes(s))type='expense';else if(['income','доход','credit','c','cr'].includes(s))type='income';else throw Error('row '+(i+2)+' type')}else if(opts.reverse)type=type==='income'?'expense':'income'}else{const out=debit>=0?optionalAmount(r[debit]):0,inc=credit>=0?optionalAmount(r[credit]):0;if((out>0)===(inc>0))throw Error('row '+(i+2)+' debit/credit');n=out||inc;type=out?'expense':'income'}
 const c=currency===-1?opts.currency:r[currency].trim().toUpperCase();if(c!==opts.currency)throw Error('row '+(i+2)+' currency');const category=cat===-1?'':r[cat].trim().toLowerCase();return {date:parseDate(r[d],opts.format),type,category:cats.includes(category)?category:type==='income'?'salary':'other',currency:c,amount:Math.abs(n),note:note===-1?'':clean(r[note],120),ref:ref===-1?'':clean(r[ref],160),line:i+2}})
}

function ofxRows(input,currency){if(typeof input!=='string'||input.length>700000||/<!DOCTYPE|<!ENTITY/i.test(input))throw Error('ofx');const tag=(s,k)=>{const m=new RegExp('<'+k+'(?:\\s[^>]*)?>\\s*([^<\\r\\n]*)','i').exec(s);return m?m[1].trim():''};const records=[...input.matchAll(/<STMTTRN>([\s\S]*?)<\/STMTTRN>/gi)];if(!records.length||records.length>500||[...input.matchAll(/<STMTTRN>/gi)].length!==records.length)throw Error('ofx records');
 const accounts=[...input.matchAll(/<(?:BANKACCTFROM|CCACCTFROM)>/gi)];if(accounts.length>1)throw Error('one account per file');const c=tag(input,'CURDEF').toUpperCase();if(!c||c!==currency)throw Error('currency');return records.map((m,i)=>{const d=tag(m[1],'DTPOSTED'),a=amount(tag(m[1],'TRNAMT'),'.');if(!/^\d{8}/.test(d))throw Error('date');const date=d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6,8);return {date:parseDate(date,'iso'),type:a<0?'expense':'income',currency,category:a<0?'other':'salary',amount:Math.abs(a),note:clean([tag(m[1],'NAME'),tag(m[1],'MEMO')].filter(Boolean).join(' · ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'),120),ref:clean(tag(m[1],'FITID'),160),line:i+1}})}
const signature=r=>JSON.stringify([r.date,r.type,r.currency,r.amount,r.note]),sameRecord=(a,b)=>a&&b&&JSON.stringify([a.id,a.date,a.type,a.category,a.currency,a.amount,a.note])===JSON.stringify([b.id,b.date,b.type,b.category,b.currency,b.amount,b.note]);
async function hash(text){const b=await crypto.subtle.digest('SHA-256',typeof text==='string'?new TextEncoder().encode(text):text);return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')}
async function preview(s,walletId,rows,fileHash,asof){const w=s.wallets.find(w=>w.id===walletId);if(!w||!rows.length||rows.length>500||!/^([a-f0-9]{64})$/.test(fileHash))throw Error('preview');const seen=new Set(),out=[];
 for(const r of rows){if(!date(r.date)||r.date>asof||r.date<w.date||r.currency!==w.currency||!int(r.amount,1)||!cats.includes(r.category)||!['income','expense'].includes(r.type)||!str(r.note)||!str(r.ref,160))throw Error('transaction date or currency');
 const key=r.ref?'fit:'+await hash(r.ref):'file:'+fileHash+':'+r.line,sig=await hash(signature(r));if(seen.has(key))throw Error('duplicate reference in file');seen.add(key);const prior=s.flowImports.find(x=>x.walletId===walletId&&x.key===key),matches=s.ledger.filter(x=>account(s,x)===walletId&&x.date===r.date&&x.type===r.type&&x.currency===r.currency&&x.amount===r.amount);
 out.push({...r,key,sig,status:prior?prior.sig===sig?'duplicate':'conflict':matches.length?'review':'new',matches,choice:prior?'skip':matches.length?'review':'add'});
 }return out
}
function applyImport(s,walletId,rows,batchId,batchDate,uid){const selected=rows.filter(r=>r.choice!=='skip');if(!selected.length)throw Error('no rows selected');if(selected.some(r=>r.status==='duplicate'||r.status==='conflict'||r.choice==='review'))throw Error('resolve rows');if(s.ledger.length+selected.filter(r=>r.choice==='add').length>500||s.flowImports.length+selected.length>1000)throw Error('capacity');const used=new Set();
 for(const r of selected){if(!cats.includes(r.category)||s.flowImports.some(x=>x.walletId===walletId&&x.key===r.key))throw Error('stale preview');let rec,created;
 if(r.choice==='add'){rec={id:uid(),date:r.date,type:r.type,category:r.category,currency:r.currency,amount:r.amount,note:r.note};s.ledger.push(rec);if(!walletId.startsWith('default-'))s.allocations.push({ledgerId:rec.id,walletId});created=true}
 else{rec=s.ledger.find(x=>x.id===r.choice&&account(s,x)===walletId&&x.date===r.date&&x.type===r.type&&x.currency===r.currency&&x.amount===r.amount);if(!rec||used.has(rec.id))throw Error('invalid link');created=false}
 used.add(rec.id);s.flowImports.push({batchId,batchDate,walletId,key:r.key,sig:r.sig,ledgerId:rec.id,created,snapshot:{...rec}})
 }
 return selected.length;
}
function undoImport(s,batchId){const rows=s.flowImports.filter(x=>x.batchId===batchId);if(!rows.length)throw Error('batch');const created=new Set();for(const x of rows.filter(r=>r.created)){const r=s.ledger.find(r=>r.id===x.ledgerId);if(r&&(!sameRecord(r,x.snapshot)||account(s,r)!==x.walletId||s.payments.some(p=>p.ledgerId===r.id)||s.flowImports.some(y=>y.batchId!==batchId&&y.ledgerId===r.id)))throw Error('changed or linked transaction');if(r)created.add(r.id)}
 s.ledger=s.ledger.filter(r=>!created.has(r.id));s.allocations=s.allocations.filter(r=>!created.has(r.ledgerId));s.flowImports=s.flowImports.filter(r=>r.batchId!==batchId);return created.size
}
function parseCapture(hash){if(typeof hash!=='string'||!hash.startsWith('#capture=')||hash.length>1200)return null;try{const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(hash.slice(9).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!(keys(v,['v','title','source'])||keys(v,['v','title','source','ref']))||v.v!==1||v.source!=='worlds'||!str(v.title,100)||!v.title.trim()||/\p{Cc}/u.test(v.title)||v.ref!==undefined&&(!str(v.ref,100)||!/^[\w-]+$/.test(v.ref)))return null;return v}catch{return null}}
return {defaults,validate,walletBalance,actual,hasData,radar,keyFor,linked,unlinked,forecast,share,owed,remaining,parseCSV,detectCSV,amount,parseDate,csvRows,ofxRows,hash,preview,applyImport,undoImport,parseCapture,date,day,net,cats,C,MAX};
});
