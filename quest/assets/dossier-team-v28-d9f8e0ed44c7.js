(()=>{'use strict';
const L=(ru,en)=>({ru,en}), append=(parent,tag,text,cl)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cl)e.className=cl;parent.append(e);return e;};
const makeButton=(parent,text,fn)=>{const b=append(parent,'button',text,'gt-team-button');b.type='button';b.addEventListener('click',fn);return b;};
function roleStage(ctx){
 const {host,state,t,save,complete}=ctx;host.replaceChildren();
 const wrap=append(host,'div','','gt-team-lab');
 append(wrap,'p',t('Локальный кооператив: передавайте один экран друг другу. Здесь нет сетевой комнаты или синхронизации телефонов.','Local co-op: pass one screen between players. This mode does not connect or sync phones.'),'gt-team-note');
 const tabs=append(wrap,'div','','gt-team-tabs');state.role=state.role==='archive'?'archive':'signal';
 const role=state.role;
 for(const [id,title] of [['signal',t('Приборы','Sensors')],['archive',t('Архив','Archive')]]){
  const b=makeButton(tabs,title,()=>{state.role=id;save();roleStage(ctx)});b.setAttribute('aria-pressed',String(role===id));
 }
 append(wrap,'h3',role==='signal'?t('Измерительная лаборатория','Sensor lab'):t('Журнал разрешений','Permit archive'));
 append(wrap,'p',role==='signal'?t('В 19:42 два датчика одновременно теряют давление. Найди ветку, где показания снизились ниже 30 на обоих приборах.','At 19:42 both pressure readings drop. Find the branch where BOTH probes read below 30.'):t('В 19:42 действовало ровно одно разрешение. Найди номер допуска, действующий не только после 19:42 или до него.','Exactly one permit was active at 19:42. Identify the permit whose window contains that time.'));
 const rows=role==='signal'?[['N-17','51 / 25'],['M-24','22 / 26'],['R-09','54 / 53']]:[['A-16','19:15–19:40'],['D-31','19:40–19:50'],['C-12','19:43–20:00']];
 const right=role==='signal'?'M-24':'D-31';
 const table=append(wrap,'div','','gt-team-readings');
 for(const [label,value] of rows){
   const b=makeButton(table,'',()=>{if(label===right){state[role+'Done']=true;state[role+'Result']=label;state.feedback=t('Результат записан. Передай экран второму специалисту.','Finding recorded. Pass the screen to the other specialist.');save();roleStage(ctx)}else{state.feedback=t('Проверь оба условия, а не только одно.','Check both conditions, not just one.');save();roleStage(ctx)}});
   append(b,'strong',label);append(b,'span',value);b.setAttribute('aria-pressed',String(state[role+'Done']&&label===right));
 }
 const result=append(wrap,'div','','gt-team-status');
 result.setAttribute('aria-live','polite');
 append(result,'p',state.feedback||t('Результаты передаются в общую сводку после проверки.','Verified findings are added to the shared brief.'));
 append(result,'p',t('Приборы: ','Sensors: ')+(state.signalDone?'✓':'…')+' · '+t('Архив: ','Archive: ')+(state.archiveDone?'✓':'…'));
 if(state.signalDone&&state.archiveDone)makeButton(wrap,t('Объединить результаты','Combine findings'),()=>complete(t('Приборы: M-24. Допуск: D-31.','Sensors: M-24. Permit: D-31.')));
}
function combine(ctx){
 const {host,state,t,save,complete}=ctx;host.replaceChildren();const wrap=append(host,'div','','gt-team-lab');
 append(wrap,'h3',t('Стол координатора','Coordinator desk'));
 append(wrap,'p',t('Сверь две независимые находки: ветку M-24 и действующий допуск D-31. В журнале маршрутов три пересечения. Выбери то, которое подтверждают оба специалиста.','Cross-check the independent findings M-24 and D-31. Pick the one route supported by both specialists.'));
 for(const [label,value,answer] of [[t('Северный шлюз','North gate'),'M-24 / C-12',false],[t('Обходной клапан','Bypass valve'),'M-24 / D-31',true],[t('Южный насос','South pump'),'N-17 / D-31',false]]){
  const b=makeButton(wrap,'',()=>{if(answer)complete(t('Подтверждён обходной клапан.','Bypass valve confirmed.'));else{state.feedback=t('Совпадения только одной находки недостаточно.','One matching finding is not enough.');save();combine(ctx)}});
  append(b,'strong',label);append(b,'span',value);
 }
 if(state.feedback){const out=append(wrap,'p',state.feedback,'gt-team-status');out.setAttribute('aria-live','polite')}
}
function conclude(ctx){
 const {host,state,t,save,complete}=ctx;host.replaceChildren();const wrap=append(host,'div','','gt-team-lab');
 append(wrap,'h3',t('Передать объяснение оператору','Send the operator an explanation'));
 append(wrap,'p',t('Датчики подтвердили падение давления на M-24, журнал подтвердил допуск D-31, а маршрут указывает на обходной клапан. Какой вывод наиболее обоснован?','Both probes confirm pressure loss at M-24, the archive confirms permit D-31, and the route points to the bypass valve. What is the supported conclusion?'));
 for(const [text,ok] of [[t('Ложный сигнал одного датчика','A single faulty probe'),false],[t('Случайный сбой неподключённой ветки','Random fault on an unrelated branch'),false],[t('Согласованное обслуживание обходного клапана','Authorized bypass-valve maintenance'),true],[t('Недостаточно данных даже для локализации','Not enough data even to locate the event'),false]]){
  makeButton(wrap,text,()=>{if(ok)complete(t('Командная сводка принята.','Team brief accepted.'));else{state.feedback=t('Проверь, объясняет ли гипотеза обе находки и маршрут.','Check whether the hypothesis explains both findings and the route.');save();conclude(ctx)}});
 }
 if(state.feedback){const out=append(wrap,'p',state.feedback,'gt-team-status');out.setAttribute('aria-live','polite')}
}
(window.GTNewCaseModules??=[]).push({id:'team-greenhouse',title:L('Лаборатория: сигнал в оранжерее','Lab: greenhouse signal'),summary:L('Два специалиста, два независимых прибора и единственное пересечение. Кооператив на одном экране.','Two specialists, two independent instruments and one intersection. Single-screen co-op.'),intro:L('Пока вечерняя смена изучала показания, климатическая станция выдала противоречивый отчёт. Чтобы доказать причину, распределите роли: один ищет отклонение датчиков, второй исследует журнал, а затем сравните результаты. Локальная версия позволяет передавать устройство между игроками.','The evening shift received a contradictory climate report. Split roles: one player examines the sensors, another investigates the archive, then compare findings. The local version supports passing one device between players.'),level:'medium',minutes:12,mechanics:[L('Роли','Roles'),L('Приборы','Instruments'),L('Сверка результатов','Cross-check')],stages:[{id:'separate',title:L('Два прибора','Two instruments'),story:L('Выберите роли и по очереди установите независимые факты.','Choose roles and establish independent facts in turn.'),hint:L('Приборы: оба измерения ниже 30. Архив: 19:42 должно входить в окно.','Sensors: both readings below 30. Archive: the window must contain 19:42.'),render:roleStage},{id:'combine',title:L('Общая сводка','Shared brief'),story:L('Сопоставьте подтверждённые находки с картой маршрутов.','Match the verified findings to the route map.'),hint:L('Нужно одновременное совпадение обоих кодов.','Both codes must match.'),render:combine},{id:'report',title:L('Заключение','Conclusion'),story:L('Оператор ждёт итоговое объяснение.','The operator is waiting for your conclusion.'),hint:L('Один неисправный датчик не объяснит оба значения.','One faulty probe cannot explain both readings.'),render:conclude}],ending:L('Вы доказали, что показания отражали согласованное обслуживание. Разные приборы, одна проверенная причина.','You established that the readings reflected authorized maintenance. Separate instruments, one verified explanation.')});
})();
