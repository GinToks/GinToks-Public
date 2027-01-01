(()=>{'use strict';
const L=(ru,en)=>({ru,en}),modules=window.GTNewCaseModules??=[];
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
function play(ctx,spec){
 const {host,state,t,save,complete}=ctx; const $=(key)=>key?.[ctx.lang==='en'?'en':'ru']??'';
 host.replaceChildren();const area=node('section',undefined,'gt-digital-case');host.append(area);
 const heading=node('h3',$(spec.head),'gt-dig-head');area.append(heading);
 const lead=node('p',$(spec.lead),'gt-dig-lead');area.append(lead);
 const tools=node('div',undefined,'gt-dig-tools'),msg=node('p','','gt-dig-feedback');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 const feedback=(message,error=false)=>{msg.textContent=$(message);msg.dataset.error=String(error)};
 const persist=()=>{try{save()}catch{}};
 const block=()=>{const el=node('div',undefined,'gt-dig-block');area.append(el);return el};
 function fact(parent,k,v){const el=node('div',undefined,'gt-dig-fact');el.append(node('span',$(k)),node('strong',typeof v==='string'?v:$(v)));parent.append(el)}
 const button=(label,action,cls='gt-dig-btn')=>{const b=node('button',$(label),cls);b.type='button';b.addEventListener('click',action);return b};
 let completed=false;
 const checked=(valid,detail)=>{if(completed)return;if(!valid){feedback(spec.wrong??L('Проверь доказательства и попробуй снова.','Compare the evidence and try again.'),true);return}feedback(L('Проверено. Эта часть доказана.','Verified. This part is established.'));completed=true;complete($(detail??spec.done))};
 function reference(records,label){const box=block();if(label)box.append(node('h4',$(label)));for(const r of records){const article=node('article',undefined,'gt-dig-record');article.append(node('span',r.code,'gt-dig-code'),node('strong',$(r.title)),node('p',$(r.desc)));if(r.fields)for(const [k,v] of r.fields)fact(article,k,v);box.append(article)}return box}
 if(spec.kind==='order'){
   const src=block(),result=node('ol',undefined,'gt-dig-order');area.append(result);let list=Array.isArray(state.order)?state.order.filter((id,i,a)=>spec.cards.some(c=>c.id===id)&&a.indexOf(id)===i):[];
   function draw(){src.replaceChildren(node('h4',t('Журнал: выбери события по порядку','Log: select events in sequence')));result.replaceChildren();
    for(const c of spec.cards){const wrap=node('article',undefined,'gt-dig-record'),b=button(c.title,()=>{list.push(c.id);state.order=[...list];persist();draw()});b.disabled=list.includes(c.id);wrap.append(node('span',c.code,'gt-dig-code'),node('p',$(c.desc)),b);src.append(wrap)}
    for(const id of list){const c=spec.cards.find(x=>x.id===id),li=node('li',$(c.title));result.append(li)}}
   const undo=button(L('Убрать последнее','Undo last'),()=>{list.pop();state.order=[...list];persist();draw()});
   const reset=button(L('Сбросить порядок','Reset order'),()=>{list=[];state.order=[];persist();draw()});
   tools.append(undo,reset,button(L('Сверить последовательность','Verify sequence'),()=>checked(list.join('|')===spec.answer.join('|')),'gt-dig-btn primary'));draw();
 }else if(spec.kind==='choose'||spec.kind==='multi'){
   reference(spec.records,spec.referenceTitle);
   const options=block();options.append(node('h4',$(spec.prompt)));const selection=new Set(Array.isArray(state.selected)?state.selected.filter(id=>spec.options.some(o=>o.id===id)):[]);
   for(const option of spec.options){const b=button(option.text,()=>{if(spec.kind==='choose'){selection.clear();selection.add(option.id)}else if(selection.has(option.id))selection.delete(option.id);else selection.add(option.id);state.selected=[...selection];persist();update()});b.dataset.option=option.id;b.setAttribute('aria-pressed','false');options.append(b)}
   function update(){options.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String(selection.has(b.dataset.option))))}update();
   tools.append(button(L('Проверить вывод','Verify finding'),()=>checked(selection.size===spec.answer.length&&spec.answer.every(id=>selection.has(id))),'gt-dig-btn primary'));
 }else if(spec.kind==='match'){
   reference(spec.records,spec.referenceTitle);const box=block(),map=state.matches&&typeof state.matches==='object'&&!Array.isArray(state.matches)?state.matches:{};
   for(const row of spec.rows){const lab=node('label',undefined,'gt-dig-match');lab.append(node('span',$(row.text)));const sel=node('select');sel.append(node('option',t('Выбери вариант','Choose an option')));sel.options[0].value='';for(const val of row.options){const opt=node('option',$(val.text));opt.value=val.id;sel.append(opt)}sel.value=row.options.some(o=>o.id===map[row.id])?map[row.id]:'';sel.addEventListener('change',()=>{map[row.id]=sel.value;state.matches={...map};persist()});lab.append(sel);box.append(lab)}
   tools.append(button(L('Сверить связи','Verify connections'),()=>checked(spec.rows.every(r=>map[r.id]===r.answer)),'gt-dig-btn primary'));
 }else if(spec.kind==='log'){
   const filt=node('div',undefined,'gt-dig-tools');area.append(filt);
   const categories=[{id:'all',text:L('Все','All')},...spec.categories], grid=block();let current=categories.some(c=>c.id===state.filter)?state.filter:'all',selected=spec.records.some(r=>r.id===state.selected)?state.selected:'';
   const filters=categories.map(c=>{const b=button(c.text,()=>{current=c.id;state.filter=current;persist();draw()});b.dataset.filter=c.id;filt.append(b);return b});
   function draw(){filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===current)));grid.replaceChildren();
    for(const r of spec.records.filter(r=>current==='all'||r.category===current)){const card=node('article',undefined,'gt-dig-record');card.append(node('span',r.code,'gt-dig-code'),node('strong',$(r.title)),node('p',$(r.desc)));for(const [k,v] of r.fields)fact(card,k,v);const b=button(L('Отметить как улику','Mark as evidence'),()=>{selected=r.id;state.selected=selected;persist();draw()});b.dataset.record=r.id;b.setAttribute('aria-pressed',String(selected===r.id));card.append(b);grid.append(card)}
   }draw();
   tools.append(button(L('Подтвердить улику','Confirm evidence'),()=>checked(selected===spec.answer),'gt-dig-btn primary'));
 }
 area.append(tools,msg);
}
const mk=(id,title,story,hint,spec)=>({id,title,story,hint,render:ctx=>play(ctx,spec)});
const S=[
 mk('timeline',L('I.1 • Хронология выставки','I.1 • Exhibition timeline'),L('До открытия осталось сорок минут. На экране выставки вместо подлинного архива — черновая подборка. Начни с журнала событий: все времена уже приведены к одному часовому поясу.','Forty minutes remain until opening. A preview collection has replaced the authentic archive. Start with the event log: all times are already in the same time zone.'),L('Сначала сохранили утверждённую копию. Сигнал посетителя появился последним.','The approved copy was saved first. The visitor report came last.'),{
 kind:'order',head:L('Восстанови четыре события','Restore the four events'),lead:L('Нажимай события от самого раннего к самому позднему. Порядок в журнале случайный.','Tap the events from earliest to latest. The log order is shuffled.'),cards:[
 {id:'public',code:'18:42',title:L('Экран обновился','Display refreshed'),desc:L('Публичная витрина показала новый пакет.','The public display showed a new package.')},
 {id:'backup',code:'18:20',title:L('Архив зафиксирован','Archive frozen'),desc:L('Подготовлена утверждённая выставочная версия.','The approved exhibition version was preserved.')},
 {id:'alarm',code:'18:49',title:L('Посетитель сообщил о подмене','Visitor reported a mismatch'),desc:L('На экране обнаружена отсутствующая подпись к экспонату.','An exhibit caption was missing from the display.')},
 {id:'job',code:'18:34',title:L('Подготовлен предпросмотр','Preview prepared'),desc:L('Сформирован пакет для проверки дизайна.','A package was produced for a design review.')},
 ],answer:['backup','job','public','alarm'],done:L('18:20 → 18:34 → 18:42 → 18:49.','18:20 → 18:34 → 18:42 → 18:49.')
 }),
 mk('versions',L('I.2 • Три версии одного архива','I.2 • Three archive versions'),L('В каталоге три похожих копии. Имя файла и номер версии не гарантируют подлинность. Сравни происхождение, назначение и отметку архивиста.','There are three similar copies. A filename and version number do not establish authenticity. Compare provenance, purpose and the curator record.'),L('Утверждённым был полный пакет от 18:20. Черновая копия может иметь тот же номер версии.','The full package from 18:20 was approved. A preview can share the same version number.'),{
 kind:'choose',head:L('Какую копию утвердил архивист?','Which copy was approved by the curator?'),lead:L('Учётная карточка: версия 12, полный архив, отметка 18:20, номер описи М-12.','Catalog card: version 12, complete archive, timestamp 18:20, inventory reference M-12.'),records:[
 {code:'A • V12',title:L('Экспорт дизайна','Design export'),desc:L('18:34 · Опись отсутствует · Предпросмотр · 18 из 24 карточек.','18:34 · No inventory reference · Preview · 18 of 24 cards.')},
 {code:'B • V11',title:L('Предыдущая редакция','Earlier revision'),desc:L('17:55 · Опись М-11 · Полный · 24 карточки.','17:55 · M-11 · Complete · 24 cards.')},
 {code:'C • V12',title:L('Архивная копия','Archival copy'),desc:L('18:20 · Опись М-12 · Полный · 24 карточки.','18:20 · M-12 · Complete · 24 cards.')}
 ],prompt:L('Выбери единственный утверждённый архив.','Choose the one approved archive.'),options:[{id:'a',text:L('A — экспорт дизайна','A — design export')},{id:'b',text:L('B — предыдущая редакция','B — earlier revision')},{id:'c',text:L('C — архивная копия','C — archival copy')}],answer:['c'],done:L('Копия C соответствует описи М-12.','Copy C matches inventory M-12.')
 }),
 mk('fingerprints',L('I.3 • Контрольная карточка','I.3 • Verification card'),L('Надпись «утверждено» можно скопировать, поэтому хранитель использовал отдельную карточку контроля. Здесь у каждого вымышленного пакета короткий игровой отпечаток — не реальная криптографическая подпись.','The label “approved” can be copied, so the custodian kept a separate verification card. Each fictional package has a short game fingerprint, not a real cryptographic signature.'),L('Отпечаток нужно сравнить полностью, включая порядок символов.','Match the complete fingerprint, including character order.'),{
 kind:'match',head:L('Свяжи контрольные номера с файлами','Match verification IDs to files'),lead:L('Сопоставь каждый одинаково выглядящий пакет с его независимой контрольной карточкой.','Match each similar-looking package to its independent verification card.'),records:[
 {code:'M-12',title:L('Утверждённый архив','Approved archive'),desc:L('Контрольный номер R-7M4 · 24 карточки','Verification ID R-7M4 · 24 cards')},
 {code:'P-12',title:L('Предпросмотр','Preview'),desc:L('Контрольный номер P-8K2 · 18 карточек','Verification ID P-8K2 · 18 cards')},
 {code:'M-11',title:L('Предыдущий архив','Earlier archive'),desc:L('Контрольный номер R-4M7 · 24 карточки','Verification ID R-4M7 · 24 cards')}
 ],referenceTitle:L('Независимые карточки','Independent verification cards'),rows:[
 {id:'public',text:L('Пакет на экране: P-8K2','Display package: P-8K2'),answer:'preview'},
 {id:'copy',text:L('Сохранённая копия: R-7M4','Preserved copy: R-7M4'),answer:'approved'},
 {id:'old',text:L('Резервная редакция: R-4M7','Previous revision: R-4M7'),answer:'old'}
 ].map(r=>({...r,options:[{id:'old',text:L('Предыдущий архив','Earlier archive')},{id:'approved',text:L('Утверждённый архив','Approved archive')},{id:'preview',text:L('Предпросмотр','Preview')}]})),done:L('Публичный пакет — предпросмотр, не утверждённый архив.','The public package is the preview, not the approved archive.')
 }),
 mk('journal',L('II.1 • След публикации','II.1 • Publication trace'),L('Теперь нужно понять, где именно произошло переключение. Среди записей игрового журнала найди операцию, изменившую публичную витрину. Идентификаторы событий относятся только к вымышленной выставке.','Now identify where the switch occurred. Find the event in the fictional log that changed the public display. All event identifiers belong only to the fictional exhibition.'),L('Ищи публикацию с идентификатором задачи J-24 и каналом витрины.','Look for a publication with task ID J-24 and the public display channel.'),{
 kind:'log',head:L('Панель журнала событий','Event log panel'),lead:L('Фильтруй разделы журнала, сравни запись и маршрут пакета.','Filter the log categories and compare the record and package destination.'),categories:[{id:'archive',text:L('Архив','Archive')},{id:'review',text:L('Проверка','Review')},{id:'display',text:L('Витрина','Display')}],records:[
 {id:'save',category:'archive',code:'18:20 · E-10',title:L('Архив сохранён','Archive saved'),desc:L('Завершена утверждённая версия.','Approved version completed.'),fields:[[L('Задача','Task'),'A-12'],[L('Пакет','Package'),'R-7M4'],[L('Канал','Channel'),'archive']]},
 {id:'preview',category:'review',code:'18:34 · E-12',title:L('Сформирован предпросмотр','Preview created'),desc:L('Предпросмотр для внутреннего экрана.','Preview for an internal screen.'),fields:[[L('Задача','Task'),'J-24'],[L('Пакет','Package'),'P-8K2'],[L('Канал','Channel'),'review']]},
 {id:'refresh',category:'display',code:'18:42 · E-17',title:L('Витрина обновлена','Display updated'),desc:L('Запись о смене активного пакета.','Record of the active package changing.'),fields:[[L('Задача','Task'),'J-24'],[L('Пакет','Package'),'P-8K2'],[L('Канал','Channel'),'public']]},
 {id:'check',category:'display',code:'18:49 · E-19',title:L('Открыт отчёт о несоответствии','Mismatch report opened'),desc:L('Сообщение посетителя. Пакет не менялся.','Visitor report. No package change.'),fields:[[L('Задача','Task'),'R-49'],[L('Пакет','Package'),'P-8K2'],[L('Канал','Channel'),'public']]}
 ],answer:'refresh',done:L('E-17 связала демонстрационную витрину с P-8K2.','E-17 linked the public display with P-8K2.')
 }),
 mk('attribution',L('II.2 • Кто оставил след?','II.2 • Who left the trace?'),L('Коллеги подозревают дизайнера, но журнал содержит метку автоматического процесса. Не путай техническую метку с именем человека. Сверь три независимых документа.','Colleagues suspect the designer, but the log contains an automated-process identifier. Do not equate that identifier with a person. Compare three independent records.'),L('Доказано, что задача запускалась автоматически. Личное действие и намерение дизайнера документами не подтверждены.','The task ran automatically. The evidence does not establish a personal action or intent by the designer.'),{
 kind:'multi',head:L('Отметь только подтверждённые выводы','Mark only supported findings'),lead:L('Выбери все утверждения, которые прямо подтверждаются документами.','Select every statement directly supported by the evidence.'),records:[
 {code:'E-17',title:L('Журнал публикации','Publication record'),desc:L('Метка исполнителя: display-service. Режим: по расписанию.','Executor: display-service. Mode: scheduled.')},
 {code:'S-24',title:L('Согласование','Approval'),desc:L('Дизайнер утвердил показ внутри команды, публичное размещение не указано.','Designer approved internal review; public release was not listed.')},
 {code:'RUN-24',title:L('Отчёт планировщика','Scheduler report'),desc:L('18:42 задача J-24 завершилась автоматически. Действия конкретного человека в записи отсутствуют.','At 18:42 task J-24 finished automatically. No action by a specific person is recorded.')}
 ],prompt:L('Какие утверждения доказаны?','Which claims are established?'),options:[
 {id:'auto',text:L('Задача J-24 выполнилась автоматически.','J-24 ran automatically.')},
 {id:'intent',text:L('Дизайнер намеренно подменил выставку.','The designer deliberately replaced the exhibit.')},
 {id:'scope',text:L('Разрешение касалось только внутренней проверки.','Approval covered internal review only.')},
 {id:'person',text:L('Метка display-service однозначно определяет человека.','The display-service label identifies a particular person.')},
 ],answer:['auto','scope'],done:L('Подтверждён автоматический запуск и ограниченное согласование; вина человека не установлена.','Automatic execution and limited approval are established; personal culpability is not.')
 }),
 mk('staging',L('II.3 • Проверка восстановления','II.3 • Restoration review'),L('Выставка вот-вот откроется. Архивисты предлагают три плана восстановления. Твоя задача — выбрать контрольные проверки, которые сохранят доказательства и вернут правильные карточки. Ничего не отправляется за пределы игры.','The exhibition is about to open. Curators propose three recovery checks. Choose the verification actions that preserve the evidence and restore the correct cards. Nothing is sent outside the game.'),L('Восстановление не должно стирать журнал. Сверь отпечаток, полноту и внутренний предпросмотр перед показом.','Do not erase the log. Compare fingerprint, completeness and internal preview before display.'),{
 kind:'match',head:L('Согласуй три шага проверки','Approve three verification steps'),lead:L('Сначала сохранить след, затем проверить содержание, затем проверить результат.','First preserve the trace, then verify content, then verify the result.'),records:[
 {code:'RULE-1',title:L('Правило хранителя','Custodian rule'),desc:L('Исходные записи остаются неизменными.','Original records remain unchanged.')},
 {code:'RULE-2',title:L('Контрольная карточка М-12','Verification card M-12'),desc:L('R-7M4 · 24 карточки · Полная опись.','R-7M4 · 24 cards · Complete inventory.')},
 {code:'RULE-3',title:L('Проверка экспозиции','Exhibit review'),desc:L('Перед показом архивист сравнивает внутренний макет с полной описью.','The curator compares the internal preview with the complete inventory before opening.')}
 ],rows:[
 {id:'preserve',text:L('Что сделать с журналом E-17?','What should happen to log E-17?'),answer:'retain',options:[{id:'erase',text:L('Удалить запись о подмене','Delete the mismatch record')},{id:'retain',text:L('Сохранить неизменную запись','Preserve the unchanged record')}]},
 {id:'verify',text:L('Какую копию использовать?','Which copy is suitable?'),answer:'approved',options:[{id:'preview',text:'P-8K2 · 18'},{id:'old',text:'R-4M7 · 24'},{id:'approved',text:'R-7M4 · 24'}].map(o=>({...o,text:L(o.text,o.text)}))},
 {id:'review',text:L('Как подтвердить результат?','How should the result be confirmed?'),answer:'review',options:[{id:'publish',text:L('Сразу показать публике','Show publicly immediately')},{id:'review',text:L('Сравнить внутренний макет с описью','Compare internal preview with inventory')}]},
 ],done:L('След сохранён; восстановлен подтверждённый пакет, опись проверена.','Evidence preserved; approved package restored and inventory verified.')
 }),
 mk('verdict',L('II.4 • Итоговое заключение','II.4 • Final finding'),L('Остались пять минут. Совет музея просит краткое экспертное заключение. Оно должно опираться на доказательства, а не догадки. Сформулируй, что произошло, кто установлен и какой результат проверки достигнут.','Five minutes remain. The museum board requests a concise expert finding. Base it on evidence, not guesses. Establish what happened, what attribution is supported, and the recovery outcome.'),L('След E-17 подтверждает подмену пакета, но не доказанный злой умысел. Проверенный архив — R-7M4.','E-17 establishes the package switch, not malicious intent. The verified archive is R-7M4.'),{
 kind:'match',head:L('Собери экспертное заключение','Complete the expert finding'),lead:L('Выбери один обоснованный вариант в каждой части.','Choose one supported statement in each part.'),records:[
 {code:'FIND-1',title:L('Установленный факт','Established fact'),desc:L('В 18:42 активным стал P-8K2, хотя М-12 соответствует R-7M4.','At 18:42 P-8K2 became active, while M-12 corresponds to R-7M4.')},
 {code:'FIND-2',title:L('Ограничение вывода','Attribution limit'),desc:L('J-24 завершена по расписанию. Личное вмешательство документально не установлено.','J-24 completed on schedule. Personal intervention is not documented.')},
 {code:'FIND-3',title:L('Контроль результата','Recovery verification'),desc:L('Состояние описи: 24/24. Контрольный номер R-7M4. Журнал сохранён.','Inventory state: 24/24. Verification ID R-7M4. Logs preserved.')}
 ],rows:[
 {id:'cause',text:L('Что произошло?','What happened?'),answer:'switch',options:[{id:'lost',text:L('Утверждённый архив уничтожен.','The approved archive was destroyed.')},{id:'switch',text:L('На витрину попал пакет предпросмотра.','A preview package appeared on the display.')},{id:'clock',text:L('Несоответствие вызвано временем.','The mismatch was caused by clock settings.')}]},
 {id:'attribution',text:L('Что известно об исполнителе?','What is known about the executor?'),answer:'automation',options:[{id:'guilty',text:L('Дизайнер точно виновен.','The designer is certainly guilty.')},{id:'automation',text:L('Зафиксировано выполнение автоматической задачи; намерение не установлено.','An automated task is documented; intent is not established.')},{id:'visitor',text:L('Посетитель вызвал подмену.','A visitor caused the switch.')}]},
 {id:'resolution',text:L('Что подтверждено перед открытием?','What is verified before opening?'),answer:'good',options:[{id:'good',text:L('R-7M4, полный архив, журнал сохранён.','R-7M4, complete archive, logs preserved.')},{id:'bad',text:L('P-8K2, неполный архив.','P-8K2, incomplete archive.')}]}
 ],done:L('Доказанная подмена пакета, автоматическая задача, восстановленная опись.','Established package substitution, scheduled task, verified restored inventory.')
 })
];
modules.push({id:'digital-museum-archive',title:L('Цифровое эхо: пропавшая выставка','Digital Echo: The Missing Exhibition'),summary:L('Две миссии, семь задач цифровой экспертизы: хронология, метаданные, контрольные карточки, журналы событий и экспертное заключение.','Two missions, seven digital-forensics tasks: timelines, metadata, verification cards, event logs and an expert finding.'),intro:L('Музей «Северное окно» готовится к открытию выставки. В последнюю минуту интерактивная экспозиция теряет шесть карточек и показывает неправильные подписи. Всё, что осталось, — три архивных копии, карточки контроля и вымышленный журнал событий. У тебя две миссии: восстановить историю файлов и установить подтверждённую причину. Все улики учебные, локальные и вымышленные; реальные системы не используются.','The Northern Window Museum is preparing an exhibition. At the last minute six exhibit cards disappear and the display shows the wrong captions. Three archive copies, verification cards and a fictional event log remain. Your two missions: reconstruct the files’ history and establish the supported cause. All evidence is fictional, local and educational; no real systems are involved.'),level:'hard',minutes:24,mechanics:[L('Хронология','Timeline'),L('Сравнение метаданных','Metadata comparison'),L('Контрольные карточки','Verification cards'),L('Фильтр журнала','Log filtering'),L('Сопоставление доказательств','Evidence matching')],stages:S,ending:L('Выставка открылась вовремя. Ты установил подмену пакета, сохранил оригинальный журнал и восстановил проверенный архив. Самый важный результат: в заключении нет обвинения, которого не подтверждают улики.','The exhibition opened on time. You established the package switch, preserved the original log and restored the verified archive. Most importantly, your finding contains no accusation unsupported by the evidence.')});
})();
