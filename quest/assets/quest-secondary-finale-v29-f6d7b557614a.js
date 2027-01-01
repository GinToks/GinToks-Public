(()=>{'use strict';
/* Closing montage for the other two official entries (short case and linked cases).
   Reads only validated completed local state, never modifies play or exposes future clues. */
const root=document.querySelector('#short-app,#campaign-app');if(!root)return;
const ru=document.documentElement.lang==='ru',lang=ru?'ru':'en',t=(a,b)=>ru?a:b,L=x=>typeof x==='string'?x:x?.[lang]||'';
const E=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const B=(text,fn,cls='qv29-btn')=>{const e=E('button',text,cls);e.type='button';e.addEventListener('click',fn);return e};
const read=k=>{try{const data=localStorage.getItem(k);return data&&data.length<=150000?JSON.parse(data):null}catch{return null}};
function shortData(){const C=window.GTShortCase,host=root.querySelector('#sc-solved');if(!C||!host||host.hidden)return null;
 try{const input=read(C.KEY);if(!input)return null;const run=C.validate(input);if(!run.completed||!C.reportCorrect(run))return null;
 const rows=C.fields.map(f=>{const found=f.options.find(o=>o[0]===run.answers[f.id]);return {title:L(f.label),text:found?.[ru?1:2]||'',clues:run.support[f.id].filter(i=>run.opened.includes(i)).map(id=>C.docs.find(d=>d.id===id)).filter(Boolean).map(d=>({title:L(d.name),body:C.content(d,run.variant,lang)}))}});
 rows.push({title:t('Заключение','Conclusion'),text:L(C.variants[run.variant].reveal),clues:[]});return {host,rows,identity:'short:'+run.completed};
 }catch{return null}}
function campaignData(){const C=window.GTCampaignCore,D=window.GTCampaignData,heading=root.querySelector(':scope > h1')?.textContent;if(!C||!D||!heading)return null;
 try{const c=D.campaigns.find(x=>L(x.title)===heading);if(!c)return null;const data=C.read();const run=data.data?.[c.id];if(!run||!C.valid(run,c)||!run.complete||!run.solved)return null;
 const host=[...root.querySelectorAll(':scope > .cp-panel')].find(x=>x.querySelector('h2')?.textContent===t('Кампания завершена ✓','Campaign completed ✓'));if(!host)return null;
 const recorded=new Set(run.history.map(x=>x.id));recorded.add(c.episodes[run.index].id);const rows=c.episodes.filter(e=>recorded.has(e.id)).map(e=>({title:L(e.title),text:L(e.conclusion),clues:[]}));if(!rows.length)return null;
 return {host,rows,identity:c.id+':'+run.started};
 }catch{return null}}
let modal=null,data=null,i=0;
function show(d){data=d;i=0;if(!modal){modal=E('dialog','','qv29-dialog');modal.setAttribute('aria-labelledby','qv29-title');document.body.append(modal)}render();if(!modal.open)modal.showModal()}
function render(){const row=data.rows[i];if(!row)return;modal.replaceChildren();const top=E('div','','qv29-head'),title=E('h2',t('Реконструкция дела','Case reconstruction'));title.id='qv29-title';const close=B('×',()=>modal.close());close.setAttribute('aria-label',t('Закрыть','Close'));top.append(title,close);const body=E('div','','qv29-body');body.append(E('small',t('ХРОНИКА / ','CHRONICLE / ')+(i+1)+' / '+data.rows.length,'qv29-code'),E('h3',row.title),E('p',row.text,'qv29-story'));
 for(const clue of row.clues||[]){const d=E('details','','qv29-evidence');d.append(E('summary',clue.title),E('p',clue.body));body.append(d)}
 const nav=E('div','','qv29-nav'),prev=B(t('← Назад','← Back'),()=>{i--;render()});prev.disabled=i===0;const next=B(i+1===data.rows.length?t('Завершить','Finish'):t('Далее →','Next →'),()=>{if(i+1===data.rows.length)modal.close();else{i++;render()}});nav.append(prev,next);modal.append(top,body,nav)}
function mount(){const short=root.id==='short-app';if(short){root.dataset.v29Secondary='brass'}else{const name=root.querySelector(':scope > h1')?.textContent;const c=window.GTCampaignData?.campaigns?.find(c=>L(c.title)===name);root.dataset.v29Secondary=c?('campaign-'+window.GTCampaignData.campaigns.indexOf(c)):'campaign-catalog'}
 const d=short?shortData():campaignData();const existing=root.querySelector('[data-v29-secondary-replay]');if(!d){existing?.remove();if(modal?.open)modal.close();return}if(existing?.dataset.v29SecondaryReplay===d.identity)return;existing?.remove();const b=B(t('▶ Посмотреть реконструкцию','▶ Replay reconstruction'),()=>{const verified=short?shortData():campaignData();if(verified)show(verified)});b.dataset.v29SecondaryReplay=d.identity;d.host.append(b)}
new MutationObserver(mount).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});mount();
})();
