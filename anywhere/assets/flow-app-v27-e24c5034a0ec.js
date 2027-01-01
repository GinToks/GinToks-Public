(()=>{
'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

const RU=document.documentElement.lang==='ru',t=(ru,en)=>RU?ru:en,$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const KEY='gintoks-anywhere-v1',CUR=['RUB','USD','EUR','GBP','SGD','CNY','KZT'],LC=['food','transport','housing','shopping','services','fun','travel','salary','other'],TC=['transport','stay','food','sights','shopping','other'],JK=['work','travel','personal','idea'],MAX=99999999999;
const REC=window.GTRecurrence, FLOW=window.GTFlowInsights,V14=window.GTFlowV14;
let financeUI=null,flow22UI=null,flow23UI=null,remindersUI=null;const V22=window.GTFlow22,V23=window.GTFlow23,privacy=window.GTFlowPrivacy;
const V25=window.GTFlow25Core;let flow25UI=null;
const empty=()=>({version:9,...V25.defaults(),...V14.defaults(),...V22.defaults(),...V23.defaults(),ledger:[],budgets:[],trips:[],expenses:[],journals:[],inventory:[],goals:[],contributions:[],plans:[],recurring:[],envelopes:[],reserves:[]});
const clone=o=>JSON.parse(JSON.stringify(o)), plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const dateOk=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='1900-01-01'&&x<='2199-12-31'&&!Number.isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const monthOk=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x)&&x>='1900-01'&&x<='2199-12';
const str=(v,max,min=0)=>typeof v==='string'&&v.length>=min&&v.length<=max&&(min===0||v.trim().length>0)&&!v.includes('\0');
const int=(v,min=0,max=MAX)=>Number.isSafeInteger(v)&&v>=min&&v<=max,id=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(v);
const keys=(o,list)=>plain(o)&&Object.keys(o).length===list.length&&list.every(k=>Object.hasOwn(o,k));
function validate(s){
 // Accept only exact known v1/v2/v3 schemas, preserving all original records and migrating without rewriting on read.
 if(keys(s,['version','ledger','budgets','trips','expenses','journals','inventory'])&&s.version===1)s={...s,version:2,goals:[],contributions:[]};
 if(keys(s,['version','ledger','budgets','trips','expenses','journals','inventory','goals','contributions'])&&s.version===2)s={...s,version:3,plans:[]};
 if(keys(s,['version','ledger','budgets','trips','expenses','journals','inventory','goals','contributions','plans'])&&s.version===3)s={...s,version:4,recurring:[]};
 if(keys(s,['version','ledger','budgets','trips','expenses','journals','inventory','goals','contributions','plans','recurring'])&&s.version===4)s={...s,version:5,envelopes:[],reserves:[]};
 if(keys(s,['version','ledger','budgets','trips','expenses','journals','inventory','goals','contributions','plans','recurring','envelopes','reserves'])&&s.version===5)s=V14.migrate(s);
 const v6fields=['version','ledger','budgets','trips','expenses','journals','inventory','goals','contributions','plans','recurring','envelopes','reserves',...Object.keys(V14.defaults())];if(keys(s,v6fields)&&s.version===6)s={...s,...V22.defaults(),version:7};
 const v7fields=[...v6fields,...Object.keys(V22.defaults())];if(keys(s,v7fields)&&s.version===7)s={...s,...V23.defaults(),version:8};
 const v8fields=[...v7fields,...Object.keys(V23.defaults())];if(keys(s,v8fields)&&s.version===8)s={...s,...V25.defaults(),version:9};
 if(!keys(s,[...v8fields,...Object.keys(V25.defaults())])||s.version!==9)throw Error('schema');
 const groups={ledger:500,budgets:300,trips:100,expenses:500,journals:300,inventory:500,goals:100,contributions:500,plans:500,recurring:100,envelopes:600,reserves:300};
 for(const [k,max] of Object.entries(groups))if(!Array.isArray(s[k])||s[k].length>max)throw Error('length');
 const allIds=new Set(), budgetKeys=new Set(),tripIds=new Set();
 const unique=x=>{if(!id(x)||allIds.has(x))throw Error('id');allIds.add(x)};
 for(const r of s.ledger){if(!keys(r,['id','date','type','category','currency','amount','note'])||!dateOk(r.date)||!['income','expense'].includes(r.type)||!LC.includes(r.category)||!CUR.includes(r.currency)||!int(r.amount,1)||!str(r.note,120))throw Error('ledger');unique(r.id);}
 for(const r of s.budgets){if(!keys(r,['month','currency','limit'])||!monthOk(r.month)||!CUR.includes(r.currency)||!int(r.limit))throw Error('budget');const k=r.month+'|'+r.currency;if(budgetKeys.has(k))throw Error('budget duplicate');budgetKeys.add(k);}
 for(const r of s.trips){if(!keys(r,['id','title','currency','budget'])||!str(r.title,80,1)||!CUR.includes(r.currency)||!int(r.budget))throw Error('trip');unique(r.id);tripIds.add(r.id);}
 for(const r of s.expenses){if(!keys(r,['id','tripId','date','category','amount','note'])||!tripIds.has(r.tripId)||!dateOk(r.date)||!TC.includes(r.category)||!int(r.amount,1)||!str(r.note,120))throw Error('expense');unique(r.id);}
 for(const r of s.journals){if(!keys(r,['id','date','kind','title','body'])||!dateOk(r.date)||!JK.includes(r.kind)||!str(r.title,100,1)||!str(r.body,2000,1))throw Error('journal');unique(r.id);}
 for(const r of s.inventory){if(!keys(r,['id','title','qty','location','note'])||!str(r.title,100,1)||!int(r.qty,1,99999)||!str(r.location,100)||!str(r.note,200))throw Error('inventory');unique(r.id);}
 const goalIds=new Set(),goalSums=new Map();
 for(const r of s.goals){if(!keys(r,['id','title','target','currency','due'])||!str(r.title,80,1)||!int(r.target,1)||!CUR.includes(r.currency)||!(r.due===null||dateOk(r.due)))throw Error('goal');unique(r.id);goalIds.add(r.id);goalSums.set(r.id,0)}
 for(const r of s.contributions){if(!keys(r,['id','goalId','date','type','amount','note'])||!goalIds.has(r.goalId)||!dateOk(r.date)||!['add','remove'].includes(r.type)||!int(r.amount,1)||!str(r.note,120))throw Error('contribution');unique(r.id);goalSums.set(r.goalId,goalSums.get(r.goalId)+(r.type==='add'?r.amount:-r.amount))}
 if([...goalSums.values()].some(n=>!Number.isSafeInteger(n)||n<0))throw Error('goal negative');
 for(const r of s.plans){if(!keys(r,['id','date','type','category','currency','amount','title'])||!dateOk(r.date)||!['income','expense'].includes(r.type)||!LC.includes(r.category)||!CUR.includes(r.currency)||!int(r.amount,1)||!str(r.title,100,1))throw Error('plan');unique(r.id)}
 let exceptionCount=0;
 for(const r of s.recurring){
  if(!keys(r,['id','start','end','frequency','type','category','currency','amount','title','exceptions'])||!dateOk(r.start)||!(r.end===null||dateOk(r.end)&&r.end>=r.start)||!['weekly','monthly','yearly'].includes(r.frequency)||!['income','expense'].includes(r.type)||!LC.includes(r.category)||!CUR.includes(r.currency)||!int(r.amount,1)||!str(r.title,100,1)||!Array.isArray(r.exceptions)||r.exceptions.length>500)throw Error('recurrence');
  unique(r.id);exceptionCount+=r.exceptions.length;const scheduledSeen=new Set(),movedSeen=new Set();
  for(const ex of r.exceptions){
   if(!keys(ex,['scheduled','status','date','amount'])||!dateOk(ex.scheduled)||!REC.scheduled(r,ex.scheduled)||scheduledSeen.has(ex.scheduled)||!['skip','edit'].includes(ex.status))throw Error('exception');
   scheduledSeen.add(ex.scheduled);
   if(ex.status==='skip'){if(ex.date!==null||ex.amount!==null)throw Error('skip');}
   else{if(!dateOk(ex.date)||ex.date<r.start||!int(ex.amount,1)||movedSeen.has(ex.date)||ex.date!==ex.scheduled&&REC.scheduled(r,ex.date))throw Error('override');movedSeen.add(ex.date);}
  }
 }
 if(exceptionCount>2000)throw Error('exception capacity');
 const envelopeKeys=new Set(),reserveKeys=new Set();
 for(const r of s.envelopes){
  if(!keys(r,['month','currency','category','limit'])||!monthOk(r.month)||!CUR.includes(r.currency)||!LC.includes(r.category)||r.category==='salary'||!int(r.limit))throw Error('envelope');
  const k=[r.month,r.currency,r.category].join('|');if(envelopeKeys.has(k))throw Error('envelope duplicate');envelopeKeys.add(k);
 }
 for(const r of s.reserves){
  if(!keys(r,['month','currency','amount'])||!monthOk(r.month)||!CUR.includes(r.currency)||!int(r.amount,1))throw Error('reserve');
  const k=r.month+'|'+r.currency;if(reserveKeys.has(k))throw Error('reserve duplicate');reserveKeys.add(k);
 }
 V14.validate(s);V22.validate(s);V23.validate(s);V25.validate(s);
 if(JSON.stringify(s).length>1700000)throw Error('size');
 return clone(s);
}
function minor(v,allowZero=false){
 const s=String(v).trim().replace(',','.');
 if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(s))throw Error('amount');
 const [a,b='']=s.split('.'),q=Number(a)*100+Number(b.padEnd(2,'0'));
 if(!int(q,allowZero?0:1))throw Error('amount');return q;
}
const decimal=n=>{const sign=n<0?'-':'';n=Math.abs(n);return sign+Math.floor(n/100)+'.'+String(n%100).padStart(2,'0')};
const fmt=(n,c)=>privacy.masked?'•••• '+c:new Intl.NumberFormat(RU?'ru-RU':'en-GB',{style:'currency',currency:c}).format(n/100);
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function uid(){if(crypto.randomUUID)return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
const labels={food:t('Еда','Food'),transport:t('Транспорт','Transport'),housing:t('Дом','Housing'),shopping:t('Покупки','Shopping'),services:t('Услуги','Services'),fun:t('Досуг','Leisure'),salary:t('Доход','Income'),other:t('Другое','Other'),stay:t('Проживание','Accommodation'),sights:t('Впечатления','Activities'),work:t('Работа','Work'),travel:t('Путешествия','Travel'),personal:t('Личное','Personal'),idea:t('Идея','Idea')};
let data=empty(),raw=null,storageUsable=true,corrupt=false;
const renderKeys=new Map();
function updated(name,values){const sig=JSON.stringify(values);if(renderKeys.get(name)===sig)return false;renderKeys.set(name,sig);return true}
const warn=$('#storage-warning'),status=$('#app-status');
function announce(s,err=false){status.textContent=s;status.classList.toggle('error',err);if(!err&&s===t('Сохранено на этом устройстве.','Saved on this device.'))window.GTFlowMotion?.confirm(status)}
function load(){
 try{raw=localStorage.getItem(KEY);if(raw!==null)data=validate(JSON.parse(raw));}
 catch(e){corrupt=raw!==null;storageUsable=false;warn.hidden=false;warn.textContent=t('Не удалось прочитать локальные данные. Записи не будут изменяться, пока ты не восстановишь корректную копию или явно не очистишь их.','Local data could not be read. Records will not be changed until you restore a valid backup or explicitly clear them.');}
}
load();
function commit(next,{replace=false}={}){
 try{
  if(privacy.locked||privacy.masked){announce(t('Сними режим приватности для изменений.','Exit screen privacy mode to edit.'),true);return false;}
  if(!replace&&Array.isArray(next.flowMerchants))next.flowMerchants=next.flowMerchants.filter(x=>next.ledger.some(r=>r.id===x.ledgerId&&r.type==='expense'));
  next=validate(next);
  if(!storageUsable&&!replace){announce(t('Локальное хранилище недоступно. Изменения не сохранены.','Local storage unavailable. Changes were not saved.'),true);return false;}
  const actual=localStorage.getItem(KEY);
  if(actual!==raw&&!replace){
   try{data=actual===null?empty():validate(JSON.parse(actual));raw=actual;resetAll();renderAll();announce(t('Данные изменились в другой вкладке. Повтори действие.','Data changed in another tab. Please retry.'),true);}
   catch{storageUsable=false;warn.hidden=false;warn.textContent=t('Данные в другой вкладке повреждены. Восстанови копию.','Data in another tab is damaged. Restore a backup.');}
   return false;
  }
  const value=JSON.stringify(next);localStorage.setItem(KEY,value);raw=value;data=next;storageUsable=true;corrupt=false;warn.hidden=true;remindersUI?.dataChanged();return true;
 }catch(e){announce(t('Не удалось сохранить: проверь поля, лимиты записей и доступность хранилища.','Save failed: check values, record limits and storage availability.'),true);return false;}
}
function change(fn){const next=clone(data);fn(next);if(!commit(next))return false;renderAll();announce(t('Сохранено на этом устройстве.','Saved on this device.'));return true;}
const forms=['ledger','trip','expense','journal','inventory','goal','contribution','plan','recurring'].map(k=>$('#'+k+'-form'));
const addLabel={ledger:t('Добавить операцию','Add transaction'),trip:t('Создать','Create trip'),expense:t('Добавить расход','Add expense'),journal:t('Сохранить запись','Save entry'),inventory:t('Добавить вещь','Add item'),goal:t('Создать цель','Create goal'),contribution:t('Сохранить движение','Save movement'),plan:t('Добавить в план','Add to plan'),recurring:t('Добавить расписание','Add schedule')};
function saveButton(f,label){const b=f.querySelector('[data-save]');b.textContent=label+' →'}
function resetForm(f,key){f.reset();delete f.dataset.edit;delete f.dataset.context;f.querySelector('.cancel').hidden=true;saveButton(f,addLabel[key]);if(f.elements.date)f.elements.date.value=today();if(key==='trip'||key==='goal'){f.elements.currency.value=RU?'RUB':'USD';f.elements.currency.disabled=false;}if(key==='inventory')f.elements.qty.value='1';if(key==='trip'||key==='expense')f.hidden=true;if(key==='plan')f.elements.date.min=today();if(key==='recurring'){f.elements.start.value=today();f.elements.frequency.value='monthly';}if(key==='ledger')financeUI?.resetWallet();}
function resetAll(){renderKeys.clear();forms.forEach(f=>resetForm(f,f.id.replace('-form','')))}
function editing(f,obj,key,context=''){
 if(key==='ledger'&&financeUI?.locked(obj.id)){announce(t('Операция связана с платежом. Сначала отмени отметку в графике платежей.','Linked installment. Undo payment in the schedule first.'),true);return;}
 const disclosure=f.closest('details');if(disclosure)disclosure.open=true;
 f.dataset.edit=obj.id;if(context)f.dataset.context=context;f.hidden=false;
 for(const el of f.elements)if(el.name&&Object.hasOwn(obj,el.name))el.value=['amount','budget','target'].includes(el.name)?decimal(obj[el.name]):(obj[el.name]??'');
 if(key==='ledger'){financeUI?.editWallet(obj);if(f.elements.merchant)f.elements.merchant.value=data.flowMerchants.find(x=>x.ledgerId===obj.id)?.name||'';}
 f.querySelector('.cancel').hidden=false;saveButton(f,t('Сохранить изменения','Save changes'));if(key==='trip')f.elements.currency.disabled=data.expenses.some(x=>x.tripId===obj.id);if(key==='goal')f.elements.currency.disabled=data.contributions.some(x=>x.goalId===obj.id);
 f.scrollIntoView({block:'nearest'});f.querySelector('input,textarea,select')?.focus({preventScroll:true});announce(t('Редактирование записи.','Editing record.'));
}
resetAll();
for(const f of forms)f.querySelector('.cancel').addEventListener('click',()=>{resetForm(f,f.id.replace('-form',''));announce(t('Редактирование отменено.','Editing cancelled.'))});
const val=(f,k)=>f.elements[k].value, txt=(f,k)=>val(f,k).trim();
const sortDate=(a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id);
function upsert(list,obj){const index=list.findIndex(x=>x.id===obj.id);if(index>=0)list[index]=obj;else list.push(obj)}
function remove(group,id,extra=()=>{},msg=t('Удалить эту запись?','Delete this record?')){
 if(group==='ledger'&&financeUI?.locked(id)){announce(t('Сначала отмени отметку платежа.','Undo the payment first.'),true);return;}if(!confirm(msg))return;if(change(d=>{d[group]=d[group].filter(x=>x.id!==id);if(group==='ledger')d.allocations=d.allocations.filter(x=>x.ledgerId!==id);extra(d)})){forms.filter(f=>f.dataset.edit===id).forEach(f=>resetForm(f,f.id.replace('-form','')));}
}
function num(el,n,c,sign=false){el.textContent=fmt(n,c);el.classList.toggle('negative',n<0);el.classList.toggle('positive',sign&&n>0)}
const blank=msg=>{const p=document.createElement('p');p.className='empty';p.textContent=msg;return p};
function button(label,fn,kind=''){const b=document.createElement('button');b.type='button';b.className='btn ghost '+kind;b.textContent=label;b.addEventListener('click',fn);return b}
function item(list,title,sub,body,amount,editCb,deleteCb,negative=false){
 const article=document.createElement('article');article.className='item';
 const main=document.createElement('div');main.className='item-main';const h=document.createElement('h4');h.textContent=title;main.append(h);
 if(sub){const p=document.createElement('p');p.textContent=sub;main.append(p)}if(body){const p=document.createElement('p');p.textContent=body;main.append(p)}
 const side=document.createElement('div');side.className='item-side';
 if(amount!==null){const p=document.createElement('strong');p.className='item-amount'+(negative?' negative':'');p.textContent=amount;side.append(p)}
 const actions=document.createElement('div');actions.className='item-buttons';actions.append(button(t('Изменить','Edit'),editCb),button(t('Удалить','Delete'),deleteCb,'danger'));side.append(actions);
 article.append(main,side);list.append(article);
}
function setProgress(selector,spent,budget){$(selector).value=budget>0?Math.min(100,spent/budget*100):spent>0?100:0}
const month=$('#ledger-month'),cur=$('#ledger-currency'),lf=$('#ledger-form'),bf=$('#budget-form');
month.value=today().slice(0,7);cur.value=RU?'RUB':'USD';
function currentLedger(){return data.ledger.filter(r=>r.date.slice(0,7)===month.value&&r.currency===cur.value)}
function currentBudget(){return data.budgets.find(r=>r.month===month.value&&r.currency===cur.value)}
function renderBudget(){
 const rows=currentLedger(),c=cur.value; financeUI?.renderBudget();flow22UI?.renderBudget();flow23UI?.renderBudget();renderFlowHome();scheduleCharts();if(!updated('budget',[month.value,c,rows,currentBudget(),data.wallets,data.allocations]))return;const total=rows.filter(r=>r.type==='income').reduce((n,r)=>n+r.amount,0),spent=rows.filter(r=>r.type==='expense').reduce((n,r)=>n+r.amount,0),b=currentBudget();
 num($('#income'),total,c,true);num($('#spent'),spent,c);num($('#balance'),total-spent,c,true);
 if(b){num($('#limit-left'),b.limit-spent,c);setProgress('#budget-progress',spent,b.limit);$('#budget-caption').textContent=t('Расходы от лимита: ','Spent of limit: ')+fmt(spent,c)+' / '+fmt(b.limit,c);bf.elements.amount.value=decimal(b.limit)}
 else{$('#limit-left').textContent='—';$('#limit-left').classList.remove('negative','positive');$('#budget-progress').value=0;$('#budget-caption').textContent=t('Ещё нет лимита на этот месяц и валюту.','No limit set for this month and currency.');bf.elements.amount.value=''}
 $('#budget-remove').disabled=!b;$('#ledger-count').textContent=String(rows.length);
 const recent=$('#recent-list');recent.replaceChildren();if(!rows.length)recent.append(blank(t('Добавь первую операцию.','Add your first transaction.')));
 for(const r of rows.slice().sort(sortDate).slice(0,3)){const row=document.createElement('div');row.className='recent-row';const icon=document.createElement('span');icon.className='activity-icon'+(r.type==='income'?' income':'');icon.textContent=r.type==='income'?'↓':'↑';icon.setAttribute('aria-hidden','true');const title=document.createElement('div');title.className='recent-title';title.textContent=r.note||labels[r.category];const sub=document.createElement('small');sub.textContent=r.date+' · '+labels[r.category];title.append(sub);const amount=document.createElement('strong');amount.className='recent-amount '+(r.type==='income'?'positive':'negative');amount.textContent=(r.type==='income'?'+':'−')+fmt(r.amount,r.currency);row.append(icon,title,amount);recent.append(row)}
 const target=$('#ledger-list');target.replaceChildren();if(!rows.length)target.append(blank(t('Здесь пока нет операций. Добавь первую.','No transactions for this selection yet. Add the first.')));
 for(const r of rows.sort(sortDate)){item(target,r.note||labels[r.category],r.date+' · '+labels[r.category]+' · '+(r.type==='income'?t('Доход','Income'):t('Расход','Expense'))+' · '+(financeUI?.walletTitle(r)||''),'',(r.type==='income'?'+':'−')+fmt(r.amount,r.currency),()=>editing(lf,r,'ledger',r.currency),()=>remove('ledger',r.id),r.type==='expense')}
}
for(const input of [month,cur])input.addEventListener('change',()=>{if(!monthOk(month.value))month.value=today().slice(0,7);resetForm(lf,'ledger');renderBudget();flow25UI?.render()});
bf.addEventListener('submit',e=>{e.preventDefault();try{const limit=minor(val(bf,'amount'),true),m=month.value,c=cur.value;if(!monthOk(m))throw Error();change(d=>{d.budgets=d.budgets.filter(x=>x.month!==m||x.currency!==c);d.budgets.push({month:m,currency:c,limit})})}catch{announce(t('Введи корректный лимит (до двух знаков после точки).','Enter a valid budget limit (up to two decimal places).'),true)}});
$('#budget-remove').addEventListener('click',()=>change(d=>{d.budgets=d.budgets.filter(r=>r.month!==month.value||r.currency!==cur.value)}));
lf.addEventListener('submit',e=>{e.preventDefault();try{
 const r={id:lf.dataset.edit||uid(),date:val(lf,'date'),type:val(lf,'type'),category:val(lf,'category'),currency:lf.dataset.context||cur.value,amount:minor(val(lf,'amount')),note:txt(lf,'note')};
 if(!dateOk(r.date))throw Error('date');
 if(financeUI?.locked(r.id))throw Error('linked');const walletId=financeUI.walletForForm(r);
 if(change(d=>{upsert(d.ledger,r);V14.assign(d,r.id,walletId);d.flowMerchants=d.flowMerchants.filter(x=>x.ledgerId!==r.id);const merchant=txt(lf,'merchant');if(r.type==='expense'&&merchant)d.flowMerchants.push({ledgerId:r.id,name:merchant});})){month.value=r.date.slice(0,7);cur.value=r.currency;resetForm(lf,'ledger');renderBudget()}
 }catch{announce(t('Проверь сумму и дату. Операция должна быть больше нуля.','Check the amount and date. Amount must be positive.'),true)}});
const tf=$('#trip-form'),ef=$('#expense-form'),ts=$('#trip-select');let selectedTrip='';
function getTrip(){return data.trips.find(r=>r.id===selectedTrip)}
function renderTrips(){
 if(!getTrip())selectedTrip=data.trips[0]?.id||'';
 if(!updated('trips',[selectedTrip,data.trips,data.expenses]))return;
 ts.replaceChildren();if(!data.trips.length){const o=document.createElement('option');o.textContent=t('Нет поездок','No trips');o.value='';ts.append(o)}
 for(const r of data.trips){const o=document.createElement('option');o.value=r.id;o.textContent=r.title+' / '+r.currency;ts.append(o)}
 ts.value=selectedTrip;const tr=getTrip();ts.disabled=!tr;$('#trip-edit').disabled=!tr;$('#trip-delete').disabled=!tr;$('#trip-content').hidden=!tr;$('#trip-empty').hidden=!!tr;
 if(!tr)return;
 const rows=data.expenses.filter(r=>r.tripId===tr.id).sort(sortDate),sum=rows.reduce((n,r)=>n+r.amount,0);
 num($('#trip-budget'),tr.budget,tr.currency);num($('#trip-spent'),sum,tr.currency);num($('#trip-left'),tr.budget-sum,tr.currency);
 setProgress('#trip-progress',sum,tr.budget);$('#trip-caption').textContent=t('Валюта поездки: ','Trip currency: ')+tr.currency+' · '+t('Записывай суммы уже в этой валюте.','Record amounts in this currency.');
 $('#expense-count').textContent=String(rows.length);const target=$('#expense-list');target.replaceChildren();
 if(!rows.length)target.append(blank(t('В этой поездке пока нет расходов.','No expenses for this trip yet.')));
 for(const r of rows)item(target,r.note||labels[r.category],r.date+' · '+labels[r.category],'',fmt(r.amount,tr.currency),()=>editing(ef,r,'expense',tr.id),()=>remove('expenses',r.id),true);
}
ts.addEventListener('change',()=>{selectedTrip=ts.value;resetForm(ef,'expense');resetForm(tf,'trip');renderTrips()});
$('#trip-edit').addEventListener('click',()=>{const tr=getTrip();if(tr)editing(tf,tr,'trip')});
$('#trip-delete').addEventListener('click',()=>{const tr=getTrip();if(!tr)return;remove('trips',tr.id,d=>{d.expenses=d.expenses.filter(x=>x.tripId!==tr.id)},t('Удалить поездку и ВСЕ её расходы?','Delete the trip and ALL its expenses?'));resetForm(ef,'expense')});
tf.addEventListener('submit',e=>{e.preventDefault();try{
 const existing=data.trips.find(x=>x.id===tf.dataset.edit);if(!existing)throw Error('archive only');
 const r={id:existing.id,title:txt(tf,'title'),currency:val(tf,'currency'),budget:minor(val(tf,'budget'),true)};
 if(existing&&existing.currency!==r.currency&&data.expenses.some(x=>x.tripId===existing.id))throw Error('currency');
 if(!str(r.title,80,1))throw Error('name');
 if(change(d=>upsert(d.trips,r))){selectedTrip=r.id;resetForm(tf,'trip');resetForm(ef,'expense');renderTrips()}
 }catch{announce(t('Проверь название и сумму. Валюту поездки с расходами изменить нельзя.','Check the title and amount. A trip with expenses cannot change currency.'),true)}});
ef.addEventListener('submit',e=>{e.preventDefault();try{
 const tr=getTrip();if(!tr||!data.expenses.some(x=>x.id===ef.dataset.edit&&x.tripId===tr.id))throw Error('archive only');if(ef.dataset.context&&ef.dataset.context!==tr.id)throw Error('trip');
 const r={id:ef.dataset.edit,tripId:tr.id,date:val(ef,'date'),category:val(ef,'category'),amount:minor(val(ef,'amount')),note:txt(ef,'note')};
 if(!dateOk(r.date))throw Error('date');if(change(d=>upsert(d.expenses,r)))resetForm(ef,'expense')
 }catch{announce(t('Проверь дату, сумму и выбранную поездку.','Check date, amount and selected trip.'),true)}});
const jf=$('#journal-form'),ifm=$('#inventory-form');
function renderJournal(){
 const q=$('#journal-search').value.toLowerCase().trim(),kind=$('#journal-filter').value,list=$('#journal-list');
 if(!updated('journal',[q,kind,data.journals]))return;
 const rows=data.journals.filter(r=>(kind==='all'||r.kind===kind)&&(!q||(r.title+' '+r.body).toLowerCase().includes(q))).sort(sortDate);$('#journal-count').textContent=String(rows.length);list.replaceChildren();
 if(!rows.length)list.append(blank(data.journals.length?t('Нет записей по запросу.','No matching entries.'):t('Начни с первой записи.','Start with your first entry.')));
 for(const r of rows)item(list,r.title,r.date+' · '+labels[r.kind],r.body,null,()=>editing(jf,r,'journal'),()=>remove('journals',r.id));
}
jf.addEventListener('submit',e=>{e.preventDefault();const r={id:jf.dataset.edit||uid(),date:val(jf,'date'),kind:val(jf,'kind'),title:txt(jf,'title'),body:txt(jf,'body')};if(!dateOk(r.date)||!str(r.title,100,1)||!str(r.body,2000,1)){announce(t('Заполни дату, заголовок и содержание.','Enter a date, title and note.'),true);return}if(change(d=>upsert(d.journals,r)))resetForm(jf,'journal')});
$('#journal-search').addEventListener('input',renderJournal);$('#journal-filter').addEventListener('change',renderJournal);
function renderInventory(){
 const q=$('#inventory-search').value.toLowerCase().trim(),list=$('#inventory-list');
 if(!updated('inventory',[q,data.inventory]))return;
 const rows=data.inventory.filter(r=>!q||(r.title+' '+r.location+' '+r.note).toLowerCase().includes(q)).sort((a,b)=>a.title.localeCompare(b.title,RU?'ru':'en'));
 $('#inventory-count').textContent=String(rows.length)+' · '+String(rows.reduce((n,r)=>n+r.qty,0))+' '+t('шт.','units');list.replaceChildren();
 if(!rows.length)list.append(blank(data.inventory.length?t('Нет совпадений.','No matches.'):t('Добавь вещи, которые хочешь учитывать.','Add the belongings you want to track.')));
 for(const r of rows)item(list,r.title,r.location||t('Место не указано','No location'),r.note,'×'+r.qty,()=>editing(ifm,r,'inventory'),()=>remove('inventory',r.id));
}
ifm.addEventListener('submit',e=>{e.preventDefault();const r={id:ifm.dataset.edit||uid(),title:txt(ifm,'title'),qty:Number(val(ifm,'qty')),location:txt(ifm,'location'),note:txt(ifm,'note')};if(!str(r.title,100,1)||!int(r.qty,1,99999)){announce(t('Нужно название и целое положительное количество.','Enter a name and a positive whole quantity.'),true);return}if(change(d=>upsert(d.inventory,r)))resetForm(ifm,'inventory')});
$('#inventory-search').addEventListener('input',renderInventory);
const gf=$('#goal-form'),cf=$('#contribution-form'),goalCurrency=$('#goals-currency');let selectedGoal='';
goalCurrency.value=RU?'RUB':'USD';gf.elements.currency.value=goalCurrency.value;
function goalTotal(goalId){return data.contributions.filter(x=>x.goalId===goalId).reduce((n,r)=>n+(r.type==='add'?r.amount:-r.amount),0)}
function currentGoals(c=goalCurrency.value){return data.goals.filter(x=>x.currency===c)}
function getGoal(){return data.goals.find(x=>x.id===selectedGoal)}
function setGoal(id,open=true){selectedGoal=id;resetForm(cf,'contribution');renderGoals();if(open&&!cf.hidden)cf.scrollIntoView({block:'nearest'});}
function renderGoals(){
 const c=goalCurrency.value,goals=currentGoals(c);if(!updated('goals',[c,selectedGoal,goals,data.contributions]))return;const saved=goals.reduce((n,g)=>n+goalTotal(g.id),0),target=goals.reduce((n,g)=>n+g.target,0);
 num($('#goal-saved'),saved,c,true);num($('#goal-target'),target,c);num($('#goal-left'),goals.reduce((n,g)=>n+Math.max(0,g.target-goalTotal(g.id)),0),c);
 $('#goal-count').textContent=String(goals.length);const list=$('#goal-list');list.replaceChildren();
 if(!goals.length)list.append(blank(t('Создай первую цель в этой валюте.','Create your first goal in this currency.')));
 for(const g of goals){
 const n=goalTotal(g.id),percent=Math.min(100,n/g.target*100),card=document.createElement('article');card.className='goal-card';card.dataset.id=g.id;
 const header=document.createElement('div');header.className='goal-header';const h=document.createElement('h4');h.textContent=g.title;const badge=document.createElement('span');badge.className='goal-badge';badge.textContent=n>=g.target?t('Достигнута','Reached'):Math.floor(percent)+'%';header.append(h,badge);
 const values=document.createElement('p');values.className='goal-values';values.textContent=fmt(n,g.currency)+' / '+fmt(g.target,g.currency);
 const progress=document.createElement('progress');progress.max=100;progress.value=percent;progress.setAttribute('aria-label',g.title+' '+Math.floor(percent)+'%');
 const desc=document.createElement('p');desc.className='muted';desc.textContent=t('Осталось: ','Remaining: ')+fmt(Math.max(0,g.target-n),g.currency)+(g.due?' · '+t('Цель к ','Target date: ')+g.due:'');
 const actions=document.createElement('div');actions.className='goal-actions';actions.append(button(t('Пополнить','Deposit'),()=>{setGoal(g.id);cf.elements.type.value='add'}),button(t('Снять','Withdraw'),()=>{setGoal(g.id);cf.elements.type.value='remove'}),button(t('История','History'),()=>setGoal(g.id)),button(t('Изменить','Edit'),()=>editing(gf,g,'goal')),button(t('Удалить','Delete'),()=>{if(!confirm(t('Удалить цель и всю историю накоплений?','Delete this goal and all its savings history?')))return;if(change(d=>{d.goals=d.goals.filter(x=>x.id!==g.id);d.contributions=d.contributions.filter(x=>x.goalId!==g.id)})){if(selectedGoal===g.id)selectedGoal='';if(gf.dataset.edit===g.id)resetForm(gf,'goal');renderGoals()}},'danger'));card.append(header,values,progress,desc,actions);list.append(card);
 }
 const g=getGoal();const show=!!g&&g.currency===c;cf.hidden=!show;$('#contribution-history').hidden=!show;
 if(!show){selectedGoal='';return}
 $('#contribution-title').textContent=g.title+' / '+g.currency+' · '+fmt(goalTotal(g.id),g.currency);
 const rows=data.contributions.filter(x=>x.goalId===g.id).sort(sortDate),history=$('#contribution-list');history.replaceChildren();$('#contribution-count').textContent=String(rows.length);
 if(!rows.length)history.append(blank(t('Движений пока нет.','No savings movements yet.')));
 for(const r of rows)item(history,r.note|| (r.type==='add'?t('Пополнение','Contribution'):t('Снятие','Withdrawal')),r.date+' · '+(r.type==='add'?t('Пополнение','Contribution'):t('Снятие','Withdrawal')),'',(r.type==='add'?'+':'−')+fmt(r.amount,g.currency),()=>editing(cf,r,'contribution',g.id),()=>remove('contributions',r.id),r.type==='remove');
}
goalCurrency.addEventListener('change',()=>{selectedGoal='';resetForm(gf,'goal');gf.elements.currency.value=goalCurrency.value;resetForm(cf,'contribution');renderGoals()});
gf.addEventListener('submit',e=>{e.preventDefault();try{
 const existing=data.goals.find(x=>x.id===gf.dataset.edit),g={id:existing?.id||uid(),title:txt(gf,'title'),target:minor(val(gf,'target')),currency:val(gf,'currency'),due:val(gf,'due')||null};
 if(!str(g.title,80,1)||g.due!==null&&!dateOk(g.due)||!CUR.includes(g.currency)||existing&&existing.currency!==g.currency&&data.contributions.some(x=>x.goalId===existing.id))throw Error();
 if(change(d=>upsert(d.goals,g))){goalCurrency.value=g.currency;resetForm(gf,'goal');gf.elements.currency.value=g.currency;selectedGoal=g.id;resetForm(cf,'contribution');renderGoals()}
 }catch{announce(t('Проверь название, дату и положительную сумму. Валюту цели с движениями менять нельзя.','Check title, date and positive amount. Currency cannot change after movements.'),true)}});
cf.addEventListener('submit',e=>{e.preventDefault();try{
 const g=getGoal();if(!g||cf.dataset.context&&cf.dataset.context!==g.id)throw Error();
 const r={id:cf.dataset.edit||uid(),goalId:g.id,date:val(cf,'date'),type:val(cf,'type'),amount:minor(val(cf,'amount')),note:txt(cf,'note')};
 if(!dateOk(r.date)||!['add','remove'].includes(r.type))throw Error();
 const before=data.contributions.find(x=>x.id===r.id);const adjustment=(r.type==='add'?r.amount:-r.amount)-(before?(before.type==='add'?before.amount:-before.amount):0);
 if(goalTotal(g.id)+adjustment<0){announce(t('Нельзя снять больше, чем накоплено.','Cannot withdraw more than saved.'),true);return}
 if(change(d=>upsert(d.contributions,r)))resetForm(cf,'contribution');
 }catch{announce(t('Проверь дату и положительную сумму.','Check date and positive amount.'),true)}});
$('#contribution-close').addEventListener('click',()=>{selectedGoal='';resetForm(cf,'contribution');renderGoals()});
const COLORS=['#ff4d2d','#487b70','#7c87a9','#d0a348','#74946e','#b17d52','#796d8b','#818c88','#cc7444','#6f7578'];
const chartToken=name=>getComputedStyle(document.documentElement).getPropertyValue('--'+name).trim();
let charts={},chartSignature='',chartQueued=false,chartLoad=null,chartRetryAt=0;
function loadCharts(){
 if(window.Chart)return Promise.resolve(true);
 if(chartLoad)return chartLoad;
 if(Date.now()<chartRetryAt)return Promise.resolve(false);
 chartLoad=new Promise(resolve=>{
  const script=document.createElement('script');script.async=true;script.src='/anywhere/assets/chart.umd.min.31afbecadaef.js';script.integrity='sha256-Ma++ytrvbaie3wI99ADgiz37RN0JnFfnEdXmnExzF4Q=';
  const finish=ok=>{clearTimeout(timer);script.onload=null;script.onerror=null;if(!ok){script.remove();chartRetryAt=Date.now()+5000}resolve(ok)};
  const timer=setTimeout(()=>finish(false),15000);
  script.onload=()=>finish(!!window.Chart);script.onerror=()=>finish(false);document.head.append(script);
 }).finally(()=>{chartLoad=null});
 return chartLoad;
}
function chartWaiting(id,message){const canvas=$('#chart-'+id),empty=$('#chart-'+id+'-empty');canvas.hidden=true;empty.hidden=false;$('#chart-'+id+'-readout').textContent=message}
window.addEventListener('online',()=>{chartRetryAt=0;if(!$('#budget').hidden)scheduleCharts();if(!$('#planner').hidden)schedulePlannerChart()});
function monthDays(m){const [y,n]=m.split('-').map(Number);return new Date(Date.UTC(y,n,0)).getUTCDate()}
const shortFmt=(v,c)=>new Intl.NumberFormat(RU?'ru-RU':'en-GB',{notation:'compact',maximumFractionDigits:1}).format(v)+' '+c;
function chartState(id,hasData,defaultText){
 const canvas=$('#chart-'+id),empty=$('#chart-'+id+'-empty'),readout=$('#chart-'+id+'-readout');canvas.hidden=!hasData;empty.hidden=hasData;readout.textContent=defaultText;
 if(!hasData&&charts[id]){charts[id].destroy();delete charts[id]}
 return canvas;
}
function makeChart(id,type,dataSet,options,defaultText,hasData=true){
 const cn=chartState(id,hasData,defaultText);if(!hasData)return;
 const opts={responsive:true,maintainAspectRatio:false,animation:false,resizeDelay:100,devicePixelRatio:Math.min(window.devicePixelRatio||1,2),events:['mousemove','mouseout','click','touchstart','touchmove'],interaction:{intersect:false,mode:'nearest'},plugins:{legend:{display:false},tooltip:{displayColors:true,caretPadding:6,padding:10,backgroundColor:'#17191c',titleColor:'#f5f0e8',bodyColor:'#f5f0e8'}},...options};
 const existing=charts[id];
 if(existing&&existing.config.type===type){try{existing.data=dataSet;existing.options=opts;existing.update('none');return}catch{existing.destroy();delete charts[id]}}
 else if(existing){existing.destroy();delete charts[id]}
 charts[id]=new window.Chart(cn,{type,data:dataSet,options:opts});
}
async function renderCharts(){
 if($('#budget').hidden||$('#home-view').hidden)return;
 const m=month.value,c=cur.value,rows=currentLedger(),goals=currentGoals(c),contrib=data.contributions.filter(x=>goals.some(g=>g.id===x.goalId));
 const signature=JSON.stringify([document.documentElement.dataset.flowTheme,m,c,rows,goals,contrib]);
 if(signature===chartSignature)return;
 if((rows.length||goals.length)&&!window.Chart){
  const ids=['flow','category','balance','goals'];for(const id of ids)chartWaiting(id,t('Загрузка графиков…','Loading charts…'));
  const ready=await loadCharts();
  if($('#budget').hidden||$('#home-view').hidden)return;
  if(ready){scheduleCharts();return}
  $('#chart-unavailable').hidden=false;for(const id of ids)chartState(id,false,t('График недоступен.','Chart unavailable.'));return;
 }
 chartSignature=signature;$('#chart-unavailable').hidden=true;
 const days=Array.from({length:monthDays(m)},(_,i)=>String(i+1).padStart(2,'0')),income=days.map(day=>rows.filter(r=>r.date===m+'-'+day&&r.type==='income').reduce((n,r)=>n+r.amount,0)),expense=days.map(day=>rows.filter(r=>r.date===m+'-'+day&&r.type==='expense').reduce((n,r)=>n+r.amount,0));
 const acc=[];let total=0;days.forEach((_,i)=>{total+=income[i]-expense[i];acc.push(total)});
 const paid=expense.reduce((n,v)=>n+v,0),earned=income.reduce((n,v)=>n+v,0);
 const scales={x:{grid:{display:false},ticks:{font:{size:10},color:chartToken('muted'),maxTicksLimit:8}},y:{beginAtZero:true,grid:{color:chartToken('chart-grid')},ticks:{font:{size:10},color:chartToken('muted'),maxTicksLimit:5,callback:v=>shortFmt(v,c)}}};
 const tooltipOpts={displayColors:true,padding:11,backgroundColor:'#17191c',titleColor:'#f5f0e8',bodyColor:'#f5f0e8',callbacks:{label:item=>item.dataset.label+': '+fmt(Math.round(item.raw*100),c)}};
 const setReadout=(id,fn)=>(event,elements,chart)=>{if(!elements.length)return;const x=elements[0],readout=$('#chart-'+id+'-readout'),message=fn(x.datasetIndex,x.index);if(readout.textContent!==message)readout.textContent=message;};
 const flowSummary=t('Доходы: ','Income: ')+fmt(earned,c)+' · '+t('Расходы: ','Expenses: ')+fmt(paid,c);
 makeChart('flow','bar',{labels:days,datasets:[{label:t('Доходы','Income'),data:income.map(x=>x/100),backgroundColor:chartToken('chart-income'),borderRadius:3,maxBarThickness:17},{label:t('Расходы','Expenses'),data:expense.map(x=>x/100),backgroundColor:chartToken('chart-expense'),borderRadius:3,maxBarThickness:17}]},{scales,interaction:{mode:'index',intersect:false},onHover:setReadout('flow',(_,i)=>m+'-'+days[i]+' · '+t('Доходы: ','Income: ')+fmt(income[i],c)+' · '+t('Расходы: ','Expenses: ')+fmt(expense[i],c)),onClick:setReadout('flow',(_,i)=>m+'-'+days[i]+' · '+t('Доходы: ','Income: ')+fmt(income[i],c)+' · '+t('Расходы: ','Expenses: ')+fmt(expense[i],c)),plugins:{legend:{display:true,position:'top',labels:{usePointStyle:true,boxWidth:9,font:{size:11},color:chartToken('ink')}},tooltip:tooltipOpts}},flowSummary,rows.length>0);
 const breakdown=LC.map((k,i)=>({category:k,sum:rows.filter(r=>r.type==='expense'&&r.category===k).reduce((n,r)=>n+r.amount,0),color:COLORS[i]})).filter(x=>x.sum>0).sort((a,b)=>b.sum-a.sum);
 const catLabels=breakdown.map(x=>labels[x.category]),catAmounts=breakdown.map(x=>x.sum/100),catColors=breakdown.map(x=>x.color);
 const catSummary=t('Всего расходов: ','Total spent: ')+fmt(paid,c);
 function catDetail(_,i){const r=breakdown[i];return labels[r.category]+': '+fmt(r.sum,c)+' · '+Math.round(r.sum/paid*100)+'%'}
 makeChart('category','doughnut',{labels:catLabels,datasets:[{label:t('Расходы','Expenses'),data:catAmounts,backgroundColor:catColors,borderColor:chartToken('chart-paper'),borderWidth:3,hoverOffset:4}]},{cutout:'65%',interaction:{intersect:true,mode:'nearest'},onHover:setReadout('category',catDetail),onClick:setReadout('category',catDetail),plugins:{legend:{display:false},tooltip:{...tooltipOpts,callbacks:{label:item=>catDetail(0,item.dataIndex)}}}},catSummary,breakdown.length>0);
 const categoryList=$('#category-breakdown');categoryList.replaceChildren();
 for(const [i,r] of breakdown.entries()){const btn=document.createElement('button');btn.type='button';btn.className='category-row';const label=document.createElement('span'),amount=document.createElement('strong'),swatch=document.createElement('i');label.className='category-label';swatch.className='category-swatch cat-color-'+LC.indexOf(r.category);swatch.setAttribute('aria-hidden','true');label.append(swatch,document.createTextNode(labels[r.category]));amount.textContent=fmt(r.sum,c)+' · '+Math.round(r.sum/paid*100)+'%';btn.append(label,amount);btn.addEventListener('click',()=>{$('#chart-category-readout').textContent=catDetail(0,i);const chart=charts.category;chart?.setActiveElements([{datasetIndex:0,index:i}]);chart?.tooltip?.setActiveElements([{datasetIndex:0,index:i}],{x:chart.width/2,y:chart.height/2});chart?.update('none')});categoryList.append(btn)}
 const balanceSummary=t('Итог месяца: ','Monthly net: ')+fmt(total,c);
 const balanceDetail=(_,i)=>m+'-'+days[i]+' · '+t('Баланс: ','Net balance: ')+fmt(acc[i],c);
 makeChart('balance','line',{labels:days,datasets:[{label:t('Баланс','Net balance'),data:acc.map(x=>x/100),borderColor:chartToken('chart-income'),backgroundColor:chartToken('chart-fill'),fill:true,tension:.26,borderWidth:2,pointRadius:2,pointHoverRadius:5}]},{scales:{...scales,y:{...scales.y,beginAtZero:true}},interaction:{mode:'index',intersect:false},onHover:setReadout('balance',balanceDetail),onClick:setReadout('balance',balanceDetail),plugins:{legend:{display:false},tooltip:tooltipOpts}},balanceSummary,rows.length>0);
 const allSaved=goals.map(g=>goalTotal(g.id)),allRemaining=goals.map((g,i)=>Math.max(0,g.target-allSaved[i])),goalRows=goals.slice(0,8),saved=allSaved.slice(0,8),remaining=allRemaining.slice(0,8),goalSummary=t('Накоплено: ','Saved: ')+fmt(allSaved.reduce((x,v)=>x+v,0),c)+' · '+t('Осталось: ','Remaining: ')+fmt(allRemaining.reduce((x,v)=>x+v,0),c)+(goals.length>8?' · '+t('График: первые 8 из ','Chart: first 8 of ')+goals.length:''),goalDetail=(_,i)=>goalRows[i].title+': '+fmt(saved[i],c)+' / '+fmt(goalRows[i].target,c);
 const shortGoals=goalRows.map(g=>g.title.length>20?g.title.slice(0,19)+'…':g.title);
 makeChart('goals','bar',{labels:shortGoals,datasets:[{label:t('Накоплено','Saved'),data:saved.map(x=>x/100),backgroundColor:chartToken('chart-income'),borderRadius:4,maxBarThickness:26},{label:t('Осталось','Remaining'),data:remaining.map(x=>x/100),backgroundColor:chartToken('chart-remain'),borderRadius:4,maxBarThickness:26}]},{indexAxis:'y',scales:{x:{grid:{color:chartToken('chart-grid')},stacked:true,ticks:{font:{size:10},color:chartToken('muted'),maxTicksLimit:5,callback:v=>shortFmt(v,c)}},y:{stacked:true,grid:{display:false},ticks:{font:{size:10},color:chartToken('muted')}}},interaction:{mode:'index',intersect:false},onHover:setReadout('goals',goalDetail),onClick:setReadout('goals',goalDetail),plugins:{legend:{display:true,position:'top',labels:{usePointStyle:true,boxWidth:9,font:{size:11},color:chartToken('ink')}},tooltip:{...tooltipOpts,callbacks:{title:items=>goalRows[items[0].dataIndex]?.title||'',label:item=>item.dataset.label+': '+fmt(Math.round(item.raw*100),c)}}}},goalSummary,goals.length>0);
}
function scheduleCharts(){if(chartQueued)return;chartQueued=true;requestAnimationFrame(()=>{chartQueued=false;renderCharts().catch(e=>{$('#chart-unavailable').hidden=false;console.warn('Charts unavailable',e?.name)})})}
const pf=$('#plan-form'),pc=$('#plan-currency'),ph=$('#plan-horizon'),wf=$('#whatif-form');
pc.value=RU?'RUB':'USD';ph.value='30';let scenarioExpense=null,plannerSignature='',plannerQueued=false;
function plusDays(d,n){const dt=new Date(d+'T00:00:00Z');dt.setUTCDate(dt.getUTCDate()+n);return dt.toISOString().slice(0,10)}
function horizon(){return ['30','60','90'].includes(ph.value)?Number(ph.value):30}
function endDate(){return plusDays(today(),horizon()-1)}
function currentPlans(c=pc.value){return data.plans.filter(r=>r.currency===c)}
function computeForecast(){
 const currency=pc.value,start=today(),end=endDate(),dates=Array.from({length:horizon()},(_,i)=>plusDays(start,i));
 const actual=V14.openingTotal(data,currency,start)+data.ledger.filter(r=>r.currency===currency&&r.date<=start).reduce((n,r)=>n+(r.type==='income'?r.amount:-r.amount),0);
 const upcoming=flowUpcoming(currency,start,end);
 const moves=new Map();for(const r of upcoming)moves.set(r.date,(moves.get(r.date)||0)+(r.type==='income'?r.amount:-r.amount));
 let amount=actual;const baseLine=dates.map(day=>amount+=moves.get(day)||0);
 const active=scenarioExpense&&scenarioExpense.currency===currency&&scenarioExpense.date>=start&&scenarioExpense.date<=end?scenarioExpense:null;
 const alternative=active?baseLine.map((n,i)=>n-(dates[i]>=active.date?active.amount:0)):null;
 return {currency,start,end,dates,actual,baseLine,alternative,active,upcoming:upcoming.length}
}
function forecastNumbers(f){
 num($('#plan-current'),f.actual,f.currency,true);num($('#plan-ending'),f.baseLine.at(-1),f.currency,true);num($('#plan-min'),Math.min(f.actual,...f.baseLine),f.currency,true);
 if(f.alternative)num($('#plan-scenario'),f.alternative.at(-1),f.currency,true);else{$('#plan-scenario').textContent='—';$('#plan-scenario').classList.remove('negative','positive')}
 $('#forecast-period').textContent=f.start+' → '+f.end+' · '+String(f.upcoming)+' '+t(gtPluralRU(String(f.upcoming),"запись в горизонте","записи в горизонте","записей в горизонте"),'entries in horizon');
 wf.elements.date.min=f.start;wf.elements.date.max=f.end;wf.elements.date.value=dateOk(wf.elements.date.value)&&wf.elements.date.value>=f.start&&wf.elements.date.value<=f.end?wf.elements.date.value:f.start;
 $('#whatif-status').textContent=f.active?t('Сценарий: расход ','What-if: expense ')+fmt(f.active.amount,f.currency)+' · '+f.active.date+' · '+t('разница в конце: ','ending difference: ')+'−'+fmt(f.active.amount,f.currency):t('Сценарий не задан.','No active what-if.');
}
function renderPlanner(){
 financeUI?.renderPlan();flow22UI?.renderPlan();flow23UI?.renderPlan();renderFlowRadar();schedulePlannerChart();if(!updated('planner',[today(),pc.value,ph.value,scenarioExpense,data.ledger,data.plans,data.recurring,data.wallets,data.debts,data.payments,data.flowCheckpoints,data.flowPlanLinks])){renderCalendar();return}
 const f=computeForecast(),rows=currentPlans(f.currency).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 forecastNumbers(f);const list=$('#plan-list');list.replaceChildren();$('#plan-count').textContent=String(rows.length);
 if(!rows.length)list.append(blank(t('Добавь плановый доход или расход.','Add a planned income or expense.')));
 for(const r of rows){const suffix=r.date<f.start?t(' · Просрочено, не учитывается',' · Overdue, excluded'):r.date>f.end?t(' · За горизонтом',' · Outside horizon'):t(' · В прогнозе',' · In forecast');
 item(list,r.title,r.date+' · '+labels[r.category]+' · '+(r.type==='income'?t('Доход','Income'):t('Расход','Expense'))+suffix,'',(r.type==='income'?'+':'−')+fmt(r.amount,r.currency),()=>editing(pf,r,'plan',r.currency),()=>remove('plans',r.id),r.type==='expense');
 }
 renderCalendar();renderRecurring();
}
async function renderPlannerChart(){
 if($('#planner').hidden)return;
 const f=computeForecast(),sig=JSON.stringify([document.documentElement.dataset.flowTheme,f.currency,f.dates,f.actual,f.baseLine,f.alternative]);
 if(sig===plannerSignature)return;
 if(!window.Chart){chartWaiting('planner',t('Загрузка графика…','Loading chart…'));const ready=await loadCharts();if($('#planner').hidden)return;if(ready){schedulePlannerChart();return}chartState('planner',false,t('График недоступен.','Chart unavailable.'));return}
 plannerSignature=sig;
 const label0=t('Базовый прогноз','Base forecast'),label1=t('Что если','What-if');
 const datasets=[{label:label0,data:f.baseLine.map(v=>v/100),borderColor:chartToken('chart-income'),backgroundColor:chartToken('chart-fill'),fill:true,tension:.12,borderWidth:2,pointRadius:1.5,pointHoverRadius:4}];
 if(f.alternative)datasets.push({label:label1,data:f.alternative.map(v=>v/100),borderColor:chartToken('chart-expense'),backgroundColor:chartToken('chart-expense'),borderDash:[5,5],fill:false,tension:.12,borderWidth:2,pointRadius:1.5,pointHoverRadius:4});
 const tip=(i)=>f.dates[i]+' · '+label0+': '+fmt(f.baseLine[i],f.currency)+(f.alternative?' · '+label1+': '+fmt(f.alternative[i],f.currency):'');
 const selectDay=(event,els)=>{if(els.length){const out=$('#chart-planner-readout'),v=tip(els[0].index);if(out.textContent!==v)out.textContent=v}};
 makeChart('planner','line',{labels:f.dates.map(d=>d.slice(5)),datasets},{interaction:{mode:'index',intersect:false},onHover:selectDay,onClick:selectDay,scales:{x:{ticks:{font:{size:10},color:chartToken('muted'),maxTicksLimit:8},grid:{display:false}},y:{ticks:{font:{size:10},color:chartToken('muted'),maxTicksLimit:5,callback:v=>shortFmt(v,f.currency)},grid:{color:chartToken('chart-grid')}}},plugins:{legend:{display:true,position:'top',labels:{usePointStyle:true,boxWidth:9,font:{size:11},color:chartToken('ink')}},tooltip:{displayColors:true,padding:10,backgroundColor:'#17191c',titleColor:'#f5f0e8',bodyColor:'#f5f0e8',callbacks:{title:items=>f.dates[items[0].dataIndex],label:item=>item.dataset.label+': '+fmt(Math.round(item.raw*100),f.currency)}}}},tip(f.dates.length-1),true);
}
function schedulePlannerChart(){if(plannerQueued)return;plannerQueued=true;requestAnimationFrame(()=>{plannerQueued=false;renderPlannerChart().catch(()=>chartState('planner',false,t('Не удалось построить график.','Could not display forecast.')))})}
pc.addEventListener('change',()=>{resetForm(pf,'plan');resetForm(rf,'recurring');closeOccurrence();scenarioExpense=null;wf.reset();renderPlanner()});
ph.addEventListener('change',()=>{const f=computeForecast();if(scenarioExpense&&!f.active)scenarioExpense=null;renderPlanner()});
pf.addEventListener('submit',e=>{e.preventDefault();try{
 const r={id:pf.dataset.edit||uid(),date:val(pf,'date'),type:val(pf,'type'),category:val(pf,'category'),currency:pf.dataset.context||pc.value,amount:minor(val(pf,'amount')),title:txt(pf,'title')};
 if(!dateOk(r.date)||r.date<today()||!str(r.title,100,1))throw Error('date');
 if(change(d=>upsert(d.plans,r))){resetForm(pf,'plan');renderPlanner()}
 }catch{announce(t('Укажи название, положительную сумму и дату не раньше сегодня.','Enter title, positive amount and date not before today.'),true)}});
wf.addEventListener('submit',e=>{e.preventDefault();try{
 const date=val(wf,'date'),amount=minor(val(wf,'amount'));if(!dateOk(date)||date<today()||date>endDate())throw Error();
 scenarioExpense={date,amount,currency:pc.value};renderPlanner();announce(t('Сценарий рассчитан. Записи бюджета не изменены.','What-if calculated. Budget records unchanged.'));
 }catch{announce(t('Введи положительную сумму и дату в пределах горизонта.','Enter positive amount and a date within the horizon.'),true)}});
$('#whatif-clear').addEventListener('click',()=>{scenarioExpense=null;wf.reset();renderPlanner();announce(t('Сценарий сброшен.','What-if cleared.'))});

let journeyDraft=null;
const journeyFile=$('#journeys-import-file'),journeyPreview=$('#journeys-import-preview'),journeySummary=$('#journeys-import-summary'),journeyBreakdown=$('#journeys-import-breakdown'),journeyConfirm=$('#journeys-import-confirm');
function validateJourneyDraft(raw){
 if(!keys(raw,['version','kind','entries'])||raw.version!==1||raw.kind!=='gintoks-journeys-finance-plan'||!Array.isArray(raw.entries)||raw.entries.length>500)throw Error('journey schema');
 const seen=new Set(),rows=[];
 for(const r of raw.entries){
  if(!keys(r,['id','date','type','category','currency','amount','title'])||!id(r.id)||!r.id.startsWith('journey-')||seen.has(r.id)||!dateOk(r.date)||r.type!=='expense'||!LC.includes(r.category)||r.category==='salary'||!CUR.includes(r.currency)||!int(r.amount,1)||!str(r.title,100,1))throw Error('journey entry');
  seen.add(r.id);rows.push(clone(r));
 }
 return rows;
}
function assessJourney(rows){
 const existing=new Map(data.plans.map(r=>[r.id,r])),otherIds=new Set([data.ledger,data.trips,data.expenses,data.journals,data.inventory,data.goals,data.contributions,data.recurring].flat().map(x=>x.id));
 const fresh=[],skipped=[];
 for(const r of rows){
  if(otherIds.has(r.id))throw Error('ID collision');
  const old=existing.get(r.id);if(!old){fresh.push(r);continue}
  // Stable IDs are idempotent only for exactly equal records. Do not silently overwrite an edited row.
  if(Object.keys(r).some(k=>r[k]!==old[k]))throw Error('ID conflict');
  skipped.push(r);
 }
 if(data.plans.length+fresh.length>500)throw Error('plan capacity');
 validate({...data,plans:[...data.plans,...fresh]});
 return {fresh,skipped,overdue:fresh.filter(r=>r.date<today()).length};
}
function resetJourney(){journeyDraft=null;journeyPreview.hidden=true;journeyConfirm.disabled=false}
function showJourney(rows){
 const {fresh,skipped,overdue}=assessJourney(rows),m=new Map();for(const r of fresh)m.set(r.currency,(m.get(r.currency)||0)+r.amount);
 journeyDraft=rows;journeyPreview.hidden=false;journeyConfirm.disabled=fresh.length===0;
 journeySummary.textContent=t('Новых: ','New: ')+fresh.length+' · '+t('Совпадающих: ','Identical existing: ')+skipped.length+' · '+t('Всего: ','Total: ')+rows.length;
 journeyBreakdown.textContent=(m.size?[...m.entries()].map(([c,n])=>fmt(n,c)).join(' · '):t('Нет новых расходов.','No new expenses.'))+(overdue?' · '+t('Просрочено (не войдёт в прогноз): ','Overdue (excluded from forecast): ')+overdue:'');
}
$('#journeys-import-button').addEventListener('click',()=>journeyFile.click());
journeyFile.addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';resetJourney();if(!file)return;
 try{if(file.size>300000)throw Error('size');const rows=validateJourneyDraft(JSON.parse(await file.text()));showJourney(rows);announce(t('Черновик проверен. Подтверди добавление, фактические данные не изменятся.','Draft validated. Confirm append; actual transactions will not change.'));}
 catch{resetJourney();announce(t('Черновик Journeys не добавлен: неверный формат, конфликт идентификатора или превышен лимит записей. Данные не изменены.','Journeys draft rejected: invalid format, ID conflict or plan capacity exceeded. Data unchanged.'),true)}
});
$('#journeys-import-cancel').addEventListener('click',()=>{resetJourney();announce(t('Импорт отменён.','Import cancelled.'))});
journeyConfirm.addEventListener('click',()=>{
 if(!journeyDraft)return;
 try{
  const {fresh}=assessJourney(journeyDraft);if(!fresh.length){resetJourney();announce(t('Новых записей нет.','No new entries.'));return;}
  if(!confirm(t('Добавить '+fresh.length+' '+gtPluralRU(fresh.length,"плановый расход","плановых расхода","плановых расходов")+'? Фактический бюджет и прежние планы не изменятся.','Append '+fresh.length+' planned expenses? Actuals and existing plans remain unchanged.')))return;
  if(change(d=>{d.plans.push(...fresh)})){resetJourney();pc.value=fresh[0].currency;renderPlanner();announce(t('Добавлено плановых расходов: ','Planned expenses appended: ')+fresh.length);}
 }catch{resetJourney();announce(t('Невозможно добавить черновик: данные изменились или возник конфликт идентификаторов.','Cannot append draft: data changed or IDs conflict.'),true)}
});

