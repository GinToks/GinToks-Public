(function(){
'use strict';
const app=document.querySelector('[data-s23-mode]');
if(!app)return;
const lang=document.documentElement.lang==='ru'?'ru':'en',ru=lang==='ru',tr=(a,b)=>ru?a:b;
const root='/space/'+lang+'/',cat=window.GINTOKS_SPACE_CATALOG_V23;
if(!Array.isArray(cat))return;
const E=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const A=(url,txt,cls)=>{const a=E('a',txt,cls);a.href=url;return a};
const status={free:tr('Бесплатно · полный материал','Free · full material'),paid:tr('Готовый платный набор','Available paid pack'),preview:tr('Предпросмотр · не продаётся','Preview · not for sale')};
const dest=i=>root+(i.route||'products/'+i.id)+'/'+(i.route==='kits'?'#kit-'+i.id.replace('-os',''):'');
function tag(i){const n=E('div',status[i.status],'s23-status');n.dataset.status=i.status;return n}
function card(i,comparison){const d=i[lang],n=E('article',null,'s23-card');n.dataset.product=i.id;n.append(tag(i),E('h2',i.name));if(comparison){let dl=E('dl');for(const [title,value] of [[tr('Цена','Price'),d.price],[tr('Формат','Format'),d.format],[tr('Комплектация','Contents'),d.size],[tr('Решаемая задача','Problem solved'),d.purpose],[tr('Что внутри','Inside'),d.contains],[tr('Что можно попробовать бесплатно','Free to try'),d.free]]){dl.append(E('dt',title),E('dd',value))}n.append(dl)}else n.append(E('strong',d.price),E('p',d.purpose),E('p',d.free,'s23-muted'));
 const a=E('div',null,'s23-actions');a.append(A(dest(i),tr('О продукте','Product details'),'s23-btn'));if(!comparison)a.append(A(root+'compare/?with='+i.id,tr('Сравнить','Compare'),'s23-btn'));n.append(a);return n}
if(app.dataset.s23Mode==='finder'){
 const values={goal:'start',platform:'any',budget:'free'},route=app.querySelector('[data-route]'),result=app.querySelector('[data-recommendations]'),statusLine=app.querySelector('[data-reasons]');
 const first={
 start:['start/',tr('Начни за 5 минут','Start in 5 minutes'),tr('Бесплатный Daily Starter: одна заметка и три действия.','Free Daily Starter: one note and three actions.')],
 notes:['guides/obsidian-first-vault/',tr('Наведи порядок в заметках','Organize your notes'),tr('Бесплатное руководство по минимальному хранилищу.','Free guide to a minimal vault.')],
 focus:['start/',tr('Попробуй Focus Starter','Try Focus Starter'),tr('Открытая заметка и простой план фокус-блока.','Open note and a simple focus block plan.')],
 projects:['goals/freelance/',tr('Начни с понятного брифа','Start with a clear brief'),tr('Бесплатный рабочий маршрут по проекту.','Free project route.')],
 study:['goals/study/',tr('Начни с самопроверки','Start with self-testing'),tr('Бесплатный учебный маршрут и практическая заметка.','Free study route and practical note.')],
 content:['goals/content/',tr('От идеи к публикации','From idea to publication'),tr('Готовый открытый маршрут для контента.','Open content workflow.')],
 ai:['recipes/',tr('Попробуй Prompt Recipes','Try Prompt Recipes'),tr('Бесплатные интерактивные сценарии запросов, без сетевого ИИ.','Free interactive prompt recipes, no network AI.')]
 };
 function show(){result.replaceChildren();route.replaceChildren();let entry=first[values.goal];
  if(values.platform==='notion'&&values.goal!=='ai')entry=['guides/notion-weekly-dashboard/',tr('Попробуй бесплатную систему Notion','Try a free Notion workflow'),tr('Руководство по недельному обзору в Notion; готовый Focus OS пока только демо.','A weekly Notion overview guide; Focus OS itself is still just a demo.')];
  if(values.platform==='web'&&values.goal!=='ai')entry=['recipes/',tr('Попробуй открытый рабочий сценарий','Try an open workflow'),tr('Для браузера можно начать с интерактивных рецептов, не устанавливая Vault.','Start with interactive recipes in your browser without installing a vault.')];
  const r=E('article',null,'s23-card');r.append(E('div',tr('ПЕРВЫЙ ШАГ / БЕСПЛАТНО','FIRST STEP / FREE'),'s23-status'),E('h2',entry[1]),E('p',entry[2]),A(root+entry[0],tr('Начать','Start'),'s23-btn s23-primary'));route.append(r);
  const items=cat.filter(i=>i.goals[values.goal]&&(values.platform==='any'||i.platform===values.platform)&&(values.budget==='all'||(values.budget==='ready'&&i.ready)||(values.budget==='free'&&i.status==='free')))
 .sort((a,b)=>b.goals[values.goal]-a.goals[values.goal]||Number(b.ready)-Number(a.ready)||a.name.localeCompare(b.name)).slice(0,3);
  const label=app.querySelector('[data-goal="'+values.goal+'"]').textContent;
  statusLine.textContent=items.length?tr('Подходящие продукты: '+items.length+'. Причина подбора: '+label+'. Бесплатный первый шаг выше.','Matching products: '+items.length+'. Matched problem: '+label+'. Your free first step is above.'):tr('Готовых продуктов под эти условия пока нет. Не подменяем твою задачу рекламой — начни с бесплатного маршрута выше.','No products fit those settings. We will not substitute advertising for your need — use the free route above.');
  items.forEach((i,j)=>{let c=card(i,false);if(j===0)c.prepend(E('span',tr('Наиболее близкая задача','Closest problem match'),'s23-badge'));result.append(c)});
 }
 for(const key of Object.keys(values)) app.querySelectorAll('[data-'+key+']').forEach(b=>b.addEventListener('click',()=>{values[key]=b.dataset[key];app.querySelectorAll('[data-'+key+']').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));show()}));
 app.querySelector('[data-find]').addEventListener('click',show);show();
}
if(app.dataset.s23Mode==='compare'){
 const checks=Array.from(app.querySelectorAll('[data-pick]')),out=app.querySelector('[data-comparison]'),msg=app.querySelector('[data-compare-status]');
 const requested=new URLSearchParams(location.search).get('with');
 if(cat.some(i=>i.id===requested))checks.forEach(c=>c.checked=c.value===requested);
 function render(warning){const ids=checks.filter(c=>c.checked).map(c=>c.value);out.replaceChildren();ids.forEach(id=>{const i=cat.find(x=>x.id===id);if(i)out.append(card(i,true))});if(!ids.length)out.append(E('p',tr('Выбери продукты выше, чтобы увидеть сравнение.','Choose products above to compare.')));
 msg.textContent=warning||tr('Выбрано '+ids.length+' из 3.','Selected '+ids.length+' of 3.');
 checks.forEach(c=>{c.disabled=ids.length>=3&&!c.checked});
 }
 checks.forEach(c=>c.addEventListener('change',()=>{if(checks.filter(c=>c.checked).length>3){c.checked=false;render(tr('Максимум 3 продукта.','At most 3 products.'))}else render()}));
 app.querySelector('[data-clear]').addEventListener('click',()=>{checks.forEach(c=>c.checked=false);render();checks[0].focus()});render();
}
})();
