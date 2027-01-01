(() => {
  'use strict';
  const ru=document.documentElement.lang==='ru';
  const tr=(r,e)=>ru?r:e;
  const $=id=>document.getElementById('pw-'+id);
  if(!$('clock'))return;
  const read=key=>{try{return JSON.parse(localStorage.getItem('gintoks.practice.v1.'+key)||'null')}catch{return null}};
  const write=(key,val)=>{try{localStorage.setItem('gintoks.practice.v1.'+key,JSON.stringify(val))}catch{}};
  const bounded=(value,min,max,fallback=min)=>{const n=Number(value);return Number.isFinite(n)&&value!==''?Math.min(max,Math.max(min,n)):fallback};
  const hours=n=>new Intl.NumberFormat(ru?'ru-RU':'en-US',{maximumFractionDigits:2}).format(n)+tr(' ч',' h');
  const saveMarkdown=(name,text)=>{const url=URL.createObjectURL(new Blob([text+'\n'],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};

  // Capacity: only numeric fields are persisted.
  const dayInputs=[...document.querySelectorAll('[data-day]')];
  const defaults={days:[2,2,2,2,2,0,0],planned:8,buffer:20};
  let plan=read('plan');
  if(!plan||!Array.isArray(plan.days)||plan.days.length!==7)plan=defaults;
  function setPlan(p){
    dayInputs.forEach((el,i)=>el.value=bounded(p.days[i],0,24,defaults.days[i]));
    $('planned').value=bounded(p.planned,0,168,8);$('buffer').value=bounded(p.buffer,0,80,20);
  }
  function calculate(){
    const days=dayInputs.map(el=>bounded(el.value,0,24,0)),planned=bounded($('planned').value,0,168,0),buffer=bounded($('buffer').value,0,80,0);
    const total=days.reduce((a,b)=>a+b,0),reserve=total*buffer/100,net=total-reserve,balance=net-planned;
    return {days,planned,buffer,total,reserve,net,balance};
  }
  function showPlan(save=false){
    const p=calculate();
    for(const [id,value] of [['available',p.total],['reserve',p.reserve],['net',p.net],['balance',p.balance]])$(id).textContent=hours(value);
    $('load').value=p.net>0?Math.min(100,p.planned/p.net*100):p.planned>0?100:0;
    const s=$('plan-status');
    if(p.balance<-0.00001){s.textContent=tr('Перегрузка: убери ','Over budget: remove ')+hours(-p.balance);s.dataset.tone='warn'}
    else if(p.net<=0){s.textContent=tr('Нет рабочего бюджета. Добавь доступное время.','No working capacity. Add available time.');s.dataset.tone='warn'}
    else{s.textContent=p.balance>0.00001?tr('Можно добавить до ','Room for up to ')+hours(p.balance):tr('План укладывается ровно в бюджет.','The plan fits the budget exactly.');s.dataset.tone='ok'}
    if(save)write('plan',{days:p.days,planned:p.planned,buffer:p.buffer});
    return p;
  }
  setPlan(plan);showPlan();
  [...dayInputs,$('planned'),$('buffer')].forEach(el=>{
    el.addEventListener('input',()=>showPlan(true));
    el.addEventListener('change',()=>{el.value=bounded(el.value,Number(el.min),Number(el.max),0);showPlan(true)});
  });
  $('plan-reset').addEventListener('click',()=>{setPlan(defaults);showPlan(true)});
  $('plan-export').addEventListener('click',()=>{
    const p=calculate(),names=ru?['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье']:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    saveMarkdown('gintoks-week-plan.md',['# '+tr('План недели','Weekly capacity'),'',
      '| '+tr('День | Доступно |','Day | Available |'),'|---|---:|',
      ...p.days.map((n,i)=>'| '+names[i]+' | '+hours(n)+' |'),'',
      '- '+tr('Всего: ','Total: ')+hours(p.total),'- '+tr('Резерв: ','Reserve: ')+hours(p.reserve)+' ('+p.buffer+'%)',
      '- '+tr('Рабочий бюджет: ','Working budget: ')+hours(p.net),'- '+tr('План задач: ','Planned work: ')+hours(p.planned),
      '- '+tr('Остаток: ','Remaining: ')+hours(p.balance),'','## '+tr('Приоритеты','Priorities'),'- [ ] ','- [ ] ','- [ ] '].join('\n'));
  });

  // Prompt builder: do not persist input text or make requests.
  const promptFields=['task','context','format','limits','criteria'];
  const promptStatus=(text,tone='ok')=>{ $('prompt-status').textContent=text;$('prompt-status').dataset.tone=tone };
  function updatePromptButtons(){
    const enabled=$('output').value.trim().length>0;
    $('copy').disabled=!enabled;$('prompt-export').disabled=!enabled;
  }
  function makePrompt(){
    const values=Object.fromEntries(promptFields.map(k=>[k,$(k).value.trim()]));
    if(!values.task){promptStatus(tr('Сначала введи задачу.','Enter a task first.'),'warn');$('task').focus();return false}
    const sections=ru?[
      ['Задача',values.task],['Контекст и материалы',values.context||'[Добавь необходимые исходные данные]'],
      ['Формат результата',values.format||'[Укажи нужный формат]'],['Ограничения',values.limits||'Не выдумывай факты и отмечай неизвестное.'],
      ['Критерии готовности',values.criteria||'[Опиши измеримые признаки готового результата]'],
      ['Перед выполнением','Если существенных данных не хватает, задай уточняющие вопросы. Отделяй предположения от проверенных фактов. В конце сопоставь ответ с критериями готовности.']
    ]:[
      ['Task',values.task],['Context and materials',values.context||'[Add the required source information]'],
      ['Output format',values.format||'[Specify the intended format]'],['Constraints',values.limits||'Do not invent facts; flag unknowns.'],
      ['Acceptance criteria',values.criteria||'[Define measurable signs of a usable result]'],
      ['Before proceeding','Ask clarifying questions if essential information is missing. Separate assumptions from verified facts. Finally, check the result against the acceptance criteria.']
    ];
    $('output').value=sections.map(([title,text])=>'## '+title+'\n'+text).join('\n\n');
    updatePromptButtons();promptStatus(tr('Промпт собран. Проверь и замени плейсхолдеры.','Prompt ready. Review and replace the placeholders.'));
    return true;
  }
  $('build').addEventListener('click',makePrompt);
  $('output').addEventListener('input',()=>{updatePromptButtons();promptStatus('')});
  $('example').addEventListener('click',()=>{
    const example=ru?{
      task:'Подготовить структуру короткой статьи о еженедельном обзоре задач.',
      context:'Аудитория: начинающие пользователи Obsidian. Материалы: [вставь собственный список идей].',
      format:'Заголовок, короткое вступление, 4 раздела, пошаговый чек-лист.',
      limits:'До 600 слов. Не обещай гарантированную продуктивность. Не выдумывай исследования.',
      criteria:'Есть практический пример на 15 минут; указан следующий шаг; неподтверждённые утверждения отмечены.'
    }:{
      task:'Outline a short article about reviewing tasks weekly.',
      context:'Audience: new Obsidian users. Materials: [paste your own list of ideas].',
      format:'Title, short introduction, four sections and a step-by-step checklist.',
      limits:'Up to 600 words. Do not promise guaranteed productivity or invent research.',
      criteria:'Include a 15-minute practical example and one next action; flag unverified claims.'
    };
    if(promptFields.some(k=>$(k).value.trim())||$('output').value.trim()){
      if(!window.confirm(tr('Заменить текущий текст примером?','Replace the current text with an example?')))return;
    }
    promptFields.forEach(k=>$(k).value=example[k]);makePrompt();
  });
  $('prompt-reset').addEventListener('click',()=>{
    if((promptFields.some(k=>$(k).value.trim())||$('output').value.trim())&&!window.confirm(tr('Очистить черновик промпта?','Clear the prompt draft?')))return;
    promptFields.forEach(k=>$(k).value='');$('output').value='';updatePromptButtons();promptStatus('');$('task').focus();
  });
  $('copy').addEventListener('click',async()=>{
    try{if(!navigator.clipboard)throw Error('clipboard');await navigator.clipboard.writeText($('output').value);
      promptStatus(tr('Скопировано.','Copied.'));
    }catch{$('output').focus();$('output').select();promptStatus(tr('Текст выделен. Используй системную кнопку копирования.','Text selected. Use your system copy command.'))}
  });
  $('prompt-export').addEventListener('click',()=>saveMarkdown('gintoks-prompt.md',$('output').value));
  promptFields.forEach(k=>$(k).addEventListener('input',()=>{
    if($('output').value.trim())promptStatus(tr('Поля изменились. Собери промпт ещё раз, чтобы обновить его.','Fields changed. Build the prompt again to update it.'));
  }));
  updatePromptButtons();

  // Timer stores a bounded finite set of settings + timestamp-based session state, not personal data.
  const defaultConfig={focus:25,break:5,rounds:4};
  const safeConfig=c=>({
    focus:Math.round(bounded(c?.focus,1,120,25)),
    break:Math.round(bounded(c?.break,1,60,5)),
    rounds:Math.round(bounded(c?.rounds,1,12,4))
  });
  function idle(config=defaultConfig){return {config:safeConfig(config),mode:'idle',index:0,endsAt:0,remaining:0}}
  const count=s=>s.config.rounds*2-1;
  const phaseMs=s=>(s.index%2===0?s.config.focus:s.config.break)*60000;
  function restore(raw){
    const config=safeConfig(raw?.config);
    if(!raw||!['running','paused','complete'].includes(raw.mode)||!Number.isInteger(raw.index)||raw.index<0||raw.index>=config.rounds*2-1)return idle(config);
    let s={config,mode:raw.mode,index:raw.index,endsAt:Number(raw.endsAt),remaining:Number(raw.remaining)};
    if(s.mode==='complete')return {...s,index:count(s)-1,endsAt:0,remaining:0};
    if(s.mode==='running'&&(!Number.isFinite(s.endsAt)||s.endsAt<=0||s.endsAt>Date.now()+phaseMs(s)+1000))return idle(config);
    if(s.mode==='paused'&&(!Number.isFinite(s.remaining)||s.remaining<=0||s.remaining>phaseMs(s)))return idle(config);
    return s;
  }
  let timer=restore(read('timer'));
  const configInputs={focus:$('focus'),break:$('break'),rounds:$('rounds')};
  function showConfig(){Object.entries(configInputs).forEach(([k,el])=>el.value=timer.config[k])}
  function updateConfig(){if(timer.mode==='idle'||timer.mode==='complete'){
    timer=idle(safeConfig(Object.fromEntries(Object.entries(configInputs).map(([k,el])=>[k,el.value]))));write('timer',timer);renderTimer();
  }}
  const timeStr=ms=>{const secs=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')};
  // Walk elapsed boundaries using their original absolute times, so sleeping tabs recover
  // across any number of focus/break intervals (at most 23 transitions).
  function advance(t){
    if(timer.mode!=='running')return false;
    let changed=false;
    while(timer.mode==='running'&&t>=timer.endsAt){
      changed=true;
      if(timer.index+1>=count(timer)){timer={...timer,mode:'complete',remaining:0,endsAt:0};break}
      timer.index++;
      timer.endsAt+=phaseMs(timer);
    }
    if(changed)write('timer',timer);
    return changed;
  }
  let lastSegments='';
  function renderTimer(){
    const now=Date.now();advance(now);
    const {mode,index,config}=timer,phase=index%2===0?'focus':'break',ms=phaseMs(timer);
    const remaining=mode==='running'?Math.min(ms,Math.max(0,timer.endsAt-now)):mode==='paused'?timer.remaining:mode==='complete'?0:ms;
    const status=mode==='idle'?tr('Готов к старту','Ready to start'):mode==='complete'?tr('Серия завершена','Series complete'):mode==='paused'?tr('Пауза · ','Paused · ')+(phase==='focus'?tr('Фокус','Focus'):tr('Перерыв','Break')):phase==='focus'?tr('Фокус','Focus'):tr('Перерыв','Break');
    if($('phase').textContent!==status)$('phase').textContent=status;
    $('round-progress').textContent=(mode==='complete'?config.rounds:Math.floor(index/2)+1)+' / '+config.rounds;
    $('clock').textContent=timeStr(remaining);$('timer-progress').value=Math.min(100,Math.max(0,(ms-remaining)/ms*100));$('timer-results').dataset.phase=mode==='complete'?'complete':phase;
    $('start').textContent=mode==='running'?tr('Пауза','Pause'):mode==='paused'?tr('Продолжить','Resume'):tr('Старт','Start');
    Object.values(configInputs).forEach(el=>el.disabled=mode==='running'||mode==='paused');
    const mark=[mode,index,config.rounds].join(',');
    if(mark!==lastSegments){
      lastSegments=mark;const segments=document.createDocumentFragment();
      for(let i=0;i<config.rounds;i++){const span=document.createElement('span');span.dataset.state=mode==='complete'||i<Math.floor(index/2)||(phase==='break'&&i===Math.floor(index/2))?'complete':i===Math.floor(index/2)&&mode!=='idle'?'active':'pending';segments.append(span)}
      $('segments').replaceChildren(segments);
    }
  }
  showConfig();renderTimer();
  Object.values(configInputs).forEach(el=>el.addEventListener('change',()=>{updateConfig();showConfig()}));
  $('start').addEventListener('click',()=>{
    const now=Date.now();advance(now);
    if(timer.mode==='running'){timer={...timer,mode:'paused',remaining:Math.max(1,timer.endsAt-now),endsAt:0}}
    else if(timer.mode==='paused'){timer={...timer,mode:'running',endsAt:now+timer.remaining,remaining:0}}
    else{
      updateConfig();showConfig();
      timer={...timer,index:0,mode:'running',endsAt:now+timer.config.focus*60000,remaining:0};
    }
    write('timer',timer);renderTimer();
  });
  $('stop').addEventListener('click',()=>{
    if((timer.mode==='running'||timer.mode==='paused')&&!window.confirm(tr('Завершить текущую серию и сбросить таймер?','Finish the current series and reset the timer?')))return;
    timer=idle(timer.config);write('timer',timer);showConfig();renderTimer();
  });
  setInterval(renderTimer,300);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderTimer()}});
  addEventListener('pageshow',renderTimer);
  addEventListener('storage',e=>{
    if(e.key==='gintoks.practice.v1.timer'){timer=restore(read('timer'));showConfig();renderTimer()}
    else if(e.key==='gintoks.practice.v1.plan'){const p=read('plan');if(p&&Array.isArray(p.days)&&p.days.length===7){setPlan(p);showPlan()}}
  });
})();
