/* Original local procedural atmosphere and opt-in reading of revealed text.
   No sound files, music quotes, remote voices, microphone or network. */
(()=>{'use strict';
const old=document.getElementById('quest-root'),modern=document.getElementById('gtnc-root'),root=old||modern;if(!root)return;
const ru=document.documentElement.lang==='ru',lang=ru?'ru':'en',T=(a,b)=>ru?a:b,txt=x=>typeof x==='string'?x:x?.[lang]||'';
const E=(tag,cls='',str='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e};
const B=(str,fn,cls='gia-button')=>{const b=E('button',cls,str);b.type='button';b.addEventListener('click',fn);return b};
const range=(label,v,fn)=>{const labelNode=E('label','gia-range');const title=E('span','gia-range-label',label),out=E('output','',String(Math.round(v*100))+'%'),r=E('input');r.type='range';r.min='0';r.max='100';r.step='1';r.value=String(Math.round(v*100));r.addEventListener('input',()=>{out.textContent=r.value+'%';fn(+r.value/100)});labelNode.append(title,out,r);return labelNode};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let context=null,ambientBus=null,effectBus=null,compressor=null,sceneNodes=[],activeNodes=new Set(),currentScene='',generation=0,enabled=false,sfx=true,ambience=.18,effect=.23,voiceVolume=.7,dialog=null,controls=null,voicePanel=null,status=null,voiceStatus=null,returnFocus=null,runKey='',prev=null,scheduled=false,spoken=null,speechTag=0,selectedVoice='',lastVoiceIds='';
const prefKey='gintoks-quest-audio-v29.1';
try{const p=JSON.parse(localStorage.getItem(prefKey)||'{}');const val=(v,def)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):def;ambience=val(p.ambience,ambience);effect=val(p.effect,effect);voiceVolume=val(p.voiceVolume,voiceVolume);sfx=p.sfx!==false}catch{}
function savePrefs(){try{localStorage.setItem(prefKey,JSON.stringify({ambience,effect,voiceVolume,sfx}))}catch{}}
function active(){const x=window.GTInvestigationJournal?.context?.();if(!x||!x.header||x.opening||['briefing','completed','finished'].includes(x.r.phase))return null;return x}
function effectsAllowed(x){if(!x||reduced.matches)return false;const mode=x.modern?x.r.fx:window.GTCinematic?.mode?.();return mode!=='off'}
const visible=e=>e&&e.isConnected&&!e.closest('[hidden],[aria-hidden=true],details:not([open])')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const sourceText=e=>{let copy=e.cloneNode(true);for(let n of copy.querySelectorAll('button,input,svg,[hidden],[aria-hidden=true],.gtj-note-actions,.gia-voice-entry'))n.remove();return copy.textContent};
const themeNames={magic:T('Шёпот магического контура','Whisper of the magic circuit'),rain:T('Дождь за окном','Rain outside'),street:T('Далёкая улица','Distant street'),corridor:T('Тихий коридор','Quiet corridor'),archive:T('Архив и приборы','Archive and instruments'),night:T('Ночная комната','Night room')};
function theme(x){if(x.id?.startsWith('mystic-'))return 'magic';let raw=(txt(x.stage?.title)+' '+txt(x.stage?.story)+' '+x.id).toLowerCase();
 if(/дожд[ьяею]|rain|downpour|drizzle/.test(raw))return 'rain';
 if(/площад[ьи]|улиц[аеуы]|город|трамва|станци|street|square|city|tram|station|newyear|outdoor/.test(raw))return 'street';
 if(/коридор|лестниц|подъезд|корпус|corridor|stairs|hallway|passage|hotel/.test(raw))return 'corridor';
 if(/архив|терминал|музей|лаборатор|archive|terminal|museum|laboratory|digital|atlas|school|academy/.test(raw))return 'archive';
 return 'night'
}
function stopItem(item){try{item.stop?.()}catch{}try{item.disconnect?.()}catch{}activeNodes.delete(item)}
function clearScene(){for(const item of sceneNodes)stopItem(item);sceneNodes=[];currentScene=''}
function shutdown(){++generation;enabled=false;clearScene();for(const n of [...activeNodes])stopItem(n);if(context){try{context.close().catch(()=>{})}catch{}}context=null;ambientBus=null;effectBus=null;compressor=null;updateUI()}
function gain(v){const g=context.createGain();g.gain.value=v;return g}
function stereo(pan){if(context.createStereoPanner){const p=context.createStereoPanner();p.pan.value=pan;return p}return gain(1)}
function filter(type,f,q=.7){const x=context.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x}
function seeded(seed){let state=seed>>>0||1;return()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)/4294967296)*2-1}}
function noiseBuffer(seconds,seed,colour=.0){const length=Math.floor(context.sampleRate*seconds),b=context.createBuffer(1,length,context.sampleRate),d=b.getChannelData(0),rand=seeded(seed);let last=0;for(let i=0;i<length;i++){last=colour*last+(1-colour)*rand();d[i]=last}const fade=Math.min(Math.floor(context.sampleRate*.025),length>>2);for(let i=0;i<fade;i++){const f=i/fade;d[i]*=f;d[length-i-1]*=f}return b}
function remember(node,scene=false){activeNodes.add(node);if(scene)sceneNodes.push(node);return node}
function noiseLayer(seconds,seed,colour,type,f,level,pan){const source=context.createBufferSource();source.buffer=noiseBuffer(seconds,seed,colour);source.loop=true;const filt=filter(type,f),g=gain(level),p=stereo(pan);source.connect(filt).connect(g).connect(p).connect(ambientBus);for(const n of [source,filt,g,p])remember(n,true);source.start()}
function bedTone(freq,level,pan){const o=context.createOscillator(),g=gain(level),p=stereo(pan);o.type='sine';o.frequency.value=freq;o.connect(g).connect(p).connect(ambientBus);for(const n of [o,g,p])remember(n,true);o.start()}
function makeScene(name){
 if(!context||context.state!=='running'||currentScene===name)return;clearScene();currentScene=name;
 // All textures are procedural noise and inharmonic low beating tones.
 // Neither a sampled soundtrack nor a recognizable melodic sequence.
 if(name==='rain'){noiseLayer(3.2,0x0e11d,.18,'highpass',1250,.40,-.68);noiseLayer(4.1,0x0e44d,.31,'bandpass',2100,.33,.62);noiseLayer(6,0x0a123,.97,'lowpass',220,.12,0)}
 else if(name==='magic'){noiseLayer(5,0xa27b1,.92,'bandpass',820,.16,-.6);noiseLayer(6,0xc527d,.96,'lowpass',310,.17,.6);bedTone(87.43,.018,-.45);bedTone(141.12,.012,.44)}
 else if(name==='street'){noiseLayer(6,0x1d44c,.95,'lowpass',230,.44,-.68);noiseLayer(4.7,0x8c1aa,.7,'bandpass',520,.19,.57);noiseLayer(5,0x231a4,.83,'highpass',1200,.08,.2)}
 else if(name==='corridor'){noiseLayer(4.5,0x35aac,.86,'bandpass',420,.25,-.36);noiseLayer(6,0x1234c,.98,'lowpass',180,.4,.42);bedTone(57.3,.018,-.22)}
 else if(name==='archive'){noiseLayer(4,0x6fdaa,.87,'lowpass',480,.38,.35);bedTone(63.7,.025,-.55);bedTone(64.9,.021,.55)}
 else{noiseLayer(5.5,0x73abc,.97,'lowpass',290,.35,-.3);bedTone(51.7,.021,-.45);bedTone(53.2,.018,.5)}
 updateUI()
}
function adjust(){if(context){try{const time=context.currentTime;ambientBus?.gain.setTargetAtTime(ambience*.65,time,.04);effectBus?.gain.setTargetAtTime(effect*.6,time,.04)}catch{}}}
async function start(){
 const x=active();if(!effectsAllowed(x)){say(T('Окружение выключено настройкой эффектов или уменьшенным движением.','Atmospheric effects are disabled by your effects or reduced-motion setting.'));return}
 if(enabled||context){shutdown();say(T('Окружение остановлено.','Atmosphere stopped.'));return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A){say(T('Web Audio недоступно в браузере. Текст и субтитры работают.','Web Audio is unavailable. Text and captions remain available.'));return}
 const g=++generation;try{
  context=new A();ambientBus=gain(ambience*.65);effectBus=gain(effect*.6);compressor=context.createDynamicsCompressor();compressor.threshold.value=-16;compressor.ratio.value=5;ambientBus.connect(compressor);effectBus.connect(compressor);compressor.connect(context.destination);
  await context.resume();if(g!==generation)return;if(context.state!=='running'||!effectsAllowed(active())||active()?.key!==x.key){shutdown();return}
  enabled=true;makeScene(theme(x));say(T('Локальное звуковое окружение включено.','Local sound atmosphere enabled.'));updateUI()
 }catch{if(g===generation){shutdown();say(T('Не удалось запустить звук.','Could not start sound.'))}}
}
function burst(kind){
 const x=active();if(!enabled||!sfx||!effectsAllowed(x)||!context||context.state!=='running')return;
 const t=context.currentTime;
 if(kind==='ring'||kind==='pulse'){
  // Two brief inharmonic tones, spatially centered – an original notification,
  // not a ringtone borrowed from an operating system or a music recording.
  for(const [freq,offset,pan]of (kind==='ring'?[[407.5,0,-.18],[613.7,.07,.18]]:[[84.3,0,-.32],[119.1,.05,.32]])){
   const o=context.createOscillator(),g=gain(0),p=stereo(pan);o.frequency.value=freq;o.type='sine';o.connect(g).connect(p).connect(effectBus);
   const from=t+offset,end=from+(kind==='ring'?.19:.33);g.gain.setValueAtTime(0,from);g.gain.linearRampToValueAtTime(kind==='ring'?.13:.10,from+.022);g.gain.exponentialRampToValueAtTime(.0001,end);
   for(const n of [o,g,p])remember(n);o.onended=()=>{for(const n of [o,g,p])stopItem(n)};o.start(from);o.stop(end+.02)
  }
 }else{
  const dur=kind==='door'?.48:.23,source=context.createBufferSource(),g=gain(0),p=stereo(kind==='door'?.62:-.45),f=filter('lowpass',kind==='door'?380:2100);
  source.buffer=noiseBuffer(dur,kind==='door'?0x9ca5e:0xb6dea,kind==='door'?.91:.12);source.connect(f).connect(g).connect(p).connect(effectBus);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(kind==='door'?.35:.23,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  for(const n of [source,g,p,f])remember(n);source.onended=()=>{for(const n of [source,g,p,f])stopItem(n)};source.start(t);source.stop(t+dur+.02)
 }
}
function snap(x){return x.modern?{stage:x.index,events:new Set(x.r.events||[]),finding:new Set((x.r.findings||[]).map(e=>e.id))}:{stage:x.index,open:new Set(x.r.opened||[])}}
function sceneChanges(x){const now=snap(x);if(runKey!==x.key){shutdown();stopSpeech();runKey=x.key;prev=now;return}
 if(!effectsAllowed(x)&&enabled)shutdown();if(enabled&&theme(x)!==currentScene)makeScene(theme(x));
 if(!prev){prev=now;return}
 let kind='';
 if(now.stage>prev.stage){stopSpeech();const a=txt(x.stage?.title)+' '+txt(x.stage?.story);kind=/двер[ьи]|коридор|door|corridor|hallway/i.test(a)?'door':'pulse'}
 else if(x.modern){for(const e of now.events)if(!prev.events?.has(e)){kind=/звон|сообщени|прислал|письм|call|message|sent|inbox/i.test(e)?'ring':'pulse';break}if(!kind&&[...now.finding].some(i=>!prev.finding?.has(i)))kind='rustle'}
 else if(now.stage===prev.stage){for(const id of now.open)if(!prev.open?.has(id)){const e=x.stage?.evidence.find(y=>y.id===id);if(!e)continue;const a=txt(e.title);kind=e.kind==='chat'?'ring':/двер[ьи]|door/i.test(a)?'door':'rustle';break}}
 prev=now;if(kind)burst(kind)
}
function voiceList(){
 if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=='function')return [];
 try{return speechSynthesis.getVoices().filter(v=>v.localService===true&&String(v.lang||'').toLowerCase().split(/[-_]/)[0]===lang)}catch{return []}
}
function testimony(x){
 const rows=[],ids=new Set();const add=(id,label,body)=>{if(!label||typeof body!=='string'||!body.trim()||body.length>20000||ids.has(id))return;ids.add(id);rows.push({id,label,body})};
 if(!x)return rows;
 if(!x.modern){const scan=(stage,ids)=>{for(const eid of ids){const e=stage?.evidence.find(y=>y.id===eid);if(!e||!['interview','chat'].includes(e.kind))continue;add(stage.id+'/'+eid,txt(e.title),txt(e.body))}};
  if(x.r.players===1){for(const r of x.r.results||[])scan(x.c.stages.find(s=>s.id===r.stageId),r.opened||[]);scan(x.stage,x.r.opened||[])}
  else{const doc=root.querySelector('.q24-document[data-document-id]:not(:has(.q24-doc-cover))');if(doc&&x.r.opened.includes(doc.dataset.documentId))scan(x.stage,[doc.dataset.documentId])}
 }else{
  // Documented persistent transcripts in the living-watercolor call mechanic.
  if(x.id==='living-watercolor')for(let i=0;i<=Math.min(x.index,x.c.stages.length-1);i++){const log=x.r.stages?.[i]?.transcript;if(!Array.isArray(log)||log.length>12||!log.length||!log.every(v=>v&&typeof v.who==='string'&&v.who.length<=300&&typeof v.text==='string'&&v.text.length<=1500))continue;add('call/'+i,txt(x.c.stages[i]?.title),log.map(v=>v.who+' · '+v.text).join('\n'))}
  // Explicit reviewed findings from all official/new universe modules, when
  // the source title identifies a conversation, testimony or interview.
  for(const f of x.r.findings||[])if(f.stage<=x.index&&/(?:допрос|интервью|показани|разговор|свидетел|переписк|звонок|testimony|interview|conversation|call transcript|witness statement|chat)/iu.test(f.title))add('finding/'+f.id,f.title,f.body);
  const area=root.querySelector('.gtnc-puzzle');if(area)for(const e of area.querySelectorAll('.m4-transcript,.pd-transcript,.living-transcript,.gtnc-message,.gt-people-testimony,.gtp-testimony,.gtnc-interview-transcript')){
   if(!visible(e)||x.id==='living-watercolor'&&e.matches('.living-transcript'))continue;const label=e.getAttribute('aria-label')||txt(x.stage?.title),body=sourceText(e);add('visible/'+label+'/'+body,label,body)
  }
 }
 return rows
}
function stopSpeech(){++speechTag;if(spoken){try{speechSynthesis.cancel()}catch{}spoken=null}if(voiceStatus)voiceStatus.textContent=T('Озвучка остановлена.','Reading stopped.')}
function speak(row){
 const voices=voiceList();if(!voices.length){voiceSay(T('Локальный голос этого языка недоступен. Читай текст ниже.','No local voice for this language is installed. Read the caption below.'));return}
 if(!active()||!dialog?.open)return;stopSpeech();const id=++speechTag,voice=voices[0];let index=0;
 // Chunk at existing whitespace where possible, to avoid engines' long-utterance
 // limits. Caption stays the original exact source, and no new words are added.
 const chunks=[];let left=row.body;while(left.length>420){let at=left.lastIndexOf(' ',420);if(at<100)at=420;chunks.push(left.slice(0,at));left=left.slice(at)}if(left)chunks.push(left);
 const go=()=>{if(id!==speechTag||!dialog?.open||!active())return;if(index>=chunks.length){spoken=null;voiceSay(T('Озвучка завершена.','Reading complete.'));return}
  const u=new SpeechSynthesisUtterance(chunks[index++]);u.lang=voice.lang;u.voice=voice;u.rate=.92;u.volume=voiceVolume;spoken=u;
  u.onstart=()=>{if(id===speechTag)voiceSay(T('Компьютерная озвучка · текст улики ниже.','Computer-generated reading · source caption below.'))};
  u.onend=()=>{if(id===speechTag)go()};u.onerror=()=>{if(id===speechTag){spoken=null;voiceSay(T('Не удалось озвучить. Текст доступен ниже.','Reading failed. Caption remains available.'))}};
  try{speechSynthesis.speak(u)}catch{spoken=null;voiceSay(T('Не удалось озвучить.','Reading failed.'))}
 };go()
}
function say(s){if(status)status.textContent=s}
function voiceSay(s){if(voiceStatus)voiceStatus.textContent=s}
function updateUI(){
 if(controls){const x=active(),label=controls.querySelector('.gia-current');label.textContent=T('Текущая атмосфера: ','Current atmosphere: ')+(x?themeNames[theme(x)]:'—');const btn=controls.querySelector('.gia-start');btn.disabled=!effectsAllowed(x);btn.textContent=enabled?T('Остановить окружение','Stop atmosphere'):T('Включить звуковое окружение','Enable sound atmosphere');btn.setAttribute('aria-pressed',String(enabled));controls.querySelector('.gia-effect-note').textContent=effectsAllowed(x)?T('Стерео · локальный синтез. Дождь, шум или гул — оформление, не подсказка.','Stereo · local synthesis. Rain, noise or hum is atmosphere, not a clue.'):T('Фон и сюжетные эффекты отключены режимом эффектов или системной настройкой. Текст и ручная озвучка доступны.','Atmosphere and story effects disabled by effects or system preference. Captions and manual reading remain available.')}
 for(const b of root.querySelectorAll('.gia-open')){const text=enabled?T('◖ Звук · вкл.','◖ Sound · on'):T('◖ Звук · выкл.','◖ Sound · off');if(b.textContent!==text)b.textContent=text;if(b.getAttribute('data-gia-status')!==(enabled?'on':'off'))b.setAttribute('data-gia-status',enabled?'on':'off')}
}
function renderVoices(force=false){
 if(!voicePanel||!dialog?.open)return;let rows=testimony(active()),voices=voiceList(),key=rows.map(r=>r.id).join('|')+'#'+voices.map(v=>v.voiceURI||v.name).join('|');if(!force&&key===lastVoiceIds)return;lastVoiceIds=key;
 if(spoken)stopSpeech();voicePanel.replaceChildren(E('h3','',T('Озвучка и субтитры','Voice and captions')),E('p','gia-muted',T('Компьютерное чтение точного открытого текста, не запись реального человека. Используется только локальный голос языка браузера.','Computer-generated reading of exact reviewed text, not a recording of a real person. Only a local voice for this language is used.')));
 if(!rows.length){voicePanel.append(E('p','gia-empty',T('Открой показание или переписку, чтобы прочитать её здесь.','Open testimony or messages to read them here.')));return}
 const select=E('select','gia-select');select.setAttribute('aria-label',T('Открытая запись','Reviewed source'));for(const row of rows){let op=E('option','',row.label);op.value=row.id;select.append(op)}if(rows.some(r=>r.id===selectedVoice))select.value=selectedVoice;else selectedVoice=rows[0].id;
 const caption=E('blockquote','gia-caption');caption.setAttribute('aria-label',T('Точная расшифровка','Exact caption'));const play=B(T('▶ Озвучить','▶ Read aloud'),()=>speak(rows.find(r=>r.id===select.value)));play.disabled=!voices.length;const pause=B(T('■ Остановить','■ Stop'),stopSpeech);const row=E('div','gia-voice-actions');row.append(play,pause);voiceStatus=E('p','gia-status',voices.length?T('Локальный голос доступен.','Local voice available.'):T('Локальный голос не установлен. Полный текст доступен ниже.','No local voice installed. Full caption is below.'));voiceStatus.setAttribute('role','status');
 const draw=()=>{selectedVoice=select.value;caption.textContent=rows.find(r=>r.id===select.value)?.body||'';stopSpeech();voiceStatus.textContent=voices.length?T('Локальный голос доступен.','Local voice available.'):T('Локальный голос не установлен. Полный текст доступен ниже.','No local voice installed. Full caption is below.')};select.addEventListener('change',draw);
 voicePanel.append(select,row,range(T('Громкость озвучки','Voice volume'),voiceVolume,v=>{voiceVolume=v;savePrefs()}),voiceStatus,caption);draw()
}
function openDialog(preferVoice=false){
 const x=active();if(!x)return;returnFocus=document.activeElement;
 if(!dialog){dialog=E('dialog','gia-dialog');dialog.setAttribute('aria-labelledby','gia-title');let header=E('header','gia-header'),lead=E('div');lead.append(E('small','gia-kicker','GINTOKS / '+T('ЗВУКОВАЯ СРЕДА','SOUND ENVIRONMENT')));const title=E('h2','',T('Атмосфера расследования','Investigation atmosphere'));title.id='gia-title';lead.append(title);const close=B('×',()=>dialog.close());close.setAttribute('aria-label',T('Закрыть звук','Close sound'));header.append(lead,close);
  const content=E('div','gia-body');controls=E('section','gia-panel');controls.append(E('h3','',T('Окружение и эффекты','Atmosphere and effects')),E('p','gia-current'),E('p','gia-effect-note gia-muted'));
  const btn=B(T('Включить звуковое окружение','Enable sound atmosphere'),start,'gia-button gia-start');controls.append(btn,range(T('Громкость окружения','Ambient volume'),ambience,v=>{ambience=v;adjust();savePrefs()}));
  const label=E('label','gia-toggle'),check=E('input');check.type='checkbox';check.checked=sfx;check.addEventListener('change',()=>{sfx=check.checked;savePrefs()});label.append(check,E('span','',T('Сюжетные звуки: звонок, дверь, шорох','Story sounds: ring, door, rustle')));controls.append(label,range(T('Громкость эффектов','Effect volume'),effect,v=>{effect=v;adjust();savePrefs()}));status=E('p','gia-status',T('Звук выключен, пока ты сам его не включишь.','Sound is off until you explicitly enable it.'));status.setAttribute('role','status');controls.append(status);voicePanel=E('section','gia-panel gia-voice-panel');content.append(controls,voicePanel);dialog.append(header,content);document.body.append(dialog);dialog.addEventListener('close',()=>{stopSpeech();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else root.querySelector('.gia-open')?.focus({preventScroll:true})})
 }
 if(preferVoice){const doc=root.querySelector('.q24-document[data-document-id]');if(doc&&x.stage)selectedVoice=x.stage.id+'/'+doc.dataset.documentId;else{const list=testimony(x);selectedVoice=list[list.length-1]?.id||''}}
 if(!dialog.open)dialog.showModal();updateUI();renderVoices(true);if(preferVoice)voicePanel.scrollIntoView({block:'start',behavior:'instant'})
}
function scan(){
 scheduled=false;const x=active();if(!x){if(enabled||context)shutdown();if(dialog?.open)dialog.close();if(spoken)stopSpeech();runKey='';prev=null;return}
 let bar=root.querySelector('.gia-controls-row');if(!bar||bar.previousElementSibling!==x.header){bar?.remove();bar=E('div','gia-controls-row');const b=B(T('◖ Звук · выкл.','◖ Sound · off'),()=>openDialog(),'gia-open');b.setAttribute('aria-label',T('Настройки звука и озвучки','Sound and voice settings'));bar.append(b);x.header.after(bar)}
 const doc=root.querySelector('.q24-document[data-document-id]:not(:has(.q24-doc-cover))');
 if(doc&&['interview','chat'].includes(doc.dataset.cinematicKind)&&!doc.querySelector('.gia-voice-entry')){const b=B(T('◖ Озвучка и субтитры','◖ Voice and captions'),()=>openDialog(true),'gia-voice-entry');(doc.querySelector('.q24-document-head')||doc).after(b)}
 for(const e of root.querySelectorAll('.living-transcript,.m4-transcript,.pd-transcript,.gtnc-interview-transcript'))if(visible(e)&&!e.nextElementSibling?.classList.contains('gia-voice-entry'))e.after(B(T('◖ Озвучка и субтитры','◖ Voice and captions'),()=>openDialog(true),'gia-voice-entry'));
 sceneChanges(x);updateUI();if(dialog?.open)renderVoices()
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});root.addEventListener('click',schedule,true);document.addEventListener('gtj:discovery',schedule);document.addEventListener('gtnc:render',schedule);reduced.addEventListener?.('change',()=>{if(reduced.matches&&enabled)shutdown();updateUI()});document.addEventListener('visibilitychange',()=>{if(document.hidden){shutdown();stopSpeech()}});window.addEventListener('pagehide',()=>{shutdown();stopSpeech()});
try{window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(dialog?.open)renderVoices(true)})}catch{}
schedule();
})();