function renderAll(){const render={budget:renderBudget,goals:renderGoals,planner:renderPlanner,trips:renderTrips,journal:renderJournal,inventory:renderInventory,settings:()=>flow22UI?.renderSettings()}[currentTab];render?.();flow25UI?.render()}

function csvCell(v){
 let s=String(v);
 // Prevent spreadsheet formula interpretation, including controls and leading spaces.
 if(/^\s*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
function download(name,text,type){if(privacy.locked||privacy.masked)return;const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function csv(name,headers,rows){if(privacy.locked||privacy.masked)return;download(name+'-'+today()+'.csv','\uFEFF'+[headers,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8');announce(t('Экспорт сформирован.','Export created.'))}
$('#ledger-export').addEventListener('click',()=>csv('anywhere-ledger',['date','type','category','currency','amount','note'],currentLedger().map(r=>[r.date,r.type,r.category,r.currency,decimal(r.amount),r.note])));
$('#trips-export').addEventListener('click',()=>{const rows=data.trips.flatMap(tr=>{const exp=data.expenses.filter(x=>x.tripId===tr.id);return exp.length?exp.map(r=>[tr.title,tr.currency,decimal(tr.budget),r.date,r.category,decimal(r.amount),r.note]):[[tr.title,tr.currency,decimal(tr.budget),'','','','']]});csv('anywhere-trips',['trip','currency','budget','date','category','amount','note'],rows)});
$('#goals-export').addEventListener('click',()=>csv('anywhere-goals',['goal','currency','target','due','date','type','amount','note'],data.goals.flatMap(g=>{const rows=data.contributions.filter(x=>x.goalId===g.id);return rows.length?rows.map(r=>[g.title,g.currency,decimal(g.target),g.due||'',r.date,r.type,decimal(r.amount),r.note]):[[g.title,g.currency,decimal(g.target),g.due||'','','','','']]})));
$('#planner-export').addEventListener('click',()=>csv('anywhere-plans',['date','type','category','currency','amount','title'],currentPlans().map(r=>[r.date,r.type,r.category,r.currency,decimal(r.amount),r.title])));
$('#journal-export').addEventListener('click',()=>csv('anywhere-journal',['date','category','title','note'],data.journals.map(r=>[r.date,r.kind,r.title,r.body])));
$('#inventory-export').addEventListener('click',()=>csv('anywhere-inventory',['name','quantity','location','note'],data.inventory.map(r=>[r.title,r.qty,r.location,r.note])));
$('#backup-export').addEventListener('click',()=>{if(privacy.locked||privacy.masked)return;if(corrupt){announce(t('Невозможно создать копию повреждённых данных.','Cannot create a valid backup of damaged data.'),true);return}download('gintoks-anywhere-backup-'+today()+'.json',JSON.stringify(data),'application/json');announce(t('Резервная копия сформирована.','Backup created.'))});
$('#backup-import-button').addEventListener('click',()=>$('#backup-import').click());
$('#backup-import').addEventListener('change',async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
 try{if(file.size>4000000)throw Error('size');const restored=validate(JSON.parse(await file.text()));const count=restored.ledger.length+restored.expenses.length+restored.journals.length+restored.inventory.length+restored.plans.length+restored.recurring.length+restored.envelopes.length+restored.reserves.length;
 if(!confirm(t('Копия проверена: '+count+' '+gtPluralRU(count,"запись","записи","записей")+'. Заменить все локальные данные?','Backup validated: '+count+' entries. Replace all local data?')))return;
 if(commit(restored,{replace:true})){flow22UI?.resetTransient();resetAll();selectedTrip='';selectedGoal='';scenarioExpense=null;closeOccurrence();resetJourney();renderAll();announce(t('Резервная копия восстановлена.','Backup restored.'))}
 }catch{announce(t('Неверная копия: проверь формат, содержимое и размер файла (до 4 МБ). Данные не изменены.','Invalid backup: check format, content and size (up to 4 MB). Data unchanged.'),true)}
});
$('#clear-data').addEventListener('click',()=>{if(confirm(t('Удалить ВСЕ финансовые и прежние записи с этого устройства? Действие необратимо без резервной копии.','Delete ALL finance and previous tool records on this device? This cannot be undone without a backup.'))&&commit(empty(),{replace:true})){flow22UI?.resetTransient();resetAll();selectedTrip='';selectedGoal='';scenarioExpense=null;closeOccurrence();resetJourney();renderAll();announce(t('Личные данные очищены.','Personal data cleared.'))}});
window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;try{raw=localStorage.getItem(KEY);data=raw===null?empty():validate(JSON.parse(raw));storageUsable=true;corrupt=false;warn.hidden=true;flow22UI?.resetTransient();resetAll();closeOccurrence();renderAll();remindersUI?.dataChanged();announce(t('Данные обновились в другой вкладке.','Data updated in another tab.'))}catch{storageUsable=false;corrupt=true;warn.hidden=false;warn.textContent=t('Данные повреждены. Восстанови корректную копию.','Data damaged. Restore a valid backup.')}});
let currentTab='budget',currentView='budget';
function activateTab(){
 const hash=location.hash.slice(1),keys=['budget','goals','planner','trips','journal','inventory'],archive=['trips','journal','inventory'],settings=['settings','appearance','unified-link','family','backup','offline','install','notifications'];
 if(keys.includes(hash)){currentTab=hash;currentView=archive.includes(hash)?'settings':hash;}
 else if(['ledger-form','transactions','ledger-list'].includes(hash)){currentTab='budget';currentView='transactions';}
 else if(settings.includes(hash)){currentTab='settings';currentView='settings';}
 else if(!hash||hash==='apps'){currentTab='budget';currentView='budget';}
 const key=currentTab;
 for(const p of $$('[data-panel]'))p.hidden=p.dataset.panel!==key;
 $('#settings').hidden=key!=='settings';
 $('#home-view').hidden=currentView!=='budget';
 $('#transactions-view').hidden=currentView!=='transactions';
 for(const a of $$('.tool-nav a'))a.setAttribute('aria-current',String((a.dataset.tool||a.dataset.shell)===currentView));
 window.GTFlowMotion?.navigate(currentView);
 for(const a of $$('.legacy-links [data-tool]'))a.setAttribute('aria-current',String(a.dataset.tool===key));
 if(archive.includes(key))$('.legacy-nav').open=true;
 $('#budget .page-head h2').textContent=currentView==='transactions'?t('Мои операции','My activity'):t('Мои финансы','My finances');
 renderAll();if(key==='budget'&&currentView==='budget')for(const id of ['flow','category','balance','goals'])charts[id]?.resize();if(key==='planner')charts.planner?.resize();
 if(['budget','goals','planner','transactions','settings','trips','journal','inventory'].includes(hash))window.scrollTo({top:0,behavior:'instant'});
 if(hash==='ledger-form')requestAnimationFrame(()=>{$('#ledger-form').scrollIntoView({block:'start'});lf.elements.amount.focus({preventScroll:true})});
 if(['appearance','unified-link','family','backup','offline','notifications'].includes(hash))requestAnimationFrame(()=>document.getElementById(hash).scrollIntoView({block:'start'}));
}
// The family service is separately verified by the owner before this public link is populated.
const family=$('#family'),FAMILY_URL=family.dataset.familyUrl||null;
if(FAMILY_URL){try{const u=new URL(FAMILY_URL);if(u.protocol==='https:'&&u.username===''&&u.password===''){const link=$('#family-link');link.href=u.href;link.hidden=false;$('#family-status').textContent=t('Для совместных расходов требуется интернет.','Shared expenses require an internet connection.')}}catch{}}

// Local recurring schedules and due-date calendar. Never mutates the actual ledger.
const rf=$('#recurring-form'),of=$('#occurrence-form'),cm=$('#calendar-month');
const frequencies={weekly:t('Еженедельно','Weekly'),monthly:t('Ежемесячно','Monthly'),yearly:t('Ежегодно','Yearly')};
let calDay=today();cm.value=calDay.slice(0,7);
function recurringRows(currency,start,end,skipped=false){
 return data.recurring.filter(r=>r.currency===currency).flatMap(r=>REC.rows(r,start,end,{skipped}));
}
function closeOccurrence(){of.hidden=true;of.reset();delete of.dataset.rule;delete of.dataset.scheduled;}
function setException(ruleId,scheduled,value){
 const rule=data.recurring.find(r=>r.id===ruleId);if(!rule||!REC.scheduled(rule,scheduled))return;
 const next=value?{scheduled,...value}:null;
 if(change(d=>{const r=d.recurring.find(r=>r.id===ruleId);r.exceptions=r.exceptions.filter(x=>x.scheduled!==scheduled);if(next)r.exceptions.push(next);})){closeOccurrence();return true;}return false;
}
function editOccurrence(r){
 closeOccurrence();of.hidden=false;of.dataset.rule=r.ruleId;of.dataset.scheduled=r.scheduled;
 of.elements.date.value=r.date;of.elements.date.min=data.recurring.find(x=>x.id===r.ruleId).start;of.elements.date.max='2199-12-31';of.elements.amount.value=decimal(r.amount);
 $('#occurrence-label').textContent=r.title+' · '+t('Исходный срок: ','Scheduled: ')+r.scheduled;of.scrollIntoView({block:'nearest'});of.elements.date.focus({preventScroll:true});
}
of.addEventListener('submit',e=>{e.preventDefault();try{
 const rule=data.recurring.find(r=>r.id===of.dataset.rule),scheduled=of.dataset.scheduled,date=val(of,'date'),amount=minor(val(of,'amount'));
 if(!rule||!REC.scheduled(rule,scheduled)||!dateOk(date)||date<rule.start)throw Error('invalid');
 if(date!==scheduled&&REC.scheduled(rule,date)||rule.exceptions.some(x=>x.scheduled!==scheduled&&x.status==='edit'&&x.date===date)){announce(t('Другой срок этого расписания уже приходится на эту дату. Выбери другую дату.','Another occurrence of this schedule already falls on that date. Choose another date.'),true);return;}
 if(setException(rule.id,scheduled,date===scheduled&&amount===rule.amount?null:{status:'edit',date,amount})){calDay=date;cm.value=date.slice(0,7);renderCalendar();}
 }catch{announce(t('Проверь новую дату и положительную сумму.','Check the new date and positive amount.'),true);}});
$('#occurrence-cancel').addEventListener('click',closeOccurrence);
function renderRecurring(){
 if(!updated('recurring',[pc.value,data.recurring]))return;
 const list=$('#recurring-list'),rows=data.recurring.filter(r=>r.currency===pc.value).sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));list.replaceChildren();$('#recurring-count').textContent=String(rows.length);
 if(!rows.length)list.append(blank(t('Нет регулярных платежей в этой валюте.','No recurring transactions in this currency.')));
 for(const r of rows){
  const details=frequencies[r.frequency]+' · '+r.start+' → '+(r.end||t('без окончания','no end date'))+' · '+labels[r.category]+' · '+(r.type==='expense'?t('Расход','Expense'):t('Доход','Income'))+' · '+r.exceptions.length+' '+t(gtPluralRU(r.exceptions.length,"исключение","исключения","исключений"),'exceptions');
  item(list,r.title,details,'',(r.type==='income'?'+':'−')+fmt(r.amount,r.currency),()=>{$('#recurring-section').open=true;editing(rf,r,'recurring',r.currency);},()=>{remove('recurring',r.id,()=>{},t('Удалить расписание и его исключения? Записанные операции не изменятся.','Delete this schedule and its exceptions? Recorded transactions remain unchanged.'));if(!data.recurring.some(x=>x.id===r.id))closeOccurrence()},r.type==='expense');
 }
}
rf.addEventListener('submit',e=>{e.preventDefault();try{
 const old=data.recurring.find(r=>r.id===rf.dataset.edit),r={id:old?.id||uid(),start:val(rf,'start'),end:val(rf,'end')||null,frequency:val(rf,'frequency'),type:val(rf,'type'),category:val(rf,'category'),currency:rf.dataset.context||pc.value,amount:minor(val(rf,'amount')),title:txt(rf,'title'),exceptions:old?.exceptions||[]};
 if(!dateOk(r.start)||r.end&&(!dateOk(r.end)||r.end<r.start)||!str(r.title,100,1))throw Error('invalid');
 if(old&&old.exceptions.length&&(r.start!==old.start||r.frequency!==old.frequency||r.end!==old.end)){if(!confirm(t('Изменение сроков расписания удалит все индивидуальные переносы и пропуски этого расписания. Продолжить?','Changing schedule dates removes all individual edits and skips for this schedule. Continue?')))return;r.exceptions=[];}
 if(change(d=>upsert(d.recurring,r))){resetForm(rf,'recurring');closeOccurrence();if(!old){calDay=r.start;cm.value=r.start.slice(0,7);}renderPlanner();}
 }catch{announce(t('Укажи название, положительную сумму и корректные даты.','Enter title, positive amount and valid dates.'),true);}});
function monthShift(offset){const [y,m]=cm.value.split('-').map(Number),d=new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7);if(monthOk(d)){cm.value=d;calDay=d+'-01';closeOccurrence();renderCalendar();}}
function rowsForMonth(){
 const m=cm.value,c=pc.value,[y,n]=m.split('-').map(Number),start=m+'-01',end=m+'-'+String(REC.monthDays(y,n)).padStart(2,'0');
 return {start,end,length:REC.monthDays(y,n),rows:[...data.ledger.filter(r=>r.currency===c&&r.date>=start&&r.date<=end).map(r=>({...r,title:r.note||labels[r.category],kind:'actual'})),...currentPlans(c).filter(r=>r.date>=start&&r.date<=end).map(r=>({...r,kind:'plan'})),...recurringRows(c,start,end,true).map(r=>({...r,kind:'recurring'})),...V14.debtRows(data,c,start,end).map(r=>({...r,kind:'debt'}))]};
}
function calendarEntry(r){
 const article=document.createElement('article');article.className='item cal-item';article.dataset.kind=r.kind;if(r.cancelled)article.classList.add('cal-skipped');
 const main=document.createElement('div');main.className='item-main';const h=document.createElement('h4');h.textContent=r.title;main.append(h);
 const p=document.createElement('p'),actual=r.kind==='actual';
 const kind=actual?t('Записано','Recorded'):r.kind==='plan'?t('Разовый план','One-time plan'):r.kind==='debt'?t('Платёж по графику','Installment due'):t('Регулярный срок','Recurring due date');
 p.textContent=kind+' · '+labels[r.category] +(r.cancelled?' · '+t('Пропущено','Skipped'):!actual&&r.date<today()?' · '+t('Просрочено','Overdue'):'')+(r.edited?' · '+t('Исходная дата: ','Original date: ')+r.scheduled:'');main.append(p);
 const side=document.createElement('div');side.className='item-side';const amount=document.createElement('strong');amount.className='item-amount'+(r.type==='expense'?' negative':'');amount.textContent=(r.type==='income'?'+':'−')+fmt(r.amount,r.currency);side.append(amount);
 if(r.kind==='recurring'){
  const actions=document.createElement('div');actions.className='item-buttons';
  if(r.cancelled)actions.append(button(t('Вернуть срок','Restore occurrence'),()=>setException(r.ruleId,r.scheduled,null)));
  else{actions.append(button(t('Изменить срок','Edit occurrence'),()=>editOccurrence(r)),button(t('Пропустить','Skip'),()=>{if(confirm(r.edited?t('Пропустить этот срок и убрать индивидуальный перенос? Запись останется на исходной дате как пропущенная.','Skip this occurrence and remove its individual edit? It will remain marked skipped on the original date.'):t('Исключить именно этот срок из прогноза?','Exclude only this occurrence from the forecast?')))setException(r.ruleId,r.scheduled,{status:'skip',date:null,amount:null});}));if(r.edited)actions.append(button(t('Вернуть исходный','Reset occurrence'),()=>setException(r.ruleId,r.scheduled,null)))}
  side.append(actions);
 }else if(r.kind==='plan'){const actions=document.createElement('div');actions.className='item-buttons';actions.append(button(t('Изменить план','Edit plan'),()=>editing(pf,r,'plan',r.currency)));side.append(actions);}
 article.append(main,side);return article;
}
function renderCalendar(){
 if(!monthOk(cm.value))cm.value=today().slice(0,7);
 if(calDay.slice(0,7)!==cm.value)calDay=cm.value+'-01';
 if(!updated('calendar',[today(),cm.value,calDay,pc.value,data.ledger,data.plans,data.recurring,data.debts,data.payments]))return;
 $('#calendar-prev').disabled=cm.value==='1900-01';$('#calendar-next').disabled=cm.value==='2199-12';
 const grid=$('#calendar-grid'),list=$('#calendar-day-items');grid.replaceChildren();list.replaceChildren();const {start,length,rows}=rowsForMonth();
 const weekdayNames=RU?['Пн','Вт','Ср','Чт','Пт','Сб','Вс']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 for(const w of weekdayNames){const h=document.createElement('span');h.className='calendar-weekday';h.textContent=w;grid.append(h);}
 const offset=(new Date(start+'T00:00:00Z').getUTCDay()+6)%7;
 for(let i=0;i<offset;i++){const div=document.createElement('span');div.className='calendar-spacer';grid.append(div);}
 for(let n=1;n<=length;n++){
  const date=cm.value+'-'+String(n).padStart(2,'0'),here=rows.filter(r=>r.date===date&&!r.cancelled);
  const el=document.createElement('button');el.type='button';el.className='calendar-cell';el.dataset.date=date;el.setAttribute('aria-pressed',String(date===calDay));el.classList.toggle('today',date===today());
  const num=document.createElement('strong');num.textContent=String(n);el.append(num);
  const marks=document.createElement('span');marks.className='calendar-marks';
  for(const key of ['income','expense','fact']){if(here.some(r=>key==='fact'?r.kind==='actual':r.kind!=='actual'&&r.type===key)){const mark=document.createElement('i');mark.className='cal-'+key;mark.setAttribute('aria-hidden','true');marks.append(mark)}}
  el.append(marks);el.setAttribute('aria-label',date+' · '+here.length+' '+t(gtPluralRU(here.length,"запись","записи","записей"),'entries'));el.addEventListener('click',()=>{calDay=date;closeOccurrence();renderCalendar();grid.querySelector('[data-date="'+date+'"]')?.focus({preventScroll:true})});grid.append(el);
 }
 const onDay=rows.filter(r=>r.date===calDay);$('#calendar-day-title').textContent=new Intl.DateTimeFormat(RU?'ru-RU':'en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(calDay+'T00:00:00Z'));
 $('#calendar-add').disabled=calDay<today();if(!onDay.length)list.append(blank(t('На этот день записей нет.','No entries on this day.')));
 for(const r of onDay)list.append(calendarEntry(r));
}
cm.addEventListener('change',()=>{if(monthOk(cm.value)){calDay=cm.value+'-01';closeOccurrence();renderCalendar()}});
$('#calendar-prev').addEventListener('click',()=>monthShift(-1));$('#calendar-next').addEventListener('click',()=>monthShift(1));$('#calendar-today').addEventListener('click',()=>{calDay=today();cm.value=calDay.slice(0,7);closeOccurrence();renderCalendar()});
$('#calendar-export').addEventListener('click',()=>csv('anywhere-calendar-'+cm.value,['date','kind','status','scheduled','type','category','currency','amount','title'],rowsForMonth().rows.sort((a,b)=>a.date.localeCompare(b.date)).map(r=>[r.date,r.kind,r.cancelled?'skipped':r.kind==='actual'?'recorded':r.date<today()?'overdue':'planned',r.scheduled||r.date,r.type,r.category,r.currency,decimal(r.amount),r.title])));
$('#calendar-add').addEventListener('click',()=>{if(calDay<today())return;resetForm(pf,'plan');const det=pf.closest('details');if(det)det.open=true;pf.elements.date.value=calDay;pf.scrollIntoView({block:'nearest'});pf.elements.title.focus({preventScroll:true})});

// Finance 8: view-only estimates and explicitly edited scoped caps. All amounts are minor units.
const flowReserve=$('#reserve-form'),flowEnvelope=$('#envelope-form');
function rawUpcoming(c,start,end){return [...data.plans.filter(r=>r.currency===c&&r.date>=start&&r.date<=end),...recurringRows(c,start,end),...V14.debtRows(data,c,start,end)]}
function flowUpcoming(c,start,end){return V22.unlinked(data,rawUpcoming(c,start,end),today())}
function flowValue(id,value,c,sign=false){const el=$('#'+id);if(value===null){el.textContent='—';el.classList.remove('positive','negative')}else num(el,value,c,sign)}
function flowHomeSignature(c,m){return [today(),c,m,data.ledger,data.budgets,data.plans,data.recurring,data.envelopes,data.reserves,data.goals,data.contributions,data.wallets,data.debts,data.payments,data.flowCheckpoints,data.flowPlanLinks]}
function flowRow(title,small,amount,c,extra){
 const row=document.createElement('div');row.className='insight-row';
 const left=document.createElement('div');const a=document.createElement('strong');a.textContent=title;left.append(a);
 if(small){const b=document.createElement('small');b.textContent=small;left.append(b)}
 const right=document.createElement('div');const v=document.createElement('strong');v.textContent=fmt(amount,c);v.className=amount<0?'negative':'';right.append(v);
 if(extra)right.append(extra);row.append(left,right);return row;
}
function renderFlowHome(){
 const c=cur.value,m=month.value;if(!updated('flow-home',flowHomeSignature(c,m)))return;
 const date=today(),end=FLOW.monthEnd(date),f=FLOW.spendable(data,c,date,flowUpcoming(c,date,end));
 $('#free-date').textContent=date;flowValue('free-daily',f.hasData?f.daily:null,c);flowValue('free-total',f.hasData?f.available:null,c);
 flowValue('free-actual',f.hasData?f.actual:null,c,true);flowValue('free-upcoming',f.expenses,c);flowValue('free-reserved',f.reserve,c);flowValue('free-cap',f.cap,c);
 $('#free-days').textContent=String(f.days);
 const summary=$('#free-summary');summary.classList.toggle('negative',f.hasData&&f.shortfall>0);
 summary.textContent=!f.hasData?t('Добавь начальный остаток или фактические операции: пока ориентир недоступен.','Record an opening balance or actual transactions: estimate not available yet.'):f.shortfall>0?t('По указанным записям не хватает ','Recorded data indicates a shortfall of ')+fmt(f.shortfall,c)+t('. Проверь план и лимит.','. Review your plan and limit.'):t('Остаток на счетах по сегодня: ','Account balance through today: ')+fmt(f.actual,c)+t('. Ориентир до ','. Estimate through ')+f.end+'.';
 const context=date.slice(0,7)+'|'+c,inp=flowReserve.elements.amount;
 if(flowReserve.dataset.context!==context||document.activeElement!==inp&&!flowReserve.dataset.dirty){inp.value=f.reserve?decimal(f.reserve):'';flowReserve.dataset.context=context;delete flowReserve.dataset.dirty}
 $('#reserve-clear').disabled=!f.reserve;
 renderEnvelope(c,m);
 renderWeekly(c,date);
}
function renderEnvelope(c,m){
 const e=FLOW.envelopeReport(data,c,m,today());$('#envelope-period').textContent=m+' · '+c;
 flowValue('envelope-allocated',e.assigned,c);flowValue('envelope-unassigned',e.unassigned,c);
 $('#envelope-summary').textContent=t('Расходы по конвертам: ','Spent in envelopes: ')+fmt(e.assignedSpent,c)+' · '+t('Без конверта: ','Outside envelopes: ')+fmt(e.unallocatedSpent,c)+(e.budget===null?t(' · Общий лимит не задан.',' · No overall budget set.'):e.unassigned<0?t(' · Распределено больше общего лимита.',' · Allocated above total budget.'):'');
 const box=$('#envelope-list');box.replaceChildren();if(!e.rows.length)box.append(blank(t('Задай первый конверт для выбранного месяца.','Set the first envelope for the selected month.')));
 for(const r of e.rows.sort((a,b)=>LC.indexOf(a.category)-LC.indexOf(b.category))){
  const row=document.createElement('article');row.className='envelope-row';row.dataset.category=r.category;
  const header=document.createElement('div');header.className='envelope-head';const title=document.createElement('strong');title.textContent=labels[r.category];const status=document.createElement('span');status.className=r.remaining<0?'negative':'positive';status.textContent=(r.remaining<0?t('Перерасход ','Over by '):t('Осталось ','Left '))+fmt(Math.abs(r.remaining),c);header.append(title,status);
  const progress=document.createElement('progress');progress.max=100;progress.value=r.limit>0?Math.min(100,r.spent/r.limit*100):(r.spent>0?100:0);progress.setAttribute('aria-label',labels[r.category]);if(r.remaining<0)progress.className='over';
  const foot=document.createElement('div');foot.className='envelope-foot';const val=document.createElement('small');val.textContent=fmt(r.spent,c)+' / '+fmt(r.limit,c);
  const buttons=document.createElement('div');buttons.className='envelope-actions';buttons.append(button(t('Изменить','Edit'),()=>{flowEnvelope.closest('details').open=true;flowEnvelope.elements.category.value=r.category;flowEnvelope.elements.limit.value=decimal(r.limit);flowEnvelope.elements.limit.focus({preventScroll:true});flowEnvelope.scrollIntoView({block:'nearest'})}),button(t('Удалить','Delete'),()=>{if(confirm(t('Удалить лимит этой категории? Операции останутся.','Remove this category cap? Transactions stay intact.')))change(d=>{d.envelopes=d.envelopes.filter(x=>!(x.currency===c&&x.month===m&&x.category===r.category))})},'danger'));foot.append(val,buttons);row.append(header,progress,foot);box.append(row)
 }
 const context=m+'|'+c;if(flowEnvelope.dataset.context!==context){flowEnvelope.reset();flowEnvelope.dataset.context=context}
}
function flowPeriod(el,start,end){const short=d=>RU?d.slice(8)+'.'+d.slice(5,7):d.slice(5);el.title=start+' — '+end;el.setAttribute('aria-label',el.title);el.textContent=start.slice(0,4)===end.slice(0,4)?short(start)+' – '+short(end):start+' – '+end;}
function renderWeekly(c,date){
 const w=FLOW.weekly(data,c,date);flowPeriod($('#week-period'),w.start,w.end);
 flowValue('week-income',w.current.income,c);flowValue('week-expense',w.current.expense,c);flowValue('week-net',w.current.net,c,true);flowValue('week-change',w.current.expense-w.previous.expense,c);$('#week-change').classList.remove('negative','positive');
 $('#week-summary').textContent=w.current.count===0?t('За последние 7 дней нет записанных операций.','No recorded transactions in the last seven days.'):t('Записано операций: ','Recorded transactions: ')+w.current.count+t(' · Предыдущие 7 дней: ',' · Prior seven days: ')+w.previous.count;
 $('#week-compare').textContent=t('Предыдущий период: ','Previous period: ')+w.prevStart+' — '+w.prevEnd+' · '+t('Доходы ','Income ')+fmt(w.previous.income,c)+' · '+t('Расходы ','Expenses ')+fmt(w.previous.expense,c)+' · '+t('Итог ','Net ')+fmt(w.previous.net,c);
 $('#week-savings').textContent=t('Движение накоплений (отдельно от бюджета): ','Savings movement (separate from budget): ')+fmt(w.savings,c)+' · '+t('Предыдущий период: ','Previous period: ')+fmt(w.prevSavings,c);
 const box=$('#week-category');box.replaceChildren();if(!w.categories.length)box.append(blank(t('Нет записанных расходов в обоих периодах.','No recorded expenses in either period.')));
 for(const r of w.categories)box.append(flowRow(labels[r.category],fmt(r.current,c)+' / '+fmt(r.previous,c),r.delta,c));
}
function renderFlowRadar(){
 const c=pc.value,date=today(),end=FLOW.add(date,6);if(!updated('flow-radar',[date,c,data.ledger,data.plans,data.recurring,data.wallets,data.debts,data.payments,data.flowCheckpoints,data.flowPlanLinks]))return;
 const r=FLOW.radar(data,c,date,flowUpcoming(c,date,end));flowPeriod($('#radar-period'),date,r.end);
 flowValue('radar-expense',r.expense,c);flowValue('radar-income',r.income,c);
 const status=$('#radar-status');status.classList.toggle('risk',!!r.risk);
 status.textContent=!r.hasData?t('Нет фактических записей. Сроки показаны, остаток не рассчитан.','No actual entries. Payment dates are shown; balance is unavailable.'):r.baseRisk?t('Риск отрицательного остатка по базовому прогнозу: ','Negative balance risk in base forecast: ')+r.baseRisk+' · '+t('проверь сроки','review payment dates'):r.risk?t('Без ожидаемых доходов возможен минус с ','Without expected income, balance could go negative from ')+r.risk:t('По записанным данным на ближайшие 7 дней минуса не видно.','No negative balance in the next seven days based on recorded data.');
 $('#radar-overdue').textContent=r.overdueCount?t('Просроченные разовые планы: ','Overdue one-time plans: ')+r.overdueCount+' · '+t('из них расходы ','expense amount ')+fmt(r.overdueExpense,c)+t('. Сверь с фактами; они не включены в прогноз.','. Reconcile with records; excluded from forecast.'):t('Просроченных разовых планов нет.','No overdue one-time plans.');
 const wrap=$('#radar-days');wrap.replaceChildren();
 for(const d of r.days){
  const card=document.createElement('details');card.className='radar-day'+(r.hasData&&d.conservative<0?' risk':'');card.dataset.radarDate=d.date;
  const summary=document.createElement('summary');const left=document.createElement('div');const day=document.createElement('strong');day.textContent=d.date;const sub=document.createElement('small');sub.textContent=d.items.length?t('Расходы ','Expenses ')+fmt(d.expense,c)+' · '+t('Доходы ','Income ')+fmt(d.income,c):t('Нет планов','No plans');left.append(day,sub);const right=document.createElement('div');const label=document.createElement('small');label.textContent=t('Без ожидаемых доходов','Without expected income');const balance=document.createElement('strong');balance.textContent=r.hasData?fmt(d.conservative,c):'—';if(r.hasData&&d.conservative<0)balance.className='negative';right.append(label,balance);summary.append(left,right);card.append(summary);
  const base=document.createElement('p');base.className='muted';base.textContent=t('Базовый остаток на конец дня: ','Base end-of-day balance: ')+(r.hasData?fmt(d.forecast,c):'—');card.append(base);
  if(!d.items.length)card.append(blank(t('Нет плановых движений.','No scheduled movements.')));
  for(const x of d.items){card.append(flowRow(x.title,t(x.ruleId?'Регулярный срок':'Разовый план',x.ruleId?'Recurring':'One-time plan'),x.type==='expense'?-x.amount:x.amount,c))}
  wrap.append(card)
 }
}
flowReserve.elements.amount.addEventListener('input',()=>{flowReserve.dataset.dirty='1'});
flowReserve.addEventListener('submit',e=>{e.preventDefault();try{const amount=minor(flowReserve.elements.amount.value,true),m=today().slice(0,7),c=cur.value;delete flowReserve.dataset.dirty;if(change(d=>{d.reserves=d.reserves.filter(r=>!(r.month===m&&r.currency===c));if(amount)d.reserves.push({month:m,currency:c,amount})})){flowReserve.elements.amount.value=amount?decimal(amount):'';}}catch{announce(t('Введите корректную сумму резерва.','Enter a valid reserve amount.'),true)}});
$('#reserve-clear').addEventListener('click',()=>{const m=today().slice(0,7),c=cur.value;delete flowReserve.dataset.dirty;if(change(d=>{d.reserves=d.reserves.filter(r=>!(r.month===m&&r.currency===c))}))flowReserve.elements.amount.value=''});
flowEnvelope.addEventListener('submit',e=>{e.preventDefault();try{const m=month.value,c=cur.value,cat=flowEnvelope.elements.category.value,limit=minor(flowEnvelope.elements.limit.value,true);if(!monthOk(m)||cat==='salary'||!LC.includes(cat))throw Error();if(change(d=>{d.envelopes=d.envelopes.filter(r=>!(r.month===m&&r.currency===c&&r.category===cat));d.envelopes.push({month:m,currency:c,category:cat,limit})})){flowEnvelope.reset();}}catch{announce(t('Проверь категорию и неотрицательный лимит.','Check category and nonnegative limit.'),true)}});
$('#week-export').addEventListener('click',()=>{const c=cur.value,w=FLOW.weekly(data,c,today()),rows=[['current',w.start,w.end,c,'income',decimal(w.current.income)],['current',w.start,w.end,c,'expense',decimal(w.current.expense)],['current',w.start,w.end,c,'net',decimal(w.current.net)],['current',w.start,w.end,c,'savings_net',decimal(w.savings)],['previous',w.prevStart,w.prevEnd,c,'income',decimal(w.previous.income)],['previous',w.prevStart,w.prevEnd,c,'expense',decimal(w.previous.expense)],['previous',w.prevStart,w.prevEnd,c,'net',decimal(w.previous.net)],['previous',w.prevStart,w.prevEnd,c,'savings_net',decimal(w.prevSavings)],...w.categories.flatMap(r=>[['current',w.start,w.end,c,'expense:'+r.category,decimal(r.current)],['previous',w.prevStart,w.prevEnd,c,'expense:'+r.category,decimal(r.previous)]])];csv('flow-weekly',['period','from','to','currency','metric','amount'],rows)});

financeUI=window.GTFlowUI14({RU,get:()=>data,change,announce,fmt,minor,decimal,today,uid,labels,cur,month,pc,lf,flowUpcoming});
flow22UI=window.GTFlowUI22({RU,get:()=>data,change,announce,fmt,minor,decimal,today,uid,labels,cur,pc,lf,flowUpcoming,rawUpcoming,pf,resetPlan:()=>resetForm(pf,'plan')});
flow23UI=window.GTFlowUI23({RU,get:()=>data,change,announce,fmt,minor,decimal,today,labels,cur,month,pc,flowUpcoming,ledger:lf,closePlans:(c,start,end)=>[...data.plans.filter(r=>r.currency===c&&r.date>=start&&r.date<=end),...recurringRows(c,start,end),...data.debts.filter(r=>r.currency===c).flatMap(V14.schedule).filter(r=>r.date>=start&&r.date<=end)]});
window.addEventListener('flow23:privacy',()=>{renderKeys.clear();if(currentTab==='budget')financeUI?.renderBudget(true);if(currentTab==='planner')financeUI?.renderPlan(true);renderAll()});
remindersUI=window.GTFlowReminders({RU,today,isUnlocked:()=>!privacy.locked,isReadable:()=>storageUsable&&!corrupt,getDue:(start,end)=>CUR.flatMap(c=>flowUpcoming(c,start,end))});
flow25UI=window.GTFlow25({RU,get:()=>data,change,announce,fmt,minor,decimal,today,uid,labels,cur,month,pc,lf,flowUpcoming,privacy,readable:()=>storageUsable&&!corrupt,resetLedger:()=>resetForm(lf,'ledger'),openRecurring:x=>{pc.value=x.currency;pc.dispatchEvent(new Event('change'));resetForm(rf,'recurring');rf.elements.title.value=x.title.slice(0,100);rf.elements.start.value=x.date;rf.elements.frequency.value=x.frequency;rf.elements.type.value='expense';rf.elements.category.value=x.category;rf.elements.amount.value=decimal(x.amount);if(rf.closest('details'))rf.closest('details').open=true;location.hash='planner';requestAnimationFrame(()=>rf.scrollIntoView({block:'start'}));}});
flow22UI.handleCapture();window.addEventListener('hashchange',()=>{flow22UI.handleCapture();activateTab()});document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash)activateTab()});activateTab();
// Explicit, verified cache readiness. Scope is limited to /anywhere/; never touch other products or local records.
const OFFLINE_VERSION='anywhere-v27';
const prep=$('#offline-prepare'),updateBtn=$('#offline-update'),reloadBtn=$('#offline-reload'),updateNote=$('#offline-update-note'),offlineStatus=$('#offline-status'),installButton=$('#install');let promptEvent=null,updating=false;
function setOffline(message,ready=false){offlineStatus.textContent=message;offlineStatus.classList.toggle('ready',ready)}
function updateHint(message){updateNote.hidden=false;updateNote.textContent=message;reloadBtn.hidden=false}
function checkWorker(worker){
 return new Promise(resolve=>{
  if(!worker)return resolve(null);
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},3500);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();const v=e.data;resolve(v&&typeof v.version==='string'&&typeof v.ready==='boolean'?v:null)};
  try{worker.postMessage({type:'ANYWHERE_STATUS'},[channel.port2]);}catch{clearTimeout(timer);resolve(null)}
 });
}
function displayOffline(info){
 if(!info)return false;
 if(info.ready&&info.version===OFFLINE_VERSION){
  const count=Number.isSafeInteger(info.assets)?' · '+String(info.assets)+' '+t(gtPluralRU(String(info.assets),"файл","файла","файлов"),'files'):'';
  setOffline(t('Готово: офлайн-кеш проверен.','Ready: offline cache verified.')+count,true);return true;
 }
 if(info.ready&&info.version!==OFFLINE_VERSION){
  setOffline(t('Офлайн-кеш другого выпуска подтверждён.','Offline cache belongs to another verified release.'));
  updateHint(t('Сохрани незавершённые записи, затем перезагрузи страницу для применения обновления. Личные данные не очищаются.','Save unfinished entries, then reload to apply the update. Personal data is not cleared.'));return false;
 }
 if(Number.isSafeInteger(info.missing))setOffline(t('Офлайн-кеш неполный: ','Offline cache incomplete: ')+String(info.missing)+' '+t(gtPluralRU(String(info.missing),"файл отсутствует.","файла отсутствуют.","файлов отсутствуют."),'files missing.'));
 return false;
}
async function waitReady(reg){
 let last=null;
 for(let i=0;i<60;i++){
  if(reg.active&&reg.active.state==='activated'){last=await checkWorker(reg.active);if(last?.ready&&last.version===OFFLINE_VERSION)return last}
  if(!reg.installing&&!reg.waiting&&last?.ready&&i>8)return last;
  if(!reg.installing&&!reg.waiting&&!reg.active)break;
  await new Promise(r=>setTimeout(r,150));
 }
 return last;
}
async function existingOffline(){if(!('serviceWorker'in navigator))return;try{const reg=await navigator.serviceWorker.getRegistration('/anywhere/');if(reg)displayOffline(await checkWorker(reg.active))}catch{}}
async function prepareOffline(forceUpdate=false){
 if(updating)return;
 if(!window.isSecureContext||!('serviceWorker'in navigator)){setOffline(t('Браузер или контекст не поддерживает офлайн. Используй HTTPS.','This browser or context does not support offline setup. Use HTTPS.'));return;}
 updating=true;prep.disabled=true;updateBtn.disabled=true;setOffline(t('Проверяем выпуск, загружаем файлы и подтверждаем кеш…','Checking the release, downloading files and verifying cache…'));
 try{
 const reg=await navigator.serviceWorker.register('/anywhere/sw.js',{scope:'/anywhere/',updateViaCache:'none'});
 if(forceUpdate){try{await reg.update()}catch{if(navigator.onLine)throw Error('update')}}
 const info=await waitReady(reg);
 if(!info?.ready){displayOffline(info);throw Error('cache')}
 displayOffline(info);
 if(info.version===OFFLINE_VERSION&&forceUpdate)updateHint(t('Кеш текущего выпуска подтверждён. Перезагрузка безопасна для сохранённых данных.','The current release cache is verified. Reloading is safe for saved records.'));
 }catch{
 setOffline(t('Не удалось подтвердить кеш. Проверь интернет, свободное место и повтори. Личные записи не затронуты.','Could not verify offline cache. Check connection and storage, then retry. Your personal records are unaffected.'));
 }finally{updating=false;prep.disabled=false;updateBtn.disabled=false;}
}
prep.addEventListener('click',()=>prepareOffline(false));updateBtn.addEventListener('click',()=>prepareOffline(true));
reloadBtn.addEventListener('click',()=>{if(confirm(t('Перезагрузить приложение? Сохранённые записи останутся. Незавершённые поля будут сброшены.','Reload the application? Saved records remain. Unsubmitted fields will be cleared.')))location.reload()});
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('controllerchange',async()=>{
 const info=await checkWorker(navigator.serviceWorker.controller);
 if(info?.ready){displayOffline(info);updateHint(t('Офлайн-выпуск готов. Можно перезагрузить без очистки сохранённых записей.','Offline release ready. You can reload without clearing saved records.'))}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;installButton.hidden=false});
installButton.addEventListener('click',async()=>{if(!promptEvent)return;const p=promptEvent;promptEvent=null;installButton.hidden=true;try{await p.prompt()}catch{}});
window.addEventListener('appinstalled',()=>{installButton.hidden=true;setOffline(t('Приложение установлено. Проверь готовность офлайн.','App installed. Verify offline readiness.'))});
existingOffline();
window.addEventListener('flow:theme',()=>{if(!$('#budget').hidden&&!$('#home-view').hidden)scheduleCharts();if(!$('#planner').hidden)schedulePlannerChart()});
})();
