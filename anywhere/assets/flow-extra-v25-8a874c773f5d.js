(()=>{'use strict';
const defaults=()=>({flow25:{templates:[],uncertain:[],calm:false}});
const currencies=['RUB','USD','EUR','GBP','SGD','CNY','KZT'],cats=['food','transport','housing','shopping','services','fun','travel','salary','other'];
const safe=n=>Number.isSafeInteger(n)&&n>0&&n<=99999999999;
const text=(s,n)=>typeof s==='string'&&s.length<=n&&!s.includes('\0');
const fields=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const dateOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='1900-01-01'&&d<='2199-12-31'&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function validate(d){
 const p=d.flow25;if(!fields(p,['templates','uncertain','calm'])||typeof p.calm!=='boolean'||!Array.isArray(p.templates)||p.templates.length>40||!Array.isArray(p.uncertain)||p.uncertain.length>120)throw Error('flow25');
 const ids=new Set();
 const unique=x=>{if(typeof x.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(x.id)||ids.has(x.id))throw Error('flow25 id');ids.add(x.id)};
 for(const x of p.templates){unique(x);if(!fields(x,['id','title','type','category','currency','amount','note','merchant'])||!text(x.title,80)||!x.title.trim()||!['income','expense'].includes(x.type)||!cats.includes(x.category)||!currencies.includes(x.currency)||!safe(x.amount)||!text(x.note,120)||!text(x.merchant,80))throw Error('template')}
 for(const x of p.uncertain){unique(x);if(!fields(x,['id','name','date','currency','low','likely','high'])||!text(x.name,100)||!x.name.trim()||!dateOk(x.date)||!currencies.includes(x.currency)||!Number.isSafeInteger(x.low)||x.low<0||!safe(x.likely)||!safe(x.high)||x.low>x.likely||x.likely>x.high)throw Error('uncertain income')}
}
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
function candidates(data,c,today){
 const groups=new Map(),normal=s=>s.trim().toLocaleLowerCase().replace(/\s+/g,' ');
 for(const r of data.ledger){if(r.type!=='expense'||r.currency!==c||r.date>today||!r.note.trim())continue;const key=r.category+'|'+normal(r.note);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 const result=[];
 for(const a of groups.values()){
 const r=a.sort((x,y)=>x.date.localeCompare(y.date)).slice(-6);const n=r.length;if(n<3||diff(today,r.at(-1).date)>90)continue;
 const last=r[n-1],gaps=r.slice(1).map((x,i)=>diff(x.date,r[i].date)),median=x=>x.slice().sort((a,b)=>a-b)[Math.floor(x.length/2)],period=median(gaps),pay=median(r.map(x=>x.amount));
 const weekly=period>=6&&period<=8,monthly=period>=27&&period<=32;
 if(!(weekly||monthly)||gaps.some(g=>weekly?g<5||g>9:g<24||g>36)||r.some(x=>Math.abs(x.amount-pay)>Math.max(1,pay*.12)))continue;
 if(data.recurring.some(x=>x.type==='expense'&&x.currency===c&&normal(x.title)===normal(last.note)&&(!x.end||x.end>=today)))continue;
 if(data.plans.some(x=>x.type==='expense'&&x.currency===c&&x.date>=today&&normal(x.title)===normal(last.note)))continue;
 const expected=shift(last.date,weekly?7:period);
 result.push({title:last.note,category:last.category,frequency:weekly?'weekly':'monthly',date:expected,amount:pay,samples:r.map(x=>({date:x.date,amount:x.amount})),overdue:expected<today});
 }
 return result.sort((a,b)=>a.date.localeCompare(b.date)).slice(0,12)
}
function scenario(d,c,start,end,actual,upcoming){
 const plans=upcoming.filter(x=>x.currency===c&&x.date>=start&&x.date<=end);
 const net=plans.reduce((n,x)=>n+(x.type==='income'?x.amount:-x.amount),0);
 const uncertain=d.flow25.uncertain.filter(x=>x.currency===c&&x.date>=start&&x.date<=end);
 return {baseline:actual+net,low:actual+net+uncertain.reduce((n,x)=>n+x.low,0),likely:actual+net+uncertain.reduce((n,x)=>n+x.likely,0),high:actual+net+uncertain.reduce((n,x)=>n+x.high,0),items:uncertain};
}
function savings(d,c,today){
 const goals=d.goals.filter(x=>x.currency===c);return goals.map(g=>({g,total:d.contributions.filter(x=>x.goalId===g.id&&x.date<=today).reduce((n,x)=>n+(x.type==='add'?x.amount:-x.amount),0)}));
}
const bytes=s=>new TextEncoder().encode(s);
function makePdf(pages){
 // Each page is an independently rendered JPEG (local Canvas, never remote assets).
 const parts=[bytes('%PDF-1.4\n%GinToks\n')],offsets=[0];let size=parts[0].length;
 const put=x=>{const b=typeof x==='string'?bytes(x):x;parts.push(b);size+=b.length};
 const obj=(n,body)=>{offsets[n]=size;put(n+' 0 obj\n');for(const b of body)put(b);put('\nendobj\n')};
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
 obj(2,['<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 pages.forEach((p,i)=>{const n=3+i*3;const draw='q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';obj(n,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>']);obj(n+1,['<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.data.length+' >>\nstream\n',p.data,'\nendstream']);obj(n+2,['<< /Length '+bytes(draw).length+' >>\nstream\n'+draw+'endstream'])});
 const start=size;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
window.GTFlow25Core={defaults,validate,candidates,scenario,savings,makePdf};
window.GTFlow25=function(ctx){
 const {RU,get,change,announce,fmt,minor,decimal,today,uid,labels,cur,month,pc,lf,flowUpcoming,resetLedger,openRecurring,privacy,readable}=ctx,t=(r,e)=>RU?r:e,$=s=>document.querySelector(s);
 const mk=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a},btn=(label,fn)=>{const b=mk('button',label,'btn ghost');b.type='button';b.onclick=fn;return b},panel=(heading,desc)=>{const el=mk('section',undefined,'flow25-panel editor');el.append(mk('h3',heading),mk('p',desc,'muted'));return el};
 const row=(title,desc,amount)=>{const a=mk('article',undefined,'flow25-row'),l=mk('div');l.append(mk('strong',title),mk('small',desc));a.append(l);if(amount!==undefined)a.append(mk('strong',amount));return a};
 const form=()=>mk('form',undefined,'flow25-form');
 const field=(f,label, name,kind='text',opts)=>{const l=mk('label',undefined,'field'),input=mk(kind==='select'?'select':'input');l.append(mk('span',label),input);input.name=name;input.required=true;if(kind==='select'){for(const [v,s] of opts){const o=mk('option',s);o.value=v;input.append(o)}}else{input.type=kind;if(kind==='text'){input.maxLength=100;if(['low','likely','high'].includes(name)){input.inputMode='decimal';input.placeholder='0.00';input.maxLength=14}}}f.append(l);return input};
 const submit=(f,label,fn)=>{const b=mk('button',label,'btn primary');b.type='submit';f.append(b);f.onsubmit=e=>{e.preventDefault();if(!readable()||privacy.locked||privacy.masked)return;try{fn()}catch{announce(t('Проверь поля и допустимые суммы.','Check fields and permitted amounts.'),true)}}};
 const calm=panel(t('Спокойный режим','Calm view'),t('Только самое важное, ничего лишнего.','Only the essentials.'));calm.classList.add('flow25-calm');const calmBtn=btn('',()=>{if(!privacy.locked)change(d=>{d.flow25.calm=!d.flow25.calm})}),calmRows=mk('div',undefined,'flow25-grid');calm.append(calmBtn,calmRows);
 $('#home-view').prepend(calm);
 const recur=panel(t('Забытые регулярные платежи','Forgotten recurring payments'),t('Подсказки из минимум трёх похожих расходов с регулярными интервалами. Не создаём платежи автоматически.','Suggestions from at least three similar recurring expenses. No payment is created automatically.'));const recurList=mk('div');recur.append(recurList);$('#home-view').append(recur);
 const template=panel(t('Быстрые шаблоны','Quick templates'),t('Сохрани заполнение формы. Шаблон только подставляет данные, не записывает операцию.','Save form values. A template only fills the form; no transaction is recorded.'));const templateList=mk('div');const tf=form(),title=field(tf,t('Имя шаблона','Template name'),'name');title.maxLength=80;
 submit(tf,t('Сохранить из формы операции','Save from transaction form'),()=>{const f=lf.elements,amount=minor(f.amount.value),name=title.value.trim();if(!name||get().flow25.templates.length>=40)throw Error();if(change(d=>d.flow25.templates.push({id:uid(),title:name,type:f.type.value,category:f.category.value,currency:lf.dataset.context||cur.value,amount,note:f.note.value.trim(),merchant:f.merchant?.value.trim()||''})))tf.reset()});
 template.append(tf,templateList);lf.after(template);
 const income=panel(t('Нерегулярный доход','Irregular income'),t('Задай осторожную, ожидаемую и оптимистичную оценки. Это гипотезы, не деньги на счету. Не дублируй подтверждённый доход в плане.','Set cautious, expected and optimistic estimates. They are hypothetical, not account money. Do not duplicate confirmed income in the plan.'));
 const inf=form(),name=field(inf,t('Источник','Source'),'name'),dt=field(inf,t('Ожидаемая дата','Expected date'),'date','date'),low=field(inf,t('Минимум (можно 0)','Minimum (can be 0)'),'low'),likely=field(inf,t('Ожидаемо','Expected'),'likely'),high=field(inf,t('Максимум','Maximum'),'high');dt.value=today();
 submit(inf,t('Добавить сценарий','Add scenario'),()=>{const r={id:uid(),name:name.value.trim(),date:dt.value,currency:pc.value,low:minor(low.value,true),likely:minor(likely.value),high:minor(high.value)};if(change(d=>d.flow25.uncertain.push(r))){inf.reset();dt.value=today()}});
 const incomeRows=mk('div'),incomeSummary=mk('div',undefined,'flow25-grid');income.append(inf,incomeSummary,incomeRows);$('#planner .filters').after(income);
 const goalHelp=panel(t('Накопительные счета','Savings accounts'),t('Виртуальные конверты: пополнения и снятия меняют только историю накоплений. Они не списывают деньги в банке и не создают доход/расход. Остаток по операциям не меняется; покупку отдельно запиши как расход только один раз.','Virtual savings envelopes: contributions and withdrawals affect savings history only. No bank transfer or income/expense is created. Ledger balance is unchanged; record an actual purchase as an expense only once.'));$('#goals .section-top').after(goalHelp);
 const report=panel(t('Личный отчёт PDF','Personal PDF report'),t('Выбранный месяц и валюта. Файл формируется здесь, без отправки данных на сервер; суммы, названия целей и операции попадут в скачанный документ.','Selected month and currency. Created here, without uploading data; the downloaded report contains amounts, goal titles and transactions.'));
 const pdfBtn=btn(t('Скачать PDF','Download PDF'),async()=>{if(!readable()||privacy.locked||privacy.masked)return;pdfBtn.disabled=true;try{const d=get(),m=month.value,c=cur.value,rs=d.ledger.filter(x=>x.currency===c&&x.date.slice(0,7)===m).sort((a,b)=>a.date.localeCompare(b.date)),tot=k=>rs.filter(x=>x.type===k).reduce((n,r)=>n+r.amount,0);const lines=[t('GinToks Flow · Личный отчет','GinToks Flow · Personal report'),m+'  /  '+c,t('Доход: ','Income: ')+fmt(tot('income'),c),t('Расход: ','Expenses: ')+fmt(tot('expense'),c),t('Разница операций: ','Ledger net: ')+fmt(tot('income')-tot('expense'),c),t('Накопления (на сегодня, не расходы):','Savings (through today, not expenses):'),...savings(d,c,today()).map(x=>x.g.title+' · '+fmt(x.total,c)+' / '+fmt(x.g.target,c)),t('Операции выбранного месяца:','Transactions for the selected month:'),...rs.map(r=>r.date+' · '+(r.type==='income'?'+':'−')+fmt(r.amount,c)+' · '+(r.note||labels[r.category]))];const pages=[];let canvas,context,y;function newPage(){canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;context=canvas.getContext('2d');context.fillStyle='#fffdf8';context.fillRect(0,0,1190,1684);context.fillStyle='#da4828';context.fillRect(55,56,1080,12);context.fillStyle='#242528';context.font='26px sans-serif';y=120}
 function finish(){context.fillStyle='#686868';context.font='20px sans-serif';context.fillText('GinToks Flow · '+(pages.length+1),65,1620);const raw=atob(canvas.toDataURL('image/jpeg',.9).split(',')[1]);pages.push({width:canvas.width,height:canvas.height,data:Uint8Array.from(raw,x=>x.charCodeAt(0))})}
 newPage();for(const line of lines){let s='';for(const ch of Array.from(line)){if(context.measureText(s+ch).width>1050){if(y>1540){finish();newPage()}context.fillText(s,65,y);y+=43;s=''}s+=ch}if(y>1540){finish();newPage()}context.fillText(s,65,y);y+=43}finish();if(privacy.locked||privacy.masked)return;const url=URL.createObjectURL(makePdf(pages)),a=mk('a');a.href=url;a.download='gintoks-flow-'+m+'-'+c+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch{announce(t('Не удалось создать PDF.','Could not create PDF.'),true)}finally{pdfBtn.disabled=false}});report.append(pdfBtn);$('#home-view').append(report);
 function render(){
 const d=get(),p=d.flow25,date=today(),c=cur.value,end=window.GTFlowInsights.monthEnd(date),f=window.GTFlowInsights.spendable(d,c,date,flowUpcoming(c,date,end)),hidden=privacy.masked||privacy.locked||!readable();
 document.documentElement.classList.toggle('flow25-calm-active',p.calm);calmBtn.textContent=p.calm?t('Подробный обзор','Detailed overview'):t('Включить спокойный режим','Enable calm view');
 calmRows.replaceChildren();if(!hidden){const saved=savings(d,c,date),sum=saved.reduce((n,x)=>n+x.total,0),next=saved.filter(x=>x.total<x.g.target).sort((a,b)=>(a.g.due||'9999').localeCompare(b.g.due||'9999'))[0];const balance=f.hasData?fmt(f.available,c):'—';
 calmRows.append(row(t('Свободно до конца месяца','Available through month end'),t('По фактическим записям, платежам и общему резерву','Based on records, due payments and general reserve'),balance),row(t('Предстоящие обязательства','Upcoming obligations'),date+' — '+end,fmt(f.expenses,c)),row(t('Отложено по целям','Saved toward goals'),t('Отдельно, не списывается повторно','Separate, not deducted again'),fmt(sum,c)),row(t('Следующая цель','Next goal'),next?next.g.title:t('Нет активных целей','No active goals'),next?fmt(Math.max(0,next.g.target-next.total),c):'—'))}
 recurList.replaceChildren();templateList.replaceChildren();incomeRows.replaceChildren();incomeSummary.replaceChildren();for(const el of [tf,inf,pdfBtn])el.hidden=hidden;
 if(hidden)return;
 const cs=candidates(d,c,date);if(!cs.length)recurList.append(mk('p',t('Пока нет достаточно похожих записей.','Not enough similar records yet.'),'muted'));
 for(const x of cs){const desc=x.samples.map(s=>s.date+' '+fmt(s.amount,c)).join(' · ');const el=row(x.title,(x.overdue?t('Возможно просрочен: ','Possibly overdue: '):t('Ожидаемая дата: ','Expected date: '))+x.date+' · '+(x.frequency==='weekly'?t('еженедельно','weekly'):t('ежемесячно','monthly'))+' · '+desc,fmt(x.amount,c));el.append(btn(t('Настроить в плане','Review in planning'),()=>{if(!privacy.locked&&!privacy.masked&&readable())openRecurring({...x,currency:c})}));recurList.append(el)}
 for(const x of p.templates){const el=row(x.title,x.currency+' · '+labels[x.category],fmt(x.amount,x.currency));el.append(btn(t('Подставить','Use'),()=>{if(!readable()||privacy.masked||privacy.locked)return;cur.value=x.currency;cur.dispatchEvent(new Event('change'));resetLedger();const f=lf.elements;f.type.value=x.type;f.category.value=x.category;f.amount.value=decimal(x.amount);f.note.value=x.note;if(f.merchant)f.merchant.value=x.merchant;f.date.value=date;lf.scrollIntoView({block:'start'});f.amount.focus({preventScroll:true})}),btn(t('Удалить','Delete'),()=>change(d=>{d.flow25.templates=d.flow25.templates.filter(a=>a.id!==x.id)})));templateList.append(el)}
 const currency=pc.value,horizon=Number($('#plan-horizon').value),last=shift(date,horizon),actual=window.GTFlowInsights.spendable(d,currency,date,[]).actual,s=scenario(d,currency,date,last,actual,flowUpcoming(currency,date,last));
 incomeSummary.append(row(t('Подтверждённый план','Confirmed plan'),t('Без гипотетического дохода','Excludes hypothetical income'),fmt(s.baseline,currency)),row(t('Осторожный сценарий','Cautious scenario'),last,fmt(s.low,currency)),row(t('Ожидаемый','Expected'),last,fmt(s.likely,currency)),row(t('Оптимистичный','Optimistic'),last,fmt(s.high,currency)));
 for(const x of p.uncertain.filter(x=>x.currency===currency)){const el=row(x.name,x.date,fmt(x.low,currency)+' / '+fmt(x.likely,currency)+' / '+fmt(x.high,currency));el.append(btn(t('Удалить','Delete'),()=>change(d=>{d.flow25.uncertain=d.flow25.uncertain.filter(a=>a.id!==x.id)})));incomeRows.append(el)}
 }
 pc.addEventListener('change',render);$('#plan-horizon').addEventListener('change',render);
 return {render};
};
})();
