(()=>{'use strict';
const L=(ru,en)=>({ru,en}),modules=window.GTNewCaseModules??=[];
const E=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a};
const mk=(id,title,story,hint,render)=>({id,title,story,hint,render});
function panel(ctx,head,lead,done){
 const lang=ctx.lang==='en'?'en':'ru',x=v=>v?.[lang]??'',s=ctx.state,save=()=>ctx.save();
 const box=E('section',undefined,'gt-cr-panel');ctx.host.replaceChildren(box);
 box.append(E('h3',x(head),'gt-cr-heading'),E('p',x(lead),'gt-cr-lead'));
 const feedback=E('p','','gt-cr-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const actions=E('div',undefined,'gt-cr-actions');let completed=false;
 const button=(label,fn,primary=false)=>{const b=E('button',x(label),'gt-cr-btn'+(primary?' primary':''));b.type='button';b.addEventListener('click',fn);return b};
 const block=()=>{const b=E('div',undefined,'gt-cr-block');box.append(b);return b};
 const record=(parent,label,title,description,fields=[])=>{const a=E('article',undefined,'gt-cr-record');a.append(E('span',label,'gt-cr-code'),E('strong',x(title)),E('p',x(description)));for(const[k,v]of fields){const r=E('div',undefined,'gt-cr-fact');r.append(E('span',x(k)),E('b',typeof v==='string'?v:x(v)));a.append(r)}parent.append(a);return a};
 const assert=(valid,wrong)=>{if(completed)return;if(!valid){feedback.dataset.error='true';feedback.textContent=x(wrong??L('Вывод не подтверждён: сопоставь материалы ещё раз.','Finding not supported: compare the materials again.'));return}completed=true;feedback.dataset.error='false';feedback.textContent=x(L('Заключение проверено.','Finding verified.'));ctx.complete(x(done));};
 const verify=(label,fn)=>{actions.append(button(label,fn,true));box.append(actions,feedback)};
 return {x,s,save,box,button,block,record,assert,verify,actions,feedback}
}
function selectButton(U,parent,options){
 const selection=new Set(Array.isArray(U.s.selected)?U.s.selected.filter(id=>options.some(o=>o.id===id)):[]);
 const update=()=>parent.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String(selection.has(b.dataset.option))));
 for(const o of options){const b=U.button(o.text,()=>{if(selection.has(o.id))selection.delete(o.id);else selection.add(o.id);U.s.selected=[...selection];U.save();update()});b.dataset.option=o.id;parent.append(b)}
 update();return selection;
}
function formRows(U,rows){
 const box=U.block(),map=U.s.matches&&typeof U.s.matches==='object'&&!Array.isArray(U.s.matches)?U.s.matches:{};
 for(const r of rows){const label=E('label',undefined,'gt-cr-match');label.append(E('span',U.x(r.text)));const select=E('select');select.dataset.field=r.id;const blank=E('option',U.x(L('Выбери вариант','Choose an option')));blank.value='';select.append(blank);for(const opt of r.options){const el=E('option',typeof opt.text==='string'?opt.text:U.x(opt.text));el.value=opt.id;select.append(el)}select.value=r.options.some(o=>o.id===map[r.id])?map[r.id]:'';select.addEventListener('change',()=>{map[r.id]=select.value;U.s.matches={...map};U.save()});label.append(select);box.append(label)}
 return ()=>rows.every(r=>map[r.id]===r.answer)
}
const s1=mk('fragments',L('01. Разорванная запись','01. The torn record'),L('Когда зал планетария погрузился в странную тишину, дежурный сообщил о едином сбое. Но копия журнала повреждена: заголовок и концовка сохранились отдельно, остальное лежит вперемешку. Это учебная вымышленная запись, а не техническая работа с настоящими файлами.','When the planetarium fell strangely silent, the attendant reported one combined failure. But the copy of the log is damaged: its header and end survived, while the middle fragments are scrambled. This is a fictional learning record, not a real-file repair procedure.'),L('Сначала найди начало A0. Правый код каждого блока должен совпасть с левым кодом следующего. Конечный код — Z9; лишний черновик не ведёт к нему.','Find the A0 start first. The right code of every block must match the next left code. The end code is Z9; the spare draft does not lead there.'),ctx=>{
 const U=panel(ctx,L('Восстанови запись из четырёх фрагментов','Restore the record from four fragments'),L('Нужны ровно четыре блока. Начало: A0. Конец: Z9. Стыкуй правые и левые игровые метки; один фрагмент лишний.','Use exactly four blocks. Start: A0. End: Z9. Match the toy right and left labels; one fragment is extra.'),L('Восстановлено: 20:12, звуковая дорожка, пауза по расписанию T7.','Restored: 20:12, audio track, scheduled pause T7.'));
 const parts=[
 {id:'cause',from:'C4',to:'D6',data:L('ПРИЧИНА: ПАУЗА ПО РАСПИСАНИЮ','CAUSE: SCHEDULED PAUSE')},
 {id:'draft',from:'B2',to:'X8',data:L('ЧЕРНОВИК: ВСЕ КАНАЛЫ','DRAFT: ALL CHANNELS')},
 {id:'hour',from:'A0',to:'B2',data:L('ВРЕМЯ: 20:12','TIME: 20:12')},
 {id:'tail',from:'D6',to:'Z9',data:L('ЗАДАЧА: T7','TASK: T7')},
 {id:'channel',from:'B2',to:'C4',data:L('КАНАЛ: ЗВУК','CHANNEL: AUDIO')}
 ];let order=Array.isArray(U.s.order)?U.s.order.filter((id,i,a)=>parts.some(p=>p.id===id)&&a.indexOf(id)===i).slice(0,4):[];
 const cards=U.block(),preview=E('div',undefined,'gt-cr-preview');U.box.append(preview);
 function draw(){cards.replaceChildren();preview.replaceChildren(E('strong',U.x(L('Собранная запись','Reconstructed record'))));
  for(const p of parts){const a=U.record(cards,p.from+' → '+p.to,p.data,L('Игровой фрагмент записи','Fictional record fragment'));const b=U.button(L('Добавить фрагмент','Add fragment'),()=>{if(order.length>=4||order.includes(p.id))return;order.push(p.id);U.s.order=[...order];U.save();draw()});b.dataset.frag=p.id;b.disabled=order.includes(p.id)||order.length>=4;a.append(b)}
  if(!order.length)preview.append(E('p',U.x(L('Добавь первый блок с меткой A0.','Add the first block with label A0.'))));
  for(let i=0;i<order.length;i++){const p=parts.find(x=>x.id===order[i]),prev=i?parts.find(x=>x.id===order[i-1]).to:'A0';const row=E('div',undefined,'gt-cr-preview-row');row.dataset.link=String(prev===p.from);row.append(E('span',p.from+' → '+p.to,'gt-cr-code'),E('span',U.x(p.data)),E('b',prev===p.from?'✓':'×'));preview.append(row)}
 }
 U.actions.append(U.button(L('Убрать последний','Undo last'),()=>{order.pop();U.s.order=[...order];U.save();draw()}),U.button(L('Начать заново','Reset'),()=>{order=[];U.s.order=[];U.save();draw()}));U.verify(L('Проверить сборку','Verify reconstruction'),()=>{const selected=order.map(id=>parts.find(p=>p.id===id));const valid=selected.length===4&&selected[0].from==='A0'&&selected[3].to==='Z9'&&selected.slice(1).every((p,i)=>p.from===selected[i].to)&&!order.includes('draft');U.assert(valid,L('Стыки не совпадают или остался черновой блок. Проверь цепочку A0…Z9.','A join does not match, or the draft block remains. Check the A0…Z9 chain.'))});draw();
});
const s2=mk('redundancy',L('02. Пропущенная строка','02. The missing field'),L('В журнале проектора пропал код события. Архивист нашёл три независимые ведомости: карточку инцидента с номером V-22, справочник игровых кодов и опись записей. Нужно реконструировать отсутствующие поля, не угадывая по названию.','The projector log has lost an event code. The archivist has three independent records: incident card V-22, a fictional code table, and the log inventory. Reconstruct the missing fields without guessing from their names.'),L('Ищи именно V-22 в описи, затем сопоставь тип события со справочником. Соседняя строка A-17 относится к звуку.','Find V-22 in the inventory, then connect the event type to the code table. Nearby A-17 is about audio.'),ctx=>{
 const U=panel(ctx,L('Заполни повреждённую карточку','Complete the damaged card'),L('Строка V-22: [время] · VIDEO · [событие] · [причина]. Восстанови три поля по независимым документам.','Record V-22: [time] · VIDEO · [event] · [cause]. Restore three fields from independent documents.'),L('20:16 · VIDEO · SAFE-HOLD · Воздушный поток вне диапазона.','20:16 · VIDEO · SAFE-HOLD · Airflow out of range.'));
 const b=U.block();
 U.record(b,'A-17',L('Звуковой журнал','Audio log'),L('20:12 · AUDIO · BREAK · Задача T7.','20:12 · AUDIO · BREAK · Task T7.'));
 U.record(b,'V-22',L('Опись видео','Video inventory'),L('20:16 · VIDEO · событие: защитная пауза · карточка причины S-3.','20:16 · VIDEO · event: safety hold · cause card S-3.'));
 U.record(b,'CODE',L('Справочник игровых кодов','Fictional code table'),L('BREAK = перерыв по расписанию; SAFE-HOLD = защитная пауза; DARK = ручное выключение.','BREAK = scheduled break; SAFE-HOLD = safety hold; DARK = manually switched off.'));
 U.record(b,'S-3',L('Карточка контроля','Monitoring card'),L('В 20:16 воздушный поток вне допущенного диапазона. Связанные записи: V-22.','At 20:16 airflow outside the approved range. Related entry: V-22.'));
 const valid=formRows(U,[
 {id:'time',text:L('Время','Time'),answer:'2016',options:[{id:'2012',text:'20:12'},{id:'2016',text:'20:16'},{id:'2018',text:'20:18'}]},
 {id:'code',text:L('Код события','Event code'),answer:'safe',options:[{id:'break',text:'BREAK'},{id:'safe',text:'SAFE-HOLD'},{id:'dark',text:'DARK'}]},
 {id:'cause',text:L('Причина','Cause'),answer:'air',options:[{id:'timer',text:L('Расписание T7','Schedule T7')},{id:'air',text:L('Воздушный поток вне диапазона','Airflow out of range')},{id:'manual',text:L('Ручное выключение','Manual switch-off')}]}
 ]);U.verify(L('Сверить восстановленные поля','Verify restored fields'),()=>U.assert(valid()));
});
const s3=mk('witness',L('03. Рассказ с трещиной','03. A fractured account'),L('Дежурный Глеб описывает происшествие очень уверенно: «Ровно в 20:16 замолчал звук и погас проектор. Я весь этот промежуток был на посту. Никакой паузы заранее не было». Достоверность его слов нужно проверять отдельно от намерений.','Attendant Gleb speaks confidently: “At exactly 20:16 the audio went silent and the projector went dark. I was at the booth the whole time. There was no scheduled pause.” Test the reliability of the account separately from his intentions.'),L('Сравни времена A-17 и V-22, отметку прохода в 20:13 и карточку программы T7. Неверный рассказ сам по себе не доказывает умысел.','Compare A-17 and V-22 times, the 20:13 corridor record and schedule card T7. An inaccurate account alone does not prove intent.'),ctx=>{
 const U=panel(ctx,L('Проверка рассказчика','Witness consistency check'),L('Отметь все утверждения рассказчика, которым противоречат независимые записи. Не отмечай недоказанные предположения о мотивах.','Mark every claim contradicted by independent records. Do not select unsupported assumptions about motive.'),L('Три утверждения расходятся с документами; мотив и намерение не установлены.','Three statements conflict with the documents; motive and intent are not established.'));
 const b=U.block();
 U.record(b,'A-17 / V-22',L('Восстановленные строки','Restored records'),L('Звук: 20:12, BREAK; видео: 20:16, SAFE-HOLD.','Audio: 20:12, BREAK; video: 20:16, SAFE-HOLD.'));
 U.record(b,'C-13',L('Запись служебного прохода','Staff corridor record'),L('20:13: дежурный Глеб вошёл в холл. 20:15: вернулся на пост.','20:13: attendant Gleb entered the lobby. 20:15: returned to the booth.'));
 U.record(b,'T7',L('Утверждённая программа','Approved program'),L('Пробный звуковой перерыв назначен на 20:12 и заранее внесён в программу.','A trial audio break was scheduled for 20:12 and recorded in advance.'));
 const opts=[
 {id:'time',text:L('Звук и видео остановились одновременно в 20:16.','Audio and video both stopped at 20:16.')},
 {id:'place',text:L('Дежурный оставался на посту весь промежуток.','The attendant stayed at the booth throughout.')},
 {id:'plan',text:L('Пауза не была запланирована.','No pause was scheduled.')},
 {id:'intent',text:L('Дежурный намеренно подстроил оба события.','The attendant intentionally caused both incidents.')},
 {id:'motive',text:L('Причина рассказа — желание обмануть архивиста.','The reason for the account was a desire to deceive the archivist.')}
 ];const choices=selectButton(U,U.block(),opts);U.verify(L('Сверить расхождения','Verify contradictions'),()=>U.assert(choices.size===3&&['time','place','plan'].every(x=>choices.has(x))));
});
const s4=mk('parallel',L('04. Два следа, одна комната','04. Two traces, one room'),L('Все улики относятся к одному залу, поэтому расследование легко превращается в одну искусственную цепочку. Раздели доказательства: какой след касается звука, какой видео, а какой подтверждает только общую обстановку или рассказ.','All clues belong to the same room, which makes it easy to invent a single chain. Sort the evidence: which trace concerns audio, which concerns video, and which only describes the shared context or the account.'),L('Запланированный T7 относится к звуку, S-3 к видео. Посетитель описывает общую темноту, но не её причину. Пропуск проверяет рассказ о местонахождении.','Scheduled T7 concerns audio, S-3 concerns video. A visitor describes the room, not the cause. The corridor record checks the location claim.'),ctx=>{
 const U=panel(ctx,L('Разложи улики по независимым линиям','Sort the evidence into independent tracks'),L('Отправь каждую улику в подходящую группу. Общий зал не означает общую причину.','Assign each clue to the right track. A shared room does not imply a shared cause.'),L('Линии разделены: T7 → звук, S-3/V-22 → видео; контекст и показания отделены.','Tracks separated: T7 → audio, S-3/V-22 → video; shared context and testimony kept separate.'));
 const b=U.block();
 U.record(b,'T7',L('Программа звука','Audio program'),L('20:12: назначенная пауза на звуковой дорожке.','20:12: scheduled pause on audio track.'));
 U.record(b,'S-3',L('Карточка контроля видео','Video monitoring card'),L('20:16: воздушный поток вне диапазона, ссылка на V-22.','20:16: airflow out of range, refers to V-22.'));
 U.record(b,'V-22',L('Журнал проектора','Projector log'),L('20:16: защитная пауза изображения.','20:16: display safety hold.'));
 U.record(b,'W-5',L('Слова посетителя','Visitor observation'),L('«К 20:17 в зале стало тихо и темно». Причина неизвестна.','“By 20:17 the room was quiet and dark.” Cause unknown.'));
 U.record(b,'C-13',L('Служебный проход','Staff corridor'),L('Указывает местонахождение дежурного, не состояние оборудования.','Shows the attendant’s location, not equipment status.'));
 const options=[{id:'audio',text:L('Звук','Audio')},{id:'video',text:L('Видео','Video')},{id:'context',text:L('Общая обстановка','Shared context')},{id:'witness',text:L('Проверка показаний','Witness check')}];
 const valid=formRows(U,[
 {id:'t7',text:L('T7 • программа','T7 • program'),answer:'audio',options},
 {id:'s3',text:L('S-3 • карточка контроля','S-3 • monitoring card'),answer:'video',options},
 {id:'v22',text:L('V-22 • журнал','V-22 • log'),answer:'video',options},
 {id:'w5',text:L('W-5 • посетитель','W-5 • visitor'),answer:'context',options},
 {id:'c13',text:L('C-13 • проход','C-13 • corridor'),answer:'witness',options}
 ]);U.verify(L('Проверить разбор улик','Verify evidence sorting'),()=>U.assert(valid()));
});
const s5=mk('hypothesis',L('05. Ложное совпадение','05. The false coincidence'),L('Директор предлагает красивое объяснение: один сбой выключил всё сразу, а дежурный его видел. Но твои записи рисуют другую картину. Есть ещё одно показание: в 20:14 техник слышал объявление из автономного речевого оповещателя, а в 20:15 видел картинку. Выбери выводы, которых действительно достаточно для опровержения общей версии.','The director proposes a tidy explanation: one failure stopped everything at once, witnessed by the attendant. Your records tell another story. One more witness: at 20:14 the technician heard an announcement from the separate speech speaker and at 20:15 saw the image. Select the findings that genuinely contradict the combined-failure account.'),L('Разные времена и независимые документы подтверждают разные причины. Объявление звучало отдельно; оно не доказывает, что музыкальная дорожка продолжалась.','Different times and independent documents establish separate causes. The speech announcement was separate; it does not prove that the music track was still running.'),ctx=>{
 const U=panel(ctx,L('Отдели факт от красивой теории','Separate fact from a tidy theory'),L('Выбери все подтверждённые выводы; среди вариантов есть ловушки, основанные на похожих формулировках.','Select all supported findings; some options are traps built from similar wording.'),L('Две независимые причины подтверждены. Свидетельство о картинке в 20:15 согласуется с ними.','Two independent causes are established. The 20:15 image observation is consistent with them.'));
 const b=U.block();
 U.record(b,'A-17 / T7',L('Линия звука','Audio track'),L('В 20:12 музыкальная дорожка прервана назначенной программой.','At 20:12 the music track was paused by its schedule.'));
 U.record(b,'V-22 / S-3',L('Линия видео','Video track'),L('В 20:16 произошла защитная пауза изображения.','At 20:16 a display safety hold occurred.'));
 U.record(b,'OBS-15',L('Независимый наблюдатель','Independent observer'),L('20:14 слышалось отдельное речевое объявление. 20:15 изображение было видно.','20:14 a separate voice announcement was heard. 20:15 the image was still visible.'));
 const opts=[
 {id:'distinct',text:L('Причины обеих пауз подтверждены разными документами.','The two pauses have independently documented causes.')},
 {id:'visual',text:L('Наблюдение в 20:15 согласуется с видеопаузой в 20:16.','The 20:15 observation is consistent with the video hold at 20:16.')},
 {id:'both',text:L('Оба события произошли одновременно.','Both incidents happened simultaneously.')},
 {id:'voice',text:L('Речевое объявление доказывает, что музыка не прекращалась.','The voice announcement proves the music never paused.')},
 {id:'witness',text:L('Ненадёжное показание не подтверждает умышленную подмену.','An unreliable account does not establish deliberate manipulation.')},
 ];const selected=selectButton(U,U.block(),opts);U.verify(L('Подтвердить гипотезу','Verify the hypothesis'),()=>U.assert(selected.size===3&&['distinct','visual','witness'].every(x=>selected.has(x))));
});
const s6=mk('report',L('06. Заключение перед открытием','06. Finding before opening'),L('Через десять минут новая группа посетителей войдёт в планетарий. Главное — не красивый виновник, а отчёт, который можно проверить. Включи в него восстановленные факты, две причины и честное ограничение по показаниям.','A new visitor group arrives in ten minutes. The goal is not a satisfying culprit, but a finding that can be verified. Include the restored facts, two causes and an honest limit on the testimony.'),L('T7, SAFE-HOLD и расхождения показаний должны остаться в отчёте. Намерение дежурного не установлено.','Include T7, SAFE-HOLD and the testimonial discrepancies. The attendant’s intent has not been established.'),ctx=>{
 const U=panel(ctx,L('Собери итоговую карточку расследования','Complete the final investigation card'),L('По одному подтверждённому варианту в каждой строке.','Select one supported option in each row.'),L('Звук остановлен по расписанию; видео — защитной паузой. Рассказ ненадёжен, умысел не установлен.','Audio paused by schedule; video by safety hold. The account is unreliable; intent is not established.'));
 const b=U.block();
 U.record(b,'A-17',L('Восстановленная запись','Restored record'),L('20:12 · AUDIO · BREAK · T7','20:12 · AUDIO · BREAK · T7'));
 U.record(b,'V-22',L('Восстановленная карточка','Restored card'),L('20:16 · VIDEO · SAFE-HOLD · S-3','20:16 · VIDEO · SAFE-HOLD · S-3'));
 U.record(b,'C-13',L('Показания проверены','Testimony checked'),L('Три утверждения расходятся с независимыми записями.','Three claims conflict with independent records.'));
 const valid=formRows(U,[
 {id:'audio',text:L('Причина звуковой паузы','Audio pause cause'),answer:'timer',options:[{id:'timer',text:L('Запланированная T7','Scheduled T7')},{id:'guard',text:L('Защитная пауза S-3','Safety hold S-3')},{id:'unknown',text:L('Не установлена','Not established')}]},
 {id:'video',text:L('Причина видеопаузы','Video pause cause'),answer:'guard',options:[{id:'timer',text:L('Запланированная T7','Scheduled T7')},{id:'guard',text:L('Защитная пауза S-3','Safety hold S-3')},{id:'unknown',text:L('Не установлена','Not established')}]},
 {id:'witness',text:L('Что установлено о рассказе?','What is established about the account?'),answer:'limit',options:[{id:'lie',text:L('Умышленный обман доказан','Intentional deception proved')},{id:'limit',text:L('Есть расхождения; намерение не установлено','Discrepancies exist; intent is not established')},{id:'true',text:L('Полностью подтверждён','Fully corroborated')}]},
 {id:'relation',text:L('Связь событий','Relationship between incidents'),answer:'separate',options:[{id:'shared',text:L('Один подтверждённый сбой','One confirmed combined failure')},{id:'separate',text:L('Две подтверждённые независимые причины','Two confirmed independent causes')}]}
 ]);U.verify(L('Закрыть экспертный отчёт','Close the expert report'),()=>U.assert(valid()));
});
modules.push({id:'corrupt-double-shadow',title:L('Две тени под куполом','Two Shadows Under the Dome'),summary:L('Шесть этапов: восстанови повреждённую запись, сопоставь пропущенные поля, проверь ненадёжного свидетеля и распутай два одновременных происшествия.','Six stages: reconstruct a damaged record, recover missing fields, challenge unreliable testimony and untangle two apparently simultaneous incidents.'),intro:L('Планетарий «Косой луч», вечерний сеанс. Музыка внезапно исчезает, вскоре гаснет звёздное небо. Дежурный убеждён: произошёл единый сбой. Архивная копия журнала повреждена, а в рассказах есть расхождения. Собери условные фрагменты файла, восстанови поля по другим документам и реши, одни ли у происшествий причины. Все данные, метки и документы вымышлены, игра работает локально.','The Slanted Light Planetarium, evening show. The music suddenly vanishes; moments later the star display goes dark. The attendant insists one failure caused both. A copy of the log is damaged, and the accounts contain contradictions. Reassemble fictional file fragments, recover fields from other documents, and decide whether the incidents share a cause. All records and labels are fictional and the game runs locally.'),level:'hard',minutes:22,mechanics:[L('Восстановление файла','File reconstruction'),L('Сверка данных','Data reconciliation'),L('Ненадёжный рассказчик','Unreliable narrator'),L('Параллельные линии событий','Parallel incident tracks'),L('Экспертное заключение','Expert finding')],stages:[s1,s2,s3,s4,s5,s6],ending:L('Небо снова открылось посетителям. Ты восстановил игровую запись A-17 и карточку V-22 без подмены оригиналов. За двумя похожими симптомами стояли разные причины. Дежурный ошибался в деталях, но оснований обвинять его в умышленном вмешательстве нет. Самое ценное открытие: совпадение места и времени ещё не причинная связь.','The sky reopened to visitors. You reconstructed fictional record A-17 and card V-22 without replacing the originals. Similar symptoms had different causes. The attendant was mistaken about details, but no evidence supports accusing him of deliberate interference. The key discovery: shared place and time do not establish causation.')});
})();
