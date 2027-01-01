/* Original offline fictional laboratory case. No real chemical procedures. */
(()=>{'use strict';
const L=(ru,en)=>({ru,en}),NS='http://www.w3.org/2000/svg';
const v=(c,x)=>typeof x==='object'&&x!==null?String(x[c.lang==='en'?'en':'ru']||''):String(x??'');
const E=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const S=(p,tag,a={},txt)=>{const n=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(a))n.setAttribute(k,String(val));if(txt!==undefined)n.textContent=txt;p?.append(n);return n};
const rect=(p,x,y,w,h,fill,stroke='#29342e',sw=2,rx=4)=>S(p,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw,rx});
const ellipse=(p,cx,cy,rx,ry,fill,stroke='#25392c',sw=2)=>S(p,'ellipse',{cx,cy,rx,ry,fill,stroke,'stroke-width':sw});
const circle=(p,cx,cy,r,fill,stroke='#25392c',sw=2)=>S(p,'circle',{cx,cy,r,fill,stroke,'stroke-width':sw});
const line=(p,x1,y1,x2,y2,stroke='#90a58e',sw=2)=>S(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':sw,'stroke-linecap':'round'});
const path=(p,d,stroke='#c7d7bb',sw=3,fill='none')=>S(p,'path',{d,stroke,'stroke-width':sw,fill,'stroke-linecap':'round','stroke-linejoin':'round'});
const poly=(p,points,fill,stroke='#25392c',sw=2)=>S(p,'polygon',{points,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'});
function text(p,x,y,str,fill='#edf2d7',size=22,anchor='middle'){if(!str)return;return S(p,'text',{x,y,fill,'font-size':Math.max(11,Math.min(size,430/Math.max(1,str.length))),'font-family':'ui-monospace,monospace','font-weight':700,'text-anchor':anchor,'dominant-baseline':'middle'},str)}
function B(label,fn,cls='fr-btn'){const b=E('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
function save(c,fn){fn(c.state);c.save?.()}
function event(c,txt){c.event?.(txt)}
function list(c,key,id){save(c,s=>{const a=Array.isArray(s[key])?s[key].filter(x=>typeof x==='string'):[];s[key]=[...new Set([...a,id])].slice(0,40)})}
function has(c,key,id){return Array.isArray(c.state[key])&&c.state[key].includes(id)}
function clamp(n,lo,hi,fallback){return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):fallback}
function setup(c,title,description){
 const host=E('section','fr-stage');host.append(E('h3','fr-title',v(c,title)),E('p','fr-instruction',v(c,description)));c.host.replaceChildren(host);return host
}
function screen(box,label,view='0 0 760 380'){const h=E('div','fr-viewport'),svg=S(null,'svg',{viewBox:view,role:'img','aria-label':label});h.append(svg);box.append(h);return svg}
function slider(c,box,label,key,min,max,step,defaultV,fn){
 const row=E('label','fr-range'),caption=E('span','',label),input=E('input'),out=E('output');input.type='range';input.min=min;input.max=max;input.step=step;input.value=String(clamp(c.state[key],min,max,defaultV));out.textContent=input.value;input.setAttribute('aria-label',label);
 input.addEventListener('input',()=>{save(c,s=>s[key]=Number(input.value));out.textContent=input.value;fn()});
 row.append(caption,input,out);box.append(row);return{input,out}
}
function selectRows(c,box,key,options,fn,defaultV){
 const row=E('div','fr-options');function paint(){for(const b of row.children)b.setAttribute('aria-pressed',String((c.state[key]??defaultV)===b.dataset.frChoice))}
 for(const [id,title] of options){const b=B(v(c,title),()=>{save(c,s=>s[key]=id);paint();fn?.()},'fr-btn fr-choice');b.dataset.frChoice=id;row.append(b)}
 box.append(row);paint();return row
}
function submit(c,box,verify,good,fail){
 const feedback=E('p','fr-feedback');feedback.setAttribute('role','status');
 const btn=B(c.t('Проверить решение','Check solution'),()=>{if(!verify()){feedback.textContent=v(c,fail);return}feedback.textContent=v(c,good);btn.disabled=true;c.complete(v(c,good))},'fr-btn fr-primary');
 box.append(btn,feedback);return btn
}
function input(c,box,key,label){const field=E('label','fr-field',label),n=E('input');n.type='text';n.maxLength=20;n.autocomplete='off';n.spellcheck=false;n.value=String(c.state[key]||'');n.addEventListener('input',()=>save(c,s=>s[key]=n.value));field.append(n);box.append(field);return n}
const normal=x=>String(x||'').toUpperCase().replace(/\s+/g,'').replace(/[–—]/g,'-');

/* 1: a movable UV beam, clipping the otherwise invisible marks on the actual sheet. */
function uv(c){
 const p=setup(c,L('УФ-осмотр ведомости','UV register examination'),L('На ведомости A-14 стоит пустой служебный штамп. Включи условную УФ-лампу, перемещай свет по бумаге и найди скрытую отметку в верхней части штампа. Нижняя метка относится к контрольному образцу.','Register A-14 has a blank service stamp. Enable the simulated UV lamp, move the beam over the sheet, and find the hidden mark inside the upper stamp. The lower mark belongs to a control sample.'));
 const box=E('section','fr-instrument'),head=E('div','fr-instrument-head');head.append(E('span','fr-kicker',c.t('УЛЬТРАФИОЛЕТ · СКАНЕР','ULTRAVIOLET · SCANNER')));p.append(box);box.append(head);
 const svg=screen(box,c.t('Ведомость A-14 и перемещаемая УФ-лампа','Register A-14 with a movable UV lamp'));
 const control=E('div','fr-controls'),state=E('p','fr-status');state.setAttribute('aria-live','polite');box.append(control,state);
 const toggle=B('',()=>{save(c,s=>s.lamp=!s.lamp);paint()});toggle.dataset.frLamp='1';head.append(toggle);
 const x=slider(c,control,c.t('Луч по горизонтали','Beam horizontal'),'x',0,100,1,25,paint),y=slider(c,control,c.t('Луч по вертикали','Beam vertical'),'y',0,100,1,50,paint);
 function paint(){
  const xx=clamp(c.state.x,0,100,25)*7.6,yy=clamp(c.state.y,0,100,50)*3.8,on=!!c.state.lamp;
  toggle.textContent=on?c.t('Выключить лампу','Turn lamp off'):c.t('Включить УФ-лампу','Turn UV lamp on');toggle.setAttribute('aria-pressed',String(on));
  svg.replaceChildren();rect(svg,0,0,760,380,'#172a27','#172a27',0,0);
  poly(svg,'55,24 706,26 706,354 55,354','#cecdb4','#62725f',3);rect(svg,67,36,627,305,'#d7d5bb','#87977c',1,2);
  text(svg,111,63,'A-14','#273e31',28,'start');text(svg,111,99,c.t('ВЕДОМОСТЬ','REGISTER'),'#435747',25,'start');
  for(const a of [132,160,188,216,244])line(svg,106,a,440,a,'#9b9e84',3);
  rect(svg,481,67,163,91,'none','#6c846f',3,2);text(svg,561,84,c.t('ШТАМП','STAMP'),'#536b5c',14);
  rect(svg,106,267,186,55,'none','#87997f',2,2);text(svg,199,278,c.t('КОНТРОЛЬ','CONTROL'),'#536b5c',13);
  if(on){
   rect(svg,68,36,626,306,'#31174e','none',0,2).setAttribute('opacity','.71');
   const defs=S(svg,'defs'),clip=S(defs,'clipPath',{id:'fr-uv-beam'});circle(clip,xx,yy,108,'white','none',0);
   const reveal=S(svg,'g',{'clip-path':'url(#fr-uv-beam)'});
   circle(reveal,xx,yy,108,'#865ad0','none',0).setAttribute('opacity','.35');
   text(reveal,562,122,'M-27','#c4ffad',37);text(reveal,199,301,'A-41','#c4ffad',26);
   circle(svg,xx,yy,108,'none','#b09af8',3);circle(svg,xx,yy,5,'#e5e0ff','none',0);
   if(Math.hypot(xx-562,yy-122)<70){if(!c.state.uvSeen){save(c,s=>s.uvSeen=true);event(c,c.t('УФ-отметка обнаружена','UV mark located'))}c.discover?.({id:'uv-stamp',title:c.t('УФ-штамп','UV stamp'),body:'M-27'})}
  }
  state.textContent=on?(c.state.uvSeen?c.t('Скрытая отметка проявилась в штампе.','A hidden mark has appeared in the stamp.'):c.t('Перемещай луч по ведомости.','Move the beam over the register.')):c.t('Лампа выключена.','Lamp is off.');
 }
 svg.addEventListener('pointerdown',e=>{const r=svg.getBoundingClientRect();save(c,s=>{s.x=Math.round(clamp((e.clientX-r.left)/r.width*100,0,100,0));s.y=Math.round(clamp((e.clientY-r.top)/r.height*100,0,100,0))});x.input.value=String(c.state.x);x.out.textContent=x.input.value;y.input.value=String(c.state.y);y.out.textContent=y.input.value;paint()});
 input(c,p,'code',c.t('Скрытая отметка','Hidden mark'));submit(c,p,()=>!!c.state.uvSeen&&normal(c.state.code)==='M-27',L('Отметка M-27 связывает ведомость с закрытой процедурой переноса.','Mark M-27 ties the register to an internal transfer procedure.'),L('Наведи включённый луч на верхний штамп и перепиши проявившееся обозначение.','Aim the active beam at the upper stamp and enter the revealed code.'));paint()
}

/* 2: separate native microscope views with meaningful magnification/focus. */
function fibers(svg,c,type,focused,mag){
 const centers=[[190,190],[570,190]];
 function lens(cx,cy,sample){
  const n=sample?'sample':'reference',defs=S(svg,'defs'),clip=S(defs,'clipPath',{id:'fr-micro-'+n});circle(clip,cx,cy,133,'white','none',0);circle(svg,cx,cy,146,'#0e201f','#7c9a8b',5);circle(svg,cx,cy,134,'#d2d8be','#405c4b',2);
  const g=S(svg,'g',{'clip-path':'url(#fr-micro-'+n+')'});
  const sharp=sample?focused:true,pattern=sample?type:'B';const count=mag===200?8:mag===100?5:3;
  for(let i=0;i<count;i++){const y=cy-118+i*(236/Math.max(1,count-1));const sw=sharp?7:19;
   if(pattern==='B'){
    path(g,`M${cx-145} ${y} Q${cx-92} ${y-25} ${cx-45} ${y} T${cx+45} ${y} T${cx+145} ${y}`,'#626b86',sw);
    if(sharp)path(g,`M${cx-145} ${y+7} Q${cx-94} ${y+32} ${cx-45} ${y+7} T${cx+45} ${y+7} T${cx+145} ${y+7}`,'#b3b0a1',4);
   }else if(pattern==='A'){
    line(g,cx-145,y-22,cx+145,y+18,'#778c98',sw);if(sharp)line(g,cx-145,y-13,cx+145,y+27,'#b8c2b9',3);
   }else{
    path(g,`M${cx-145} ${y} L${cx-70} ${y-14} L${cx-16} ${y+16} L${cx+50} ${y-9} L${cx+145} ${y+11}`,'#8e7967',sw);
    if(sharp)for(const d of [-65,10,75]){line(g,cx+d,y,cx+d+15,y-24,'#8e7967',3);line(g,cx+d,y,cx+d-19,y+18,'#a89475',3)}
   }
  }
  if(!sharp){circle(g,cx,cy,132,'#c7c9bd','none',0).setAttribute('opacity','.45')}
  if(mag<200){circle(g,cx,cy,130,'#e1e3cc','none',0).setAttribute('opacity','.22')}
  text(svg,cx,353,sample?c.t('ОБРАЗЕЦ ','SAMPLE ')+type:c.t('ВОЛОКНО С ПЛОМБЫ','SEAL FIBER'),'#d7e8d0',20);
 }
 lens(...centers[0],false);lens(...centers[1],true)
}
function microscope(c){
 const p=setup(c,L('Микроскоп: волокна','Microscope: fibers'),L('На защитной ленте осталась короткая нить. Сравни её условную микрофотографию с образцами A, B и C. Повысь увеличение до 200× и настрой фокус, чтобы различать структуру переплетения.','A short thread remained on the protective tape. Compare its simulated micrograph with samples A, B and C. Set magnification to 200× and adjust focus until the strand structure is distinct.'));
 const box=E('section','fr-instrument');box.append(E('p','fr-kicker',c.t('МИКРОСКОП · СРАВНЕНИЕ','MICROSCOPE · COMPARISON')));p.append(box);const svg=screen(box,c.t('Два поля микроскопа: эталон и образец','Two microscope fields: reference and sample'));
 const controls=E('div','fr-controls');box.append(controls);const status=E('p','fr-status');status.setAttribute('aria-live','polite');box.append(status);
 selectRows(c,controls,'sample',[['A',L('Образец A','Sample A')],['B',L('Образец B','Sample B')],['C',L('Образец C','Sample C')]],paint,'A');
 selectRows(c,controls,'mag',[['40',L('40×','40×')],['100',L('100×','100×')],['200',L('200×','200×')]],paint,'40');
 slider(c,controls,c.t('Фокус','Focus'),'focus',0,100,1,25,paint);
 function paint(){
  const s=['A','B','C'].includes(c.state.sample)?c.state.sample:'A',mag=Number(c.state.mag||40),f=clamp(c.state.focus,0,100,25),sharp=f>=55&&f<=70;
  svg.replaceChildren();rect(svg,0,0,760,380,'#182f2c','#182f2c',0,0);fibers(svg,c,s,sharp,mag);
  if(sharp&&mag===200){if(!has(c,'observed',s)){list(c,'observed',s);event(c,c.t('Фактура образца осмотрена','Sample texture inspected'))}const shapes={A:c.t('Прямые наклонные волокна','Straight slanted fibers'),B:c.t('Волнистые волокна','Wavy fibers'),C:c.t('Ломаный рисунок волокон','Angular fiber pattern')};c.discover?.({id:'fiber-'+s,title:c.t('Микроскоп · образец ','Microscope · sample ')+s,body:shapes[s]})}
  status.textContent=sharp?mag===200?c.t('Фокус настроен: структура видна.','Focus set: structure visible.'):c.t('Фокус настроен. Увеличь для деталей.','Focus set. Increase magnification for detail.'):c.t('Нить размыта. Подстрой фокус.','Fiber is blurred. Adjust focus.');
 }
 selectRows(c,p,'answer',[['A',L('Совпадает A','Match A')],['B',L('Совпадает B','Match B')],['C',L('Совпадает C','Match C')]],null,'');
 submit(c,p,()=>has(c,'observed','B')&&c.state.answer==='B',L('Переплетение совпадает с образцом B.','The strand pattern matches sample B.'),L('Осмотри образец B при 200× с резким фокусом и сравни характер переплетения.','Inspect sample B at 200× in sharp focus and compare strand patterns.'));paint()
}

/* 3: a simulated scan separates the dark cross-out from the underlying inscription. */
function restore(c){
 const p=setup(c,L('Восстановление надписи','Inscription restoration'),L('На контрольном листе кто-то перечеркнул строку назначения. Включай условные каналы снимка и меняй контраст. В одном канале верхний штрих ослабевает, а исходные символы остаются видимыми.','Someone crossed out the destination line on the control sheet. Try the simulated image channels and adjust contrast. One channel weakens the top ink, leaving the original characters visible.'));
 const box=E('section','fr-instrument');box.append(E('p','fr-kicker',c.t('СКАНЕР · КАНАЛЫ','SCANNER · CHANNELS')));p.append(box);const svg=screen(box,c.t('Лист с зачёркнутой строкой','Sheet with crossed-out line'));
 const controls=E('div','fr-controls');box.append(controls);const status=E('p','fr-status');status.setAttribute('aria-live','polite');box.append(status);
 selectRows(c,controls,'channel',[['normal',L('Обычный','Normal')],['contrast',L('Контрастный','Contrast')],['recover',L('Условный ИК-канал','Simulated IR channel')]],paint,'normal');
 slider(c,controls,c.t('Контраст','Contrast'),'contrast',0,100,1,30,paint);
 function paint(){
  const channel=c.state.channel||'normal',strength=clamp(c.state.contrast,0,100,30),recovered=channel==='recover'&&strength>=65;
  svg.replaceChildren();rect(svg,0,0,760,380,'#172a27','#172a27',0,0);rect(svg,68,25,625,331,'#d6d3b9','#82937c',3,4);
  text(svg,104,67,c.t('КОНТРОЛЬНЫЙ ЛИСТ','CONTROL SHEET'),'#32493a',25,'start');text(svg,105,108,'M-27','#3e5846',24,'start');
  for(const y of [145,174,278,306])line(svg,105,y,651,y,'#b0b39a',3);
  text(svg,104,206,c.t('НАЗНАЧЕНИЕ','DESTINATION'),'#566e58',18,'start');
  text(svg,480,239,'S-3',channel==='recover'?'#34547a':'#5f6670',43);
  const ink=channel==='normal'?'#222d29':channel==='contrast'?'#0c2019':'#5a7769';const alpha=recovered?Math.max(.09,.38-strength/300):.98;
  const g=S(svg,'g',{opacity:alpha});for(const [i,d] of ['M352 219 Q445 252 611 218','M345 237 Q460 205 609 255','M352 257 Q462 225 612 236','M369 214 L593 260','M348 250 L620 226'].entries())path(g,d,ink,channel==='recover'?11:18);
  if(!recovered&&channel!=='recover')rect(svg,345,218,269,43,ink,'none',0,5).setAttribute('opacity',channel==='contrast'?'.86':'.72');
  if(recovered){if(!c.state.readRestored){save(c,s=>s.readRestored=true);event(c,c.t('Исходные символы восстановлены','Underlying characters restored'))}c.discover?.({id:'restored-line',title:c.t('Контрольный лист','Control sheet'),body:c.t('Назначение: S-3','Destination: S-3')})}
  status.textContent=recovered?c.t('Восстановленная строка снова читается.','The restored line is readable.'):c.t('Верхний штрих ещё перекрывает исходные символы.','The top ink still obscures the original characters.');
 }
 input(c,p,'destination',c.t('Восстановленное место назначения','Restored destination'));submit(c,p,()=>!!c.state.readRestored&&normal(c.state.destination)==='S-3',L('Восстановлено назначение S-3.','Destination S-3 restored.'),L('Используй условный ИК-канал и подстрой контраст, затем перепиши восстановленную строку.','Use the simulated IR channel, adjust contrast and enter the restored line.'));paint()
}

/* 4: a fictional instrument comparison, no real-world reagents or protocols. */
const profiles={trace:['teal','double'],K1:['amber','single'],K2:['teal','double'],K3:['purple','triangle']};
const palette={teal:'#72c6b0',amber:'#e5b16b',purple:'#bc9bdf'};
function well(svg,x,y,id,results,c){
 rect(svg,x,y,168,139,'#2b4539','#78947f',2,8);text(svg,x+84,y+19,id==='trace'?c.t('СЛЕД','TRACE'):id,'#dfead0',19);
 for(let i=0;i<2;i++){
  const tested=!!results?.[id]?.[i],cx=x+46+i*76,cy=y+76;
  circle(svg,cx,cy,30,tested&&i===0?palette[profiles[id][0]]:'#1c3328','#97ae8c',2);
  if(tested&&i===1){const code=profiles[id][1];if(code==='double'){line(svg,cx-11,cy-13,cx-11,cy+13,'#dceacb',5);line(svg,cx+11,cy-13,cx+11,cy+13,'#dceacb',5)}else if(code==='single')line(svg,cx,cy-13,cx,cy+13,'#dceacb',5);else poly(svg,`${cx},${cy-14} ${cx-15},${cy+12} ${cx+15},${cy+12}`,'none','#dceacb',4)}
  text(svg,cx,y+121,i===0?'A':'B','#b5cbb0',15)
 }
}
function lab(c){
 const p=setup(c,L('Условная лаборатория','Simulated laboratory'),L('На ленте есть след защитного материала. Сравни его с архивными образцами K1, K2 и K3. Проведи два независимых условных теста: A показывает цветовой отклик, B показывает графический рисунок. Это игровая модель, не реальная химическая методика.','There is a protective material trace on the tape. Compare it with reference samples K1, K2 and K3. Run two independent simulated tests: A shows a color response and B a graphic signature. This is a fictional model, not a real chemical procedure.'));
 const box=E('section','fr-instrument');box.append(E('p','fr-kicker',c.t('ЛАБОРАТОРИЯ · СИМУЛЯЦИЯ','LAB · SIMULATION')));p.append(box);const svg=screen(box,c.t('Четыре образца с двумя индикаторами','Four samples with two indicators'),'0 0 760 380');
 const controls=E('div','fr-controls'),status=E('p','fr-status');status.setAttribute('aria-live','polite');box.append(controls,status);
 selectRows(c,controls,'sample',[['trace',L('След','Trace')],['K1',L('K1','K1')],['K2',L('K2','K2')],['K3',L('K3','K3')]],paint,'trace');
 const tests=E('div','fr-options');
 for(const i of [0,1]){const b=B(i===0?c.t('Тест A: цвет','Test A: color'):c.t('Тест B: рисунок','Test B: pattern'),()=>{const id=profiles[c.state.sample]?c.state.sample:'trace';save(c,s=>{if(!s.results||typeof s.results!=='object')s.results={};if(!s.results[id]||typeof s.results[id]!=='object')s.results[id]={};s.results[id][i]=true});event(c,c.t('Результат условного теста получен','Simulated test result received'));paint()},'fr-btn');b.dataset.frTest=String(i);tests.append(b)}controls.append(tests);
 function paint(){
  svg.replaceChildren();rect(svg,0,0,760,380,'#172e28','#172e28',0,0);rect(svg,14,54,732,285,'#294137','#779383',3,16);
  ['trace','K1','K2','K3'].forEach((id,i)=>well(svg,26+i*181,124,id,c.state.results,c));text(svg,380,82,c.t('СРАВНЕНИЕ УСЛОВНЫХ ОБРАЗЦОВ','SIMULATED SAMPLE COMPARISON'),'#dce8c9',22);
  const id=profiles[c.state.sample]?c.state.sample:'trace',r=c.state.results?.[id]||{},p=profiles[id],names={teal:c.t('бирюзовый','teal'),amber:c.t('янтарный','amber'),purple:c.t('фиолетовый','purple'),double:c.t('две полосы','two bars'),single:c.t('одна полоса','one bar'),triangle:c.t('треугольник','triangle')};
  status.textContent=(id==='trace'?c.t('След','Trace'):id)+': A — '+(r[0]?names[p[0]]:c.t('не проверено','not tested'))+' · B — '+(r[1]?names[p[1]]:c.t('не проверено','not tested'));if(r[0]&&r[1])c.discover?.({id:'sample-'+id,title:c.t('Результат двух тестов','Two test results'),body:status.textContent});
 }
 selectRows(c,p,'answer',[['K1',L('Совпадает K1','Match K1')],['K2',L('Совпадает K2','Match K2')],['K3',L('Совпадает K3','Match K3')]],null,'');
 submit(c,p,()=>!!c.state.results?.trace?.[0]&&!!c.state.results?.trace?.[1]&&!!c.state.results?.K2?.[0]&&!!c.state.results?.K2?.[1]&&c.state.answer==='K2',L('Оба условных результата совпадают с K2.','Both simulated results match K2.'),L('Проверь след и выбранный эталон обоими тестами. Совпадения только по цвету недостаточно.','Test the trace and the chosen reference with both tests. Color alone is insufficient.'));paint()
}

/* 5: open and inspect the actual storage compartments, preserving misleading alternatives. */
function cabinet(c){
 const p=setup(c,L('Осмотр архивных ящиков','Archive compartment inspection'),L('По восстановленной строке и двум лабораторным результатам проверь ящики. Открой нужный и осмотри инвентарную бирку объекта: она должна совпасть с ведомостью, а разрешение должно совпасть с УФ-меткой.','Using the restored line and lab results, inspect the compartments. Open the correct one and examine the object plate: it should match the register, while authorization should match the UV mark.'));
 const box=E('section','fr-instrument');box.append(E('p','fr-kicker',c.t('АРХИВ · ОСМОТР','ARCHIVE · INSPECTION')));p.append(box);const svg=screen(box,c.t('Три архивных ящика','Three archive compartments'));
 const controls=E('div','fr-controls'),status=E('p','fr-status');status.setAttribute('aria-live','polite');box.append(controls,status);
 selectRows(c,controls,'drawer',[['S-1',L('Ящик S-1','Drawer S-1')],['S-2',L('Ящик S-2','Drawer S-2')],['S-3',L('Ящик S-3','Drawer S-3')]],paint,'S-1');
 const inspect=B(c.t('Осмотреть содержимое','Inspect contents'),()=>{if(c.state.drawer==='S-3'){save(c,s=>s.inspected=true);event(c,c.t('Инвентарная бирка и разрешение осмотрены','Inventory plate and authorization inspected'))}paint()});inspect.dataset.frInspect='1';controls.append(inspect);
 function paint(){
  const selected=c.state.drawer||'S-1';svg.replaceChildren();rect(svg,0,0,760,380,'#182b23','#182b23',0,0);
  rect(svg,22,44,716,286,'#536957','#91a889',3,9);
  for(const [i,id] of ['S-1','S-2','S-3'].entries()){const xx=42+i*230,open=id===selected;rect(svg,xx,78,218,228,open?'#172e23':'#6f836c','#263e2e',3,4);text(svg,xx+109,61,id,'#e7ebd1',22);
   if(!open){rect(svg,xx+67,174,84,20,'#a8b6a2','#304939',2,5);continue}
   if(id==='S-1'){rect(svg,xx+36,135,146,101,'#b5a27f','#3d5740',2,6);text(svg,xx+109,186,'A-41','#2c4735',25)}
   else if(id==='S-2'){line(svg,xx+19,248,xx+199,248,'#9cb095',3);text(svg,xx+109,187,'—','#9db69a',30)}
   else{rect(svg,xx+32,100,151,119,'#b5ad80','#7e906b',3,8);rect(svg,xx+47,115,121,90,'#e5e0c3','#8d9c7d',2,4);line(svg,xx+61,143,xx+153,143,'#a0ae8e',2);line(svg,xx+61,162,xx+153,162,'#a0ae8e',2);text(svg,xx+109,188,'A-14','#304734',24);rect(svg,xx+42,231,134,44,'#e1d7ae','#7b8d72',2,4);text(svg,xx+109,252,'M-27','#354d37',24)}
  }
  if(selected==='S-3'&&c.state.inspected)c.discover?.({id:'drawer-s3',title:c.t('Ящик S-3','Drawer S-3'),body:c.t('Инвентарная бирка A-14; разрешение M-27.','Inventory plate A-14; authorization M-27.')});status.textContent=selected==='S-3'&&c.state.inspected?c.t('Инвентарная бирка A-14; разрешение M-27.','Inventory plate A-14; authorization M-27.'):c.t('Открой и осмотри содержимое выбранного ящика.','Open and inspect the selected compartment.');
 }
 submit(c,p,()=>c.state.drawer==='S-3'&&!!c.state.inspected,L('Факсимиле A-14 найдено в S-3, разрешение M-27 подтверждено.','Facsimile A-14 found in S-3, authorization M-27 confirmed.'),L('Открой ящик, совпадающий с восстановленной строкой, и осмотри его содержимое.','Open the compartment matching the restored line and inspect its contents.'));paint()
}

/* 6: physical evidence board + final reasoning, exact supporting set. */
function final(c){
 const p=setup(c,L('Собери доказательства','Build the evidence set'),L('Выбери только материалы, которые подтверждают один маршрут. Затем объясни, что произошло с факсимиле. Контрольная метка и несовпадающий образец — не доказательства переноса.','Select only materials that support one route. Then explain what happened to the facsimile. The control mark and nonmatching sample are not evidence of the transfer.'));
 const board=E('div','fr-proof-board');const items=[['uv','M-27',L('УФ-штамп','UV stamp')],['fiber','B',L('Волокно B','Fiber B')],['dest','S-3',L('Восстановленная строка','Restored line')],['lab','K2',L('Две лабораторные пробы','Two lab tests')],['cabinet','A-14/M-27',L('Находка в архиве','Archive finding')],['control','A-41',L('Контрольный образец','Control sample')],['nonmatch','K1',L('Несовпадающий образец','Nonmatching sample')]];
 function paint(){for(const b of board.children)b.setAttribute('aria-pressed',String(has(c,'proof',b.dataset.frProof)))}
 for(const [id,mark,title] of items){
  const b=B('',()=>{save(c,s=>{const a=Array.isArray(s.proof)?s.proof:[];s.proof=a.includes(id)?a.filter(x=>x!==id):[...a,id]});paint()},'fr-proof');b.dataset.frProof=id;
  const svg=S(null,'svg',{viewBox:'0 0 240 120',role:'img','aria-label':v(c,title)});rect(svg,0,0,240,120,'#203d30','#759676',2,8);
  if(id==='uv'){rect(svg,24,17,192,87,'#4e386e','#a792d7',2,4);text(svg,120,60,mark,'#ceffb2',33)}
  else if(id==='fiber'){for(let i=0;i<4;i++)path(svg,`M20 ${23+i*22} Q65 ${8+i*22} 120 ${23+i*22} T220 ${23+i*22}`,'#9296b3',6);text(svg,120,105,mark,'#f1e7d3',22)}
  else if(id==='lab'){circle(svg,77,52,29,palette.teal,'#93b49c',2);circle(svg,163,52,29,'#253c2e','#93b49c',2);line(svg,154,39,154,65,'#dceacb',5);line(svg,172,39,172,65,'#dceacb',5);text(svg,120,103,mark,'#e6ecd5',20)}
  else{rect(svg,30,22,180,76,'#b9bd9e','#819878',3,4);text(svg,120,59,mark,'#2c4733',28)}
  b.append(svg,E('strong','',v(c,title)));board.append(b)
 }
 p.append(board);paint();
 selectRows(c,p,'verdict',[['stolen',L('Факсимиле похищено неизвестным лицом','Facsimile stolen by an unknown person')],['wrong',L('Контрольный образец A-41 перепутали с экспонатом','Control sample A-41 confused with the exhibit')],['transfer',L('A-14 временно перенесли в S-3 по отметке M-27; это подтверждено следами и находкой','A-14 temporarily transferred to S-3 under M-27, supported by traces and finding')]],null,'');
 submit(c,p,()=>{const a=Array.isArray(c.state.proof)?c.state.proof:[];return a.length===5&&['uv','fiber','dest','lab','cabinet'].every(x=>a.includes(x))&&c.state.verdict==='transfer'},L('Доказательная цепочка замкнулась: разрешённый временный перенос.','The evidence chain is complete: authorized temporary transfer.'),L('Отдели пять подтверждающих материалов от контрольной метки и несовпадающего эталона.','Separate the five supporting materials from the control mark and nonmatching reference.'))
}
(window.GTNewCaseModules??=[]).push({
 id:'forensics-glass-mark',title:L('След на стекле','The Mark on Glass'),summary:L('Факсимиле пропало из экспозиции. Исследуй скрытую УФ-метку, волокна, зачёркнутую строку и условные лабораторные отклики, чтобы восстановить его маршрут.','A facsimile vanishes from the exhibition. Examine a hidden UV mark, fibers, a crossed-out inscription, and simulated lab responses to reconstruct its route.'),intro:L('Перед утренним показом стеклянная витрина осталась пустой. Вчера хранитель проверял факсимиле A-14, но в официальном журнале переноса нет ясной записи. На боковой ленте осталась нить, а в ведомости обнаружена зачёркнутая строка. Твоя задача — не угадывать виновного: установи, что произошло с предметом, используя независимые визуальные проверки. Все лабораторные приборы здесь являются вымышленными игровыми моделями.','Before the morning exhibition, a glass display is empty. The keeper inspected facsimile A-14 yesterday, but the official transfer ledger has no clear entry. A fiber remains on the side tape, and a line in the register has been crossed out. Your task is not to guess a culprit: establish what happened using independent visual checks. All laboratory instruments here are fictional game simulations.'),level:'hard',minutes:35,mechanics:[L('УФ-лампа','UV lamp'),L('Микроскоп','Microscope'),L('Восстановление надписи','Inscription restoration'),L('Условные лабораторные тесты','Simulated lab tests'),L('Осмотр предметов','Object inspection')],
 stages:[
 {id:'uv',title:L('Невидимый штамп','Invisible stamp'),story:L('Строка переноса внешне пуста, но на ведомости есть служебный штамп. Контрольная метка внизу — другой образец.','The transfer line appears blank, but the register has a service stamp. The lower control mark is a different sample.'),hint:L('Перемести включённый луч к верхнему правому штампу.','Move the enabled beam to the upper-right stamp.'),render:uv},
 {id:'fiber',title:L('Нить на ленте','Fiber on the tape'),story:L('С защитной ленты взяли схематичный образец волокна. Архив предоставил три условные микрофотографии. Сравни структуру, а не только оттенок.','A schematic fiber sample was taken from the protective tape. The archive supplied three simulated micrographs. Compare structure, not just color.'),hint:L('При 200× и хорошем фокусе видно переплетение двух нитей.','At 200× with good focus, the two-strand structure is visible.'),render:microscope},
 {id:'inscription',title:L('Зачёркнутая строка','Crossed-out line'),story:L('Контрольный лист сохранился. Назначение перечёркнуто, однако исходный штрих прослеживается в одном из условных каналов сканера.','The control sheet survives. The destination is crossed out, yet an underlying stroke can be recovered in a simulated scanner channel.'),hint:L('Попробуй условный ИК-канал и более высокий контраст.','Try the simulated IR channel and higher contrast.'),render:restore},
 {id:'lab',title:L('Два независимых теста','Two independent tests'),story:L('След защитного материала сравнивают с архивными эталонами. Один цвет — слишком слабое доказательство: у каждого образца есть ещё графический отклик.','The protective material trace is compared with archive references. A color alone is weak evidence: each sample has a graphic response too.'),hint:L('Проведи тест A и B на следе и эталоне, прежде чем выбрать совпадение.','Run tests A and B on the trace and reference before choosing a match.'),render:lab},
 {id:'cabinet',title:L('Архивная находка','Archive finding'),story:L('Подготовлены три архивных ящика. Маршрут указывает на один из них. Важно сопоставить сам предмет, номер ведомости и разрешение.','Three archive compartments are prepared. The route points to one of them. Match the object itself, register number and authorization.'),hint:L('Восстановленное назначение — номер нужного ящика.','The restored destination is the compartment number.'),render:cabinet},
 {id:'verdict',title:L('Цепочка доказательств','Evidence chain'),story:L('Факсимиле найдено. Собери подтверждающие материалы и исключи два контрольных образца, прежде чем объяснить временный перенос.','The facsimile is found. Assemble the supporting materials and exclude the two controls before explaining the temporary transfer.'),hint:L('Контрольная метка A-41 и несовпадающий K1 не подтверждают маршрут A-14.','Control mark A-41 and nonmatching K1 do not support A-14’s route.'),render:final}
 ],ending:L('Независимые признаки совпали: скрытая отметка M-27, характер волокна B, восстановленная строка S-3, два условных отклика K2 и инвентарная бирка A-14 на найденном факсимиле. Предмет не исчез бесследно — его временно перенесли в архив по служебной отметке. Хранитель восстановит запись в журнале, и утренний показ состоится.','Independent clues agree: hidden M-27 mark, B fiber pattern, restored S-3 line, two simulated K2 responses, and the A-14 plate on the recovered facsimile. The object did not disappear without trace: it was temporarily transferred to the archive under an internal mark. The keeper will restore the register entry and the morning exhibition can proceed.')});
})();
