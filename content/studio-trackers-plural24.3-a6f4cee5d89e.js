(() => {
  'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

  const KEY = 'gintoks-trackers-v1';
  const MAX_ITEMS = 50;
  const MAX_VALUE = 100000;
  const MAX_DATES = 800;
  const TYPES = new Set(['habit', 'study', 'project']);
  const MODES = new Set(['days', 'amount']);
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const pad = n => String(n).padStart(2, '0');
  const validText = (s, max) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
  function dateKey(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function parseDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const [y, m, d] = s.split('-').map(Number);
    if (y < 1900 || y > 9998) return null;
    const out = new Date(y, m - 1, d, 12);
    return dateKey(out) === s ? out : null;
  }
  function shiftDate(d, offset) { const result = new Date(d.getTime()); result.setDate(result.getDate() + offset); return result; }
  function monday(d = new Date()) { const mid = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); return shiftDate(mid, -(mid.getDay() + 6) % 7); }
  function weekKeys(start) { return Array.from({length:7}, (_, i) => dateKey(shiftDate(start, i))); }
  function numeric(value, min, max) { return Number.isInteger(value) && value >= min && value <= max; }
  function validateItem(raw, today = dateKey()) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.id !== 'string' || !/^[a-zA-Z0-9_-]{1,70}$/.test(raw.id || '') || !TYPES.has(raw.type) || !MODES.has(raw.mode)) return null;
    const title = validText(raw.title, 80);
    if (!title || !numeric(raw.target, 1, raw.mode === 'days' ? 7 : MAX_VALUE)) return null;
    const unit = raw.mode === 'amount' ? validText(raw.unit, 18) : '';
    if (raw.mode === 'amount' && !unit) return null;
    const days = Object.create(null);
    if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
      const valid = Object.keys(raw.days).filter(k => parseDate(k) && k <= today && numeric(raw.days[k], 1, raw.mode === 'days' ? 1 : MAX_VALUE)).sort().slice(-MAX_DATES);
      for (const k of valid) days[k] = raw.days[k];
    }
    return {id: raw.id, title, type: raw.type, mode: raw.mode, target: raw.target, unit, created: parseDate(raw.created) && raw.created <= today ? raw.created : today, days};
  }
  function decode(raw, today=dateKey()) {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || !Array.isArray(parsed.items)) throw new Error('Invalid tracker state');
    const seen = new Set(), items=[];
    for (const input of parsed.items.slice(0, MAX_ITEMS)) {
      const item = validateItem(input, today);
      if (!item || seen.has(item.id)) continue;
      items.push(item); seen.add(item.id);
    }
    return {version:1,items};
  }
  function weekTotal(item, keys) { return keys.reduce((sum,k) => sum + (item.days[k] || 0), 0); }
  function reached(item, keys) { return weekTotal(item, keys) >= item.target; }
  function streak(item,today=dateKey()) {
    let d=parseDate(today), n=0;
    if (!item.days[today]) d=shiftDate(d,-1);
    while (item.days[dateKey(d)] && n<=MAX_DATES) { n++; d=shiftDate(d,-1); }
    return n;
  }
  function csvCell(value) {
    let s = String(value ?? '');
    // Protect spreadsheet imports from formulas after leading whitespace/control characters.
    if (/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function csvFor(items, labels) {
    const rows=[labels.columns];
    for (const item of items) {
      const dates=Object.keys(item.days).sort();
      const base=[item.title, labels.types[item.type], labels.modes[item.mode], item.target, item.mode==='days'?labels.days:item.unit];
      if (!dates.length) rows.push([...base,'','']);
      else for(const day of dates) rows.push([...base,day,item.days[day]]);
    }
    return '\ufeff'+ rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
  }
  function mdText(text) { return String(text??'').replace(/[\r\n]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\\`*_{}\[\]#|!]/g,'\\$&'); }
  function mdFor(items, labels, today=dateKey()) {
    const out=[`# ${labels.heading}`, '', `${labels.exported}: ${today}`, '', labels.note, ''];
    for (const item of items) {
      const dates=Object.keys(item.days).sort();
      out.push(`## ${mdText(item.title)}`, '', `${labels.category}: ${labels.types[item.type]}`, `${labels.measure}: ${labels.modes[item.mode]}`, `${labels.goal}: ${item.target} ${mdText(item.mode==='days'?tr(gtPluralRU(item.target,"день","дня","дней"),labels.days):item.unit)}`, '', `| ${labels.date} | ${labels.progress} |`, '| --- | ---: |');
      if (!dates.length) out.push(`| ${labels.empty} | — |`);
      else for (const k of dates) out.push(`| ${k} | ${item.days[k]} |`);
      out.push('');
    }
    return out.join('\n')+'\n';
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports={KEY,validateItem,decode,dateKey,parseDate,monday,shiftDate,weekKeys,weekTotal,reached,streak,csvCell,csvFor,mdFor};
  }
  if (typeof document === 'undefined') return;
  const byId = id => document.getElementById(id);
  const form=byId('tracker-form');
  if (!form) return;
  const ru=document.documentElement.lang==='ru';
  const locale=ru?'ru-RU':'en-GB';
  const tr=(r,e)=>ru?r:e;
  const labels={
    types:{habit:tr('Привычки','Habits'),study:tr('Обучение','Learning'),project:tr('Цели и проекты','Goals & projects')},
    modes:{days:tr('Дни','Days'),amount:tr('Количество','Amount')},
    days:tr('дн.','days'),columns:ru?['Название','Категория','Измерение','Цель за неделю','Единица','Дата','Прогресс']:['Name','Category','Measurement','Weekly goal','Unit','Date','Progress'],
    heading:tr('Мои трекеры','My trackers'),exported:tr('Экспорт от','Exported on'),category:tr('Категория','Category'),measure:tr('Измерение','Measurement'),goal:tr('Текущая недельная цель','Current weekly goal'),date:tr('Дата','Date'),progress:tr('Прогресс','Progress'),empty:tr('Пока нет записей','No records yet'),note:tr('Недельная цель отражает текущие настройки; история содержит фактические отметки.','The weekly goal reflects current settings; history contains actual recorded values.')
  };
  const nf=new Intl.NumberFormat(locale,{maximumFractionDigits:0});
  const df=new Intl.DateTimeFormat(locale,{day:'numeric', month:'short',year:'numeric'});
  const weekday=new Intl.DateTimeFormat(locale,{weekday:'short'});
  const fullDate=new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const nowKey=()=>dateKey();
  let state={version:1,items:[]};
  let storageWarning='';
  function readStorage() {
    try {const raw=localStorage.getItem(KEY);return raw===null?{version:1,items:[]}:decode(raw,nowKey());}
    catch(e){storageWarning=tr('Локальные данные недоступны или повреждены. Экспортируй записи перед закрытием страницы.','Local data is unavailable or invalid. Export your records before closing the page.');return {version:1,items:[]};}
  }
  state=readStorage();
  let weekStart=monday(), editing=null;
  const titleField=byId('tracker-title'),typeField=byId('tracker-type'),modeField=byId('tracker-mode'),targetField=byId('tracker-target'),unitField=byId('tracker-unit'),filter=byId('tracker-filter');
  const announce=message=>{byId('tracker-status').textContent=message;};
  function save() {
    try {localStorage.setItem(KEY,JSON.stringify(state)); storageWarning='';}
    catch(e){storageWarning=tr('Не удалось сохранить в браузере. Скачай историю прежде, чем закрыть страницу.','Browser storage failed. Download your history before closing the page.');}
    byId('storage-status').textContent=storageWarning;
  }
  byId('storage-status').textContent=storageWarning;
  function el(tag,klass,text) { const n=document.createElement(tag); if(klass)n.className=klass;if(text!==undefined)n.textContent=text;return n; }
  function control(label, className='', fn) { const b=el('button',`ct-button secondary ${className}`.trim(),label);b.type='button';b.addEventListener('click',fn);return b; }
  const nextId=()=>{try{return crypto.randomUUID();}catch(e){return 't-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);}};
  function syncForm(changeTarget=false) {
    const days=modeField.value==='days';
    byId('target-text').textContent=days?tr('Цель: дней за неделю (1–7)','Goal: days per week (1–7)'):tr('Цель за неделю (1–100 000)','Weekly goal (1–100,000)');
    targetField.max=days?'7':String(MAX_VALUE);
    if(changeTarget)targetField.value=days?'5':typeField.value==='study'?'150':'8';
    byId('unit-label').hidden=days;unitField.required=!days;unitField.disabled=days;
    if(changeTarget&&!days)unitField.value=typeField.value==='study'?tr('мин','min'):tr('задач','tasks');
    byId('mode-help').textContent=modeField.disabled?tr('Чтобы сохранить историю, тип измерения нельзя менять после записи. Можно создать новый трекер. Текущая цель применяется ко всем неделям.','To preserve history, measurement is locked after logging. Create a new tracker for a different measurement. The current goal applies to all displayed weeks.'):(days?tr('Отмечай дни, когда выполнил задачу.','Mark the days on which you completed the task.'):tr('Вводи целое число за каждый день. Например, суммарно 150 минут за неделю.','Enter a whole number for each day, for example 150 total minutes per week.'));
  }
  function resetForm(moveFocus=false) {
    editing=null;form.reset();modeField.disabled=false; targetField.value='5';unitField.value='';
    byId('editor-title').textContent=tr('Добавь трекер','Add a tracker');byId('tracker-submit').textContent=tr('Создать трекер','Create tracker');byId('tracker-cancel').hidden=true;
    syncForm(); if(moveFocus)titleField.focus();
  }
  function edit(item) {
    editing=item.id;titleField.value=item.title;typeField.value=item.type;modeField.value=item.mode;modeField.disabled=Object.keys(item.days).length>0;targetField.value=String(item.target);unitField.value=item.unit;
    byId('editor-title').textContent=tr('Редактируй трекер','Edit tracker');byId('tracker-submit').textContent=tr('Сохранить','Save changes');byId('tracker-cancel').hidden=false;
    syncForm(); titleField.focus();byId('tracker-editor').scrollIntoView({block:'start'});
  }
  modeField.addEventListener('change',()=>syncForm(true));
  typeField.addEventListener('change',()=>{
    if(editing||modeField.disabled)return;
    modeField.value=typeField.value==='habit'?'days':'amount';syncForm(true);
  });
  byId('tracker-cancel').addEventListener('click',()=>resetForm(true));
  const examples={habit:{title:tr('Читать книги','Read books'),type:'habit',mode:'days',target:5,unit:''},study:{title:tr('Учить язык','Learn a language'),type:'study',mode:'amount',target:150,unit:tr('мин','min')},project:{title:tr('Завершить задачи проекта','Complete project tasks'),type:'project',mode:'amount',target:8,unit:tr('задач','tasks')}};
  for(const button of document.querySelectorAll('[data-example]')) button.addEventListener('click',()=>{
    if(editing&&!confirm(tr('Отменить текущее редактирование и открыть пример?','Cancel the current edit and open an example?')))return;
    resetForm();const ex=examples[button.dataset.example];titleField.value=ex.title;typeField.value=ex.type;modeField.value=ex.mode;targetField.value=ex.target;unitField.value=ex.unit;syncForm();titleField.focus();
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const old=editing?state.items.find(i=>i.id===editing):null;
    if(editing&&!old){announce(tr('Трекер больше не существует.','This tracker no longer exists.'));resetForm();return;}
    if(!old&&state.items.length>=MAX_ITEMS){announce(tr('Максимум 50 трекеров. Удали ненужный.','Maximum 50 trackers. Delete an unused one.'));return;}
    const item=validateItem({id:old?old.id:nextId(),title:titleField.value,type:typeField.value,mode:old&&Object.keys(old.days).length?old.mode:modeField.value,target:Number(targetField.value),unit:unitField.value,created:old?old.created:nowKey(),days:old?old.days:{}},nowKey());
    if(!item){announce(tr('Проверь название, цель и единицу измерения.','Check the name, goal and unit.'));return;}
    if(old)state.items[state.items.indexOf(old)]=item;else state.items.push(item);
    filter.value='all';save();resetForm();render();announce(old?tr('Трекер обновлён.','Tracker updated.'):tr('Трекер создан.','Tracker created.'));
  });
  function updateWeekText() {
    const last=shiftDate(weekStart,6);byId('week-range').textContent=`${df.format(weekStart)} — ${df.format(last)}`;
    const curr=dateKey(monday());byId('week-next').disabled=dateKey(weekStart)>=curr;byId('week-current').disabled=dateKey(weekStart)===curr;
    byId('week-prev').disabled=dateKey(weekStart)<=dateKey(shiftDate(monday(),-728));
  }
  function updateOverview(keys=weekKeys(weekStart)) {
    const n=state.items.length;byId('overview-items').textContent=nf.format(n);byId('overview-targets').textContent=`${state.items.filter(i=>reached(i,keys)).length}/${n}`;
    byId('overview-progress').textContent=(n?Math.floor(state.items.reduce((s,i)=>s+Math.min(1,weekTotal(i,keys)/i.target),0)/n*100):0)+'%';
    byId('export-csv').disabled=!n;byId('export-md').disabled=!n;byId('clear-trackers').disabled=!n;
  }
  function setValue(item,k,value) {
    if(!parseDate(k)||k>nowKey()||!numeric(value,0,item.mode==='days'?1:MAX_VALUE))return false;
    if(value===0)delete item.days[k];
    else if(!item.days[k]&&Object.keys(item.days).length>=MAX_DATES){announce(tr('Достигнут лимит истории (800 дней). Экспортируй записи и освободи место.','History limit reached (800 days). Export records and free up space.'));return false;}
    else item.days[k]=value;
    save();updateOverview();return true;
  }
  function card(item,keys) {
    const article=el('article','studio-panel tracker-card');article.dataset.trackerId=item.id;
    const head=el('div','tracker-card-head'),title=el('div'),badge=el('span','studio-badge',labels.types[item.type]),h3=el('h3','',item.title);
    title.append(badge,h3); const actions=el('div','tracker-card-actions');
    const editButton=control(tr('Изменить','Edit'),'',()=>edit(item));editButton.setAttribute('aria-label',`${tr('Изменить','Edit')} ${item.title}`);
    const removeButton=control(tr('Удалить','Delete'),'tracker-destructive',()=>{
      if(!confirm(tr('Удалить трекер и всю его историю?','Delete this tracker and all its history?')+'\n'+item.title))return;
      state.items=state.items.filter(i=>i.id!==item.id);if(editing===item.id)resetForm();save();render();announce(tr('Трекер удалён.','Tracker deleted.'));
    });removeButton.setAttribute('aria-label',`${tr('Удалить','Delete')} ${item.title}`);actions.append(editButton,removeButton);head.append(title,actions);article.append(head);
    const row=el('div','tracker-progress-row'),label=el('span','',tr('Прогресс за неделю','Weekly progress')),amount=el('strong'),result=el('span','tracker-achieved');result.setAttribute('aria-live','polite');
    row.append(label,amount,result);const bar=el('progress','tracker-progress');bar.max=item.target;bar.setAttribute('aria-label',tr('Прогресс за неделю','Weekly progress')+' '+item.title);
    article.append(row,bar);const grid=el('div','tracker-week-grid');article.append(grid);
    const totals=el('div','tracker-totals');article.append(totals);
    const unit=item.mode==='days'?labels.days:item.unit;const unitFor=n=>item.mode==='days'?tr(gtPluralRU(n,"день","дня","дней"),labels.days):item.unit;
    function refresh() {
      const total=weekTotal(item,keys);amount.textContent=`${nf.format(total)} / ${nf.format(item.target)} ${unitFor(item.target)}`;bar.value=clamp(total,0,item.target);
      bar.setAttribute('aria-valuetext',`${nf.format(total)} / ${nf.format(item.target)} ${unitFor(item.target)}`);result.textContent=total>=item.target?tr('✓ Цель достигнута','✓ Goal reached'):'';
      totals.replaceChildren();const active=Object.keys(item.days).length,totalAll=Object.values(item.days).reduce((a,b)=>a+b,0);
      for(const [k,v] of [[tr('Активные дни','Active days'),nf.format(active)],[tr('Всего','Lifetime total'),`${nf.format(totalAll)} ${unitFor(totalAll)}`],[tr('Текущая серия','Current streak'),`${nf.format(streak(item,nowKey()))} ${tr(gtPluralRU(streak(item,nowKey()),"день","дня","дней"),labels.days)}`]]){
        const span=el('span','',k+': ');span.append(el('strong','',v));totals.append(span);
      }
    }
    for(const k of keys) {
      const d=parseDate(k);const day=el('div','tracker-day'+(k===nowKey()?' tracker-is-today':''));
      day.append(el('span','tracker-day-date',weekday.format(d)),el('span','tracker-day-number',String(d.getDate())));
      const dayLabel=`${item.title}: ${fullDate.format(d)}`;
      if(item.mode==='days'){
        const btn=el('button','',item.days[k]?'✓':'–');btn.type='button';btn.setAttribute('aria-pressed',String(!!item.days[k]));btn.setAttribute('aria-label',dayLabel);btn.disabled=k>nowKey();
        btn.addEventListener('click',()=>{if(setValue(item,k,item.days[k]?0:1)){btn.textContent=item.days[k]?'✓':'–';btn.setAttribute('aria-pressed',String(!!item.days[k]));refresh();}});day.append(btn);
      } else {
        const input=el('input');input.type='number';input.min='0';input.max=String(MAX_VALUE);input.step='1';input.inputMode='numeric';input.value=item.days[k]?String(item.days[k]):'';input.placeholder='0';input.disabled=k>nowKey();input.setAttribute('aria-label',`${dayLabel} (${unit})`);
        input.addEventListener('change',()=>{
          const val=input.value.trim()===''?0:Number(input.value);
          if(input.validity.badInput||!numeric(val,0,MAX_VALUE)){input.setAttribute('aria-invalid','true');announce(tr('Введите целое число от 0 до 100 000.','Enter a whole number from 0 to 100,000.'));input.value=item.days[k]?String(item.days[k]):'';input.removeAttribute('aria-invalid');return;}
          if(setValue(item,k,val)){input.value=val===0?'':String(val);input.removeAttribute('aria-invalid');refresh();}else input.value=item.days[k]?String(item.days[k]):'';
        });day.append(input);
      }
      grid.append(day);
    }
    refresh();return article;
  }
  function render(){
    const keys=weekKeys(weekStart); updateWeekText();updateOverview(keys);const list=byId('tracker-list');list.replaceChildren();
    const visible=state.items.filter(i=>filter.value==='all'||i.type===filter.value);const empty=byId('tracker-empty');empty.hidden=visible.length>0;
    if(!visible.length)empty.textContent=state.items.length?tr('В этой категории пока нет трекеров.','No trackers in this category yet.'):tr('Пока нет трекеров. Создай свой или используй готовый пример в редакторе.','No trackers yet. Create one or use a quick example in the editor.');
    for(const item of visible)list.append(card(item,keys));
  }
  byId('week-prev').addEventListener('click',()=>{if(!byId('week-prev').disabled){weekStart=shiftDate(weekStart,-7);render();}});
  byId('week-next').addEventListener('click',()=>{if(!byId('week-next').disabled){weekStart=shiftDate(weekStart,7);render();}});
  byId('week-current').addEventListener('click',()=>{weekStart=monday();render();});filter.addEventListener('change',render);
  function download(name,content,type){
    try{const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const link=el('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);announce(tr('Файл подготовлен.','File prepared.'));}
    catch(e){announce(tr('Не удалось подготовить файл.','Could not prepare the file.'));}
  }
  byId('export-csv').addEventListener('click',()=>download(`gintoks-trackers-${nowKey()}.csv`,csvFor(state.items,labels),'text/csv;charset=utf-8'));
  byId('export-md').addEventListener('click',()=>download(`gintoks-trackers-${nowKey()}.md`,mdFor(state.items,labels,nowKey()),'text/markdown;charset=utf-8'));
  byId('clear-trackers').addEventListener('click',()=>{
    if(!confirm(tr('Удалить ВСЕ трекеры и историю из этого браузера? Это нельзя отменить.','Delete ALL trackers and history from this browser? This cannot be undone.')))return;
    state={version:1,items:[]};save();filter.value='all';resetForm();render();announce(tr('Все трекеры удалены.','All trackers deleted.'));
  });
  window.addEventListener('storage',e=>{if(e.key!==KEY)return;try{state=e.newValue===null?{version:1,items:[]}:decode(e.newValue,nowKey());if(editing&&!state.items.some(i=>i.id===editing)){resetForm();}else if(editing){resetForm();announce(tr('Данные изменились во вкладке. Открой редактирование заново.','Data changed in another tab. Open the editor again.'));}render();}catch(e){announce(tr('Не удалось загрузить данные другой вкладки.','Could not load data from another tab.'));}});
  syncForm();render();
})();
