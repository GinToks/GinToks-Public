(()=>{'use strict';
const L=(ru,en)=>({ru,en}),chapters=window.GTMegaChapters??=[];
const E=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a};
const mk=(id,title,story,hint,render)=>({id,title,story,hint,render});
function panel(ctx,head,lead,detail){
 const lang=ctx.lang==='en'?'en':'ru',x=v=>v?.[lang]??'',s=ctx.state,save=()=>ctx.save();
 const box=E('section',undefined,'gt-m3-panel');ctx.host.replaceChildren(box);
 box.append(E('h3',x(head),'gt-m3-heading'),E('p',x(lead),'gt-m3-lead'));
 const feedback=E('p','','gt-m3-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const actions=E('div',undefined,'gt-m3-actions');let completed=false;
 const button=(label,fn,primary=false)=>{const b=E('button',x(label),'gt-m3-btn'+(primary?' primary':''));b.type='button';b.addEventListener('click',fn);return b};
 const block=()=>{const b=E('div',undefined,'gt-m3-block');box.append(b);return b};
 const record=(parent,label,title,description,fields=[])=>{const a=E('article',undefined,'gt-m3-record');a.append(E('span',label,'gt-m3-code'),E('strong',x(title)),E('p',x(description)));for(const[k,v]of fields){const r=E('div',undefined,'gt-m3-fact');r.append(E('span',x(k)),E('b',typeof v==='string'?v:x(v)));a.append(r)}parent.append(a);return a};
 const assert=(valid,wrong)=>{if(completed)return;if(!valid){feedback.dataset.error='true';feedback.textContent=x(wrong??L('Вывод не подтверждён: сопоставь материалы ещё раз.','Finding not supported: compare the materials again.'));return}completed=true;feedback.dataset.error='false';feedback.textContent=x(L('Улика подтверждена.','Evidence verified.'));ctx.complete(x(detail));};
 const verify=(label,fn)=>{actions.append(button(label,fn,true));box.append(actions,feedback)};
 return {x,s,save,box,button,block,record,assert,verify,actions,feedback}
}
function rows(U,list){
 const box=U.block(),map=U.s.matches&&typeof U.s.matches==='object'&&!Array.isArray(U.s.matches)?U.s.matches:{};
 for(const r of list){const label=E('label',undefined,'gt-m3-match');label.append(E('span',U.x(r.text)));const select=E('select');select.dataset.field=r.id;const blank=E('option',U.x(L('Выбери вариант','Choose an option')));blank.value='';select.append(blank);for(const opt of r.options){const el=E('option',typeof opt.text==='string'?opt.text:U.x(opt.text));el.value=opt.id;select.append(el)}select.value=r.options.some(o=>o.id===map[r.id])?map[r.id]:'';select.addEventListener('change',()=>{map[r.id]=select.value;U.s.matches={...map};U.save()});label.append(select);box.append(label)}
 return ()=>list.every(r=>map[r.id]===r.answer)
}
const s1=mk('m3-fragments',L('3.1. Запись без начала','3.1. Record without a beginning'),L('В архивной копии распоряжения музея «Северная пристань» четыре фрагмента оказались перемешаны. Рядом лежит кусок черновика. Текст пока невозможно прочитать как единый документ. Собери условную запись по стыкам, не изменяя исходные материалы. Метки стыков являются игровыми, не техническими контрольными суммами.','The North Quay museum’s archival copy of an order has four scrambled fragments. A fragment from a draft is nearby. The text cannot yet be read as a single document. Assemble the fictional record by matching its joins, without altering the originals. The join labels are game markers, not technical checksums.'),L('Начальный стык A0, конечный Z9. Правый край каждого фрагмента равен левому краю следующего. Черновик D-16 ведёт в тупик.','Start at A0 and end at Z9. The right edge of each fragment must match the next left edge. The D-16 draft leads to a dead end.'),ctx=>{
 const U=panel(ctx,L('Восстанови четыре блока','Reconstruct the four blocks'),L('Собери цепочку от A0 до Z9. Лишний фрагмент не входит в итоговый документ.','Build the chain from A0 to Z9. The extra fragment is not part of the final document.'),L('Восстановлено действующее распоряжение D-17: Вера, 20:20, подписано, печать 4; перемещение в сухое хранилище K-4.','Restored current order D-17: Vera, 20:20, signed, seal 4; transfer to dry vault K-4.'));
 const parts=[
 {id:'move',from:'C4',to:'D6',data:L('ПЕРЕМЕСТИТЬ В СУХОЕ ХРАНИЛИЩЕ K-4','TRANSFER TO DRY VAULT K-4')},
 {id:'draft',from:'B2',to:'X8',data:L('D-16: ОСТАВИТЬ В ЗАЛЕ A','D-16: LEAVE IN HALL A')},
 {id:'head',from:'A0',to:'B2',data:L('D-17 · 20:20 · РАСПОРЯЖЕНИЕ','D-17 · 20:20 · ORDER')},
 {id:'end',from:'D6',to:'Z9',data:L('ДИРЕКТОР ВЕРА · ПОДПИСАНО','DIRECTOR VERA · SIGNED')},
 {id:'seal',from:'B2',to:'C4',data:L('ПЕЧАТЬ 4 · ЗАМЕНЯЕТ D-16','SEAL 4 · SUPERSEDES D-16')}
 ];let order=Array.isArray(U.s.order)?U.s.order.filter((id,i,a)=>parts.some(p=>p.id===id)&&a.indexOf(id)===i).slice(0,4):[];
 const cards=U.block(),preview=E('div',undefined,'gt-m3-preview');U.box.append(preview);
 function draw(){cards.replaceChildren();preview.replaceChildren(E('strong',U.x(L('Собранный документ','Reconstructed document'))));
  for(const p of parts){const a=U.record(cards,p.from+' → '+p.to,p.data,L('Фрагмент условной архивной копии','Fictional archival-copy fragment'));const b=U.button(L('Добавить фрагмент','Add fragment'),()=>{if(order.length>=4||order.includes(p.id))return;order.push(p.id);U.s.order=[...order];U.save();draw()});b.dataset.frag=p.id;b.disabled=order.includes(p.id)||order.length>=4;a.append(b)}
  if(!order.length)preview.append(E('p',U.x(L('Найди начальный блок A0.','Find the first block A0.'))));
  for(let i=0;i<order.length;i++){const p=parts.find(x=>x.id===order[i]),prev=i?parts.find(x=>x.id===order[i-1]).to:'A0';const row=E('div',undefined,'gt-m3-preview-row');row.dataset.link=String(prev===p.from);row.append(E('span',p.from+' → '+p.to,'gt-m3-code'),E('span',U.x(p.data)),E('b',prev===p.from?'✓':'×'));preview.append(row)}
 }
 U.actions.append(U.button(L('Убрать последний','Undo last'),()=>{order.pop();U.s.order=[...order];U.save();draw()}),U.button(L('Сбросить','Reset'),()=>{order=[];U.s.order=[];U.save();draw()}));U.verify(L('Сверить стыки','Verify joins'),()=>{const sel=order.map(id=>parts.find(p=>p.id===id));U.assert(sel.length===4&&sel[0].from==='A0'&&sel[3].to==='Z9'&&sel.slice(1).every((p,i)=>p.from===sel[i].to)&&!order.includes('draft'),L('Цепочка не замкнулась. Проверь соседние стыки и убери черновой фрагмент.','The chain does not close. Check neighboring joins and remove the draft fragment.'))});draw();
});
const s2=mk('m3-versions',L('3.2. Два распоряжения','3.2. Two orders'),L('Одна карточка называет зал A, другая — хранилище K-4. Нельзя ориентироваться только на то, какое решение кажется вероятнее. Проверь последовательность версий, полномочия и отметку о замене. Затем установи, что именно было утверждено.','One card names Hall A, the other names vault K-4. Do not rely on which decision seems more likely. Check version order, authority and supersession, then establish what was approved.'),L('D-16 — черновик от 20:05; D-17 подписано директором в 20:20, печать 4, заменяет D-16.','D-16 is a 20:05 draft; D-17 was signed by the director at 20:20, seal 4, superseding D-16.'),ctx=>{
 const U=panel(ctx,L('Сравни метаданные документов','Compare document metadata'),L('Восстановленная копия и карточка прежней редакции показывают разные направления перемещения. Сопоставь только явно подтверждённые поля.','The reconstructed copy and older revision card specify different actions. Match only explicitly established fields.'),L('20:05: D-16 — черновик, оставить в зале A. 20:20: подписанное Верой D-17, печать 4, заменяет D-16 и предписывает сухое хранилище K-4.','20:05: D-16 draft, leave in Hall A. 20:20: Vera’s signed D-17, seal 4, supersedes D-16 and specifies dry vault K-4.'));
 const b=U.block();
 U.record(b,'D-16 · 20:05',L('Прежняя редакция','Earlier revision'),L('Черновик: оставить в зале A.','Draft: leave in Hall A.'),[[L('Статус','Status'),L('Черновик','Draft')],[L('Назначение','Destination'),L('Зал A','Hall A')]]);
 U.record(b,'D-17 · 20:20',L('Восстановленная копия','Reconstructed copy'),L('Распоряжение директора Веры, подписано, печать 4. Заменяет D-16.','Director Vera’s order, signed, seal 4. Supersedes D-16.'),[[L('Статус','Status'),L('Подписано','Signed')],[L('Назначение','Destination'),L('Сухое хранилище K-4','Dry vault K-4')]]);
 const valid=rows(U,[
 {id:'old',text:L('Какой документ был прежним черновиком?','Which document was the earlier draft?'),answer:'d16',options:[{id:'d17',text:'D-17 · 20:20'},{id:'d16',text:'D-16 · 20:05'}]},
 {id:'active',text:L('Какое распоряжение утверждено?','Which order was approved?'),answer:'d17',options:[{id:'d16',text:'D-16 · 20:05'},{id:'d17',text:'D-17 · 20:20'}]},
 {id:'destination',text:L('Утверждённое назначение','Approved destination'),answer:'k4',options:[{id:'a',text:L('Зал A','Hall A')},{id:'k4',text:L('Сухое хранилище K-4','Dry vault K-4')},{id:'none',text:L('Не установлено','Not established')}]}
 ]);U.verify(L('Подтвердить версию','Verify the version'),()=>U.assert(valid()));
});
const s3=mk('m3-clocks',L('3.3. Три потерянные минуты','3.3. Three missing minutes'),L('Камеры A и B записывают одну вспышку лампы одновременно, но их часы показывают разное время. Без поправки один кадр кажется произошедшим позже, чем на самом деле. Найди сдвиг камеры B, а затем восстанови время её кадра у ворот хранилища.','Cameras A and B capture the same lamp flash simultaneously, but their clocks show different times. Without correction, a frame looks later than it actually was. Determine camera B’s offset, then recover the time of its frame at the vault gate.'),L('В один и тот же момент камера A показывает 20:42, камера B — 20:45. Значит, время B нужно уменьшить на три минуты.','At the same instant, camera A shows 20:42 and camera B shows 20:45. Therefore camera B’s time must be reduced by three minutes.'),ctx=>{
 const U=panel(ctx,L('Синхронизируй два журнала','Synchronize the two logs'),L('У двух камер один момент вспышки лампы. Используй A как эталон, затем вычисли время кадра B с воротами.','Both cameras show the same lamp flash. Use A as the reference, then calculate the time of B’s vault-gate frame.'),L('Камера B опережает A на 3 минуты: B 20:49 соответствует 20:46. A 20:42 — янтарный футляр в восточном коридоре; одновременная вспышка B 20:45.','Camera B is 3 minutes ahead of A: B 20:49 corresponds to 20:46. A 20:42 shows an amber case in the east corridor; the simultaneous flash is B 20:45.'));
 const b=U.block();
 const a=U.record(b,'CAM A',L('Восточный коридор','East corridor'),L('20:42 · янтарный футляр; вспышка лампы.','20:42 · amber case; lamp flash.'));
 const c=U.record(b,'CAM B',L('Журнал второй камеры','Second camera log'),L('20:45 · та же вспышка лампы; 20:49 · ворота хранилища.','20:45 · same lamp flash; 20:49 · vault gate.'));
 // The paired event, not an arbitrary time guess, determines the offset.
 for(const el of [a,c]){const lamp=E('span',U.x(L('● Общая вспышка','● Shared flash')),'gt-m3-lamp');el.append(lamp)}
 const valid=rows(U,[
 {id:'offset',text:L('Сдвиг часов B относительно A','Offset of B relative to A'),answer:'plus3',options:[{id:'minus3',text:L('B отстаёт на 3 мин','B is 3 min behind')},{id:'zero',text:L('Сдвига нет','No offset')},{id:'plus3',text:L('B опережает на 3 мин','B is 3 min ahead')}]},
 {id:'real',text:L('Кадр B 20:49: реальное время по A','B frame 20:49: actual time using A'),answer:'2046',options:[{id:'2043',text:'20:43'},{id:'2046',text:'20:46'},{id:'2049',text:'20:49'},{id:'2052',text:'20:52'}]}
 ]);U.verify(L('Сверить поправку','Verify correction'),()=>U.assert(valid()));
});
const s4=mk('m3-identities',L('3.4. Похожие следы','3.4. Similar traces'),L('Красный футляр, увиденный Олегом, не следует автоматически отождествлять с янтарным футляром реставратора. Форма, метка и пломба обладают разной доказательной силой. Сопоставь записи и не приписывай камерам детализацию, которой у них нет.','The red case seen by Oleg should not be automatically equated with the restorer’s amber case. Shape, tag and seal carry different evidentiary weight. Match the records without claiming that the cameras show details they do not establish.'),L('Олег видел красный учебный T-9. Лина описывает янтарный L-17 с синим треугольником и непрерывной круговой пломбой C-4. Квитанция Марка подтверждает метку и пломбу в K-4.','Oleg saw the red training case T-9. Lina describes amber L-17 with a blue triangle and intact circular seal C-4. Mark’s receipt confirms tag and seal at K-4.'),ctx=>{
 const U=panel(ctx,L('Раздели наблюдения и подтверждения','Distinguish observations from confirmations'),L('Укажи, что именно подтверждает каждый источник. Видеокадр цвета не заменяет запись метки и пломбы.','Identify what each source actually establishes. A camera image of color is not a tag-and-seal record.'),L('20:30 Лина: оригинал L-17, янтарный мягкий футляр, синий треугольник, непрерывная круговая пломба C-4. 20:38 Олег: красный учебный T-9. 20:42 камера A: янтарный футляр в восточном коридоре. 20:48 Марк: квитанция K-4 подтверждает метку и пломбу.','20:30 Lina: original L-17, amber padded case, blue triangle, intact circular seal C-4. 20:38 Oleg: red training T-9. 20:42 camera A: amber case in east corridor. 20:48 Mark: K-4 receipt confirms tag and seal.'));
 const b=U.block();
 U.record(b,'20:30 · L-17',L('Запись реставратора Лины','Restorer Lina’s record'),L('Оригинал L-17. Янтарный мягкий футляр, синий треугольник, непрерывная круговая пломба C-4.','Original L-17. Amber padded case, blue triangle, intact circular seal C-4.'));
 U.record(b,'20:38 · T-9',L('Наблюдение охранника Олега','Guard Oleg’s observation'),L('Красный учебный футляр T-9.','Red training case T-9.'));
 U.record(b,'20:42 · CAM A',L('Кадр восточного коридора','East corridor frame'),L('Янтарный футляр в восточном коридоре.','Amber case in east corridor.'));
 U.record(b,'20:48 · K-4',L('Квитанция хранителя Марка','Custodian Mark’s receipt'),L('Хранилище K-4. Подтверждены синий треугольник и непрерывная круговая пломба C-4.','Vault K-4. Blue triangle tag and intact circular seal C-4 confirmed.'));
 const options=[{id:'original',text:L('Описание подлинного L-17','Description of original L-17')},{id:'training',text:L('Другой, учебный T-9','Different training case T-9')},{id:'color',text:L('Цвет и место, без подтверждения пломбы','Color and location, not seal verification')},{id:'receipt',text:L('Метка и пломба подтверждены в K-4','Tag and seal confirmed at K-4')}];
 const valid=rows(U,[
 {id:'lina',text:L('Лина · 20:30','Lina · 20:30'),answer:'original',options},
 {id:'oleg',text:L('Олег · 20:38','Oleg · 20:38'),answer:'training',options},
 {id:'camera',text:L('Камера A · 20:42','Camera A · 20:42'),answer:'color',options},
 {id:'mark',text:L('Марк · 20:48','Mark · 20:48'),answer:'receipt',options}
 ]);U.verify(L('Сверить доказательную силу','Verify evidentiary strength'),()=>U.assert(valid()));
});
const s5=mk('m3-label',L('3.5. Исчезнувшая строка','3.5. The missing label'),L('В публичной карточке экспозиции слово «изъят» сменилось словом «пропал». Это изменение информации, а не само по себе доказательство физического исчезновения. Есть независимая квитанция и локальная копия журнала карточки. Найди запись, зафиксировавшую изменение, и восстанови её поля.','The exhibit’s public card changed from “withdrawn” to “missing.” This is an informational change, not by itself proof of physical disappearance. An independent receipt and a local copy of the label log remain. Find the entry recording the change and recover its fields.'),L('Сопоставь квитанцию K-4 от 20:48 с изменением публичной карточки в 20:55. Строка должна содержать оба значения статуса и автора изменения.','Compare the 20:48 K-4 receipt with the 20:55 public-card edit. The record must contain both status values and the editor.'),ctx=>{
 const U=panel(ctx,L('Журнал публичной карточки','Public-card audit log'),L('Выбери запись, относящуюся именно к смене текста публичной карточки. После этого сверь автора и значения.','Select the record that concerns the public label text change itself, then verify the editor and values.'),L('20:55 архивист Антон изменил публичную метку withdrawn → missing. Это изменение метки после квитанции K-4 от 20:48; физическая пропажа из этого не следует.','20:55 archivist Anton changed the public label withdrawn → missing. This label change followed the 20:48 K-4 receipt; it does not establish physical disappearance.'));
 const logs=[
 {id:'order',category:'archive',code:'20:20 · D-17',title:L('Распоряжение','Order'),desc:L('Вера, подписано, печать 4, назначение: K-4.','Vera, signed, seal 4, destination: K-4.')},
 {id:'receipt',category:'archive',code:'20:48 · K-4',title:L('Квитанция','Receipt'),desc:L('Хранитель Марк подтвердил метку и пломбу.','Custodian Mark confirmed tag and seal.')},
 {id:'label',category:'public',code:'20:55 · PUBLIC LABEL',title:L('Изменение публичной карточки','Public label edit'),desc:L('Автор: архивист Антон. Старое значение: withdrawn. Новое: missing. Причина не указана в строке.','Editor: archivist Anton. Old value: withdrawn. New value: missing. Reason not recorded in this row.')},
 {id:'launch',category:'public',code:'21:00 · LAUNCH',title:L('Запуск отменён','Launch cancelled'),desc:L('Открытие отменено.','Launch cancelled.')}
 ];
 const filters=E('div',undefined,'gt-m3-actions');U.box.append(filters);const cards=U.block();const categories=[{id:'all',text:L('Все записи','All entries')},{id:'archive',text:L('Архив','Archive')},{id:'public',text:L('Публичные','Public')}];let filter=categories.some(c=>c.id===U.s.filter)?U.s.filter:'all',selected=logs.some(r=>r.id===U.s.record)?U.s.record:'';
 const fbuttons=categories.map(c=>{const b=U.button(c.text,()=>{filter=c.id;U.s.filter=filter;U.save();draw()});b.dataset.filter=c.id;filters.append(b);return b});
 function draw(){cards.replaceChildren();fbuttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));for(const l of logs.filter(x=>filter==='all'||x.category===filter)){const a=U.record(cards,l.code,l.title,l.desc);const btn=U.button(L('Отметить запись','Mark entry'),()=>{selected=l.id;U.s.record=selected;U.save();draw()});btn.dataset.record=l.id;btn.setAttribute('aria-pressed',String(selected===l.id));a.append(btn)}}draw();
 const valid=rows(U,[
 {id:'actor',text:L('Автор изменения','Editor'),answer:'anton',options:[{id:'mark',text:L('Хранитель Марк','Custodian Mark')},{id:'vera',text:L('Директор Вера','Director Vera')},{id:'anton',text:L('Архивист Антон','Archivist Anton')}]},
 {id:'before',text:L('Предыдущее значение','Previous value'),answer:'withdrawn',options:[{id:'missing',text:L('missing · пропал','missing')},{id:'withdrawn',text:L('withdrawn · изъят','withdrawn')}]},
 {id:'after',text:L('Новое значение','New value'),answer:'missing',options:[{id:'withdrawn',text:L('withdrawn · изъят','withdrawn')},{id:'missing',text:L('missing · пропал','missing')}]},
 {id:'scope',text:L('Что подтверждено этой записью?','What does this entry establish?'),answer:'label',options:[{id:'physical',text:L('Физическая пропажа оригинала','Physical disappearance of the original')},{id:'label',text:L('Изменение публичной метки','Public label edit')}]}
 ]);U.verify(L('Сверить изменение','Verify the edit'),()=>U.assert(selected==='label'&&valid()));
});
chapters.push({order:3,stages:[s1,s2,s3,s4,s5]});
})();
