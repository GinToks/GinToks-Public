(()=>{
'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

const ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b,$=id=>document.getElementById(id),legacyKey='gintoks-worlds-v1',key='gintoks-worlds-v2';
const interiors=window.GinToksWorldInterior;const frames=window.GinToksWorldFrames;const rich=window.GinToksWorldRich,pinKit=window.GinToksWorldPins,mediaKit=window.GinToksWorldMedia;const themes=['ember','sand','sea'],templates=['gallery','loft','orbit'],types=['art','sculpture','plant','light','shelf','sofa','rug','table','screen','portal','gift'],maxItems=24,maxImage=140000,maxBytes=4200000,maxNamedRooms=4,weatherTypes=['clear','rain','snow','aurora'];
const uid=()=>globalThis.crypto?.randomUUID?.()||'item-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const typeLabels={art:tr('Картина','Artwork'),sculpture:tr('Скульптура','Sculpture'),plant:tr('Растение','Plant'),light:tr('Светильник','Lamp'),shelf:tr('Книжный стеллаж','Bookshelf'),sofa:tr('Диван','Sofa'),rug:tr('Ковёр','Rug'),table:tr('Стол','Table'),screen:tr('Экран','Screen'),portal:tr('Дверь-портал','Portal door'),gift:tr('Сюрприз','Gift box')};
const setText=(id,text)=>{$(id).textContent=text;};
const obj=(type,label,note,color,x,z,rotation=0)=>({id:uid(),type,label,note,color,x,z,rotation,scale:1,enabled:true,target:'',giftCode:'',image:'',personal:false,openDate:''});
const personalTypes=new Set(["art","screen","gift"]);const personalCount=s=>s.objects.filter(o=>personalTypes.has(o.type)&&o.personal===true).length;const quotaMessage=()=>tr("Бесплатно: 3 личных объекта. Замени или удали существующий; большие лимиты появятся с серверными тарифами.","Free: 3 personal objects. Edit or remove an existing one; higher limits require future server entitlements.");const canPersonal=(s,o)=>o?.personal===true||personalCount(s)<3;let highlight=false,previewSize=null,snapGrid=true;const interactiveTypes=new Set(['art','light','shelf','screen','portal','gift']);
const roomPattern=/^(gallery|loft|orbit|room-[-a-zA-Z0-9]{1,70})$/;
const dateStyles=['terminal','aurora','midnight','sunset','forest','ocean','archive'];
const validISODate=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'2000-01-01'||v>'9999-12-31')return false;const d=new Date(v+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;};
function validateSchedule(v){if(v===undefined||v===null)return null;if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['date','style','lighting','weather'].includes(k))||!validISODate(v.date)||!dateStyles.includes(v.style)||!['day','night','warm','studio'].includes(v.lighting)||!weatherTypes.includes(v.weather))throw Error('schedule');return {date:v.date,style:v.style,lighting:v.lighting,weather:v.weather};}
const validRoomId=id=>typeof id==='string'&&roomPattern.test(id);
function starterBase(template){
 if(template==='gallery')return{template,title:tr('Моя галерея','My gallery'),theme:'ember',lighting:'day',objects:[
 obj('art',tr('Первый кадр','First frame'),tr('Здесь может быть фотография из путешествия или важный момент.','Place a travel photo or an important memory here.'),'#dd5838',-3,-2),
 obj('art',tr('Пауза','Stillness'),tr('Небольшое пространство для любимого образа.','A small space for a favorite image.'),'#d0ab78',0,-2.5),
 obj('art',tr('Горизонт','Horizon'),tr('Место для мечты, рисунка или фотографии.','A place for a dream, sketch or photograph.'),'#6b9c9b',3,-2),
 obj('sculpture',tr('В центре внимания','Centerpiece'),tr('У каждого мира есть точка притяжения.','Every world has a focal point.'),'#d68552',0,1.5),
 obj('plant',tr('Тихий угол','Quiet corner'),tr('Зелень делает пространство живым.','A little greenery brings the room to life.'),'#658769',-3.5,2.4)]};
 if(template==='loft')return{template,title:tr('Моя студия','My studio'),theme:'sand',lighting:'day',objects:[
 obj('art',tr('Доска идей','Inspiration board'),tr('Добавь изображение, которое задаёт направление.','Add an image that sets the direction.'),'#b46548',-2.7,-2),
 obj('sculpture',tr('Эксперимент','Experiment'),tr('Объект как напоминание о любопытстве.','An object to remind you to stay curious.'),'#8895af',2.2,-1.7),
 obj('plant',tr('Живое','Living thing'),tr('Маленький зелёный акцент.','A small green accent.'),'#58835b',-3.4,1.9),
 obj('light',tr('Тёплый свет','Warm light'),tr('Освещает личный уголок.','Light for a personal corner.'),'#ffb96e',2.9,1.9)]};
 return{template:'orbit',title:tr('Моя орбита','My orbit'),theme:'sea',lighting:'night',objects:[
 obj('sculpture',tr('Точка отсчёта','Origin'),tr('Выбери главную идею для этого мира.','Choose the central idea of this world.'),'#63d6bf',0,-.8),
 obj('art',tr('Следующая цель','Next destination'),tr('Добавь фото нового горизонта.','Add a picture of your next horizon.'),'#91e0c8',-3,-2.25),
 obj('art',tr('Созвездие памяти','Memory constellation'),tr('Что стоит сохранить в памяти?','What is worth remembering?'),'#9f95d7',3,-2.25),
 obj('light',tr('Маяк','Beacon'),tr('Личный ориентир.','A personal landmark.'),'#46b8d5',0,2.5)]};
}
function starter(template,roomId=template){
 const s=starterBase(template);s.roomId=roomId;s.weather='clear';
 const extras=[
  obj('light',tr('Живой свет','Living light'),tr('Нажми, чтобы включить или погасить.','Tap to switch the light on or off.'),'#ffd27d',3.3,1.9),
  obj('shelf',tr('Альбом воспоминаний','Memory album'),tr('Открой фотографии этой комнаты.','Open this room’s photos.'),'#9d876f',-3.7,-.3),
  obj('screen',tr('Мой киноуголок','My screening corner'),tr('Добавь короткое видео в редакторе.','Attach a short video in the editor.'),'#4ba9e8',3.6,-.3),
  obj('portal',tr('Другая комната','Another room'),tr('Открой дверь и перейди в другой мир.','Open the door and visit another world.'),'#db855e',3.7,2.7,0),
  obj('gift',tr('Маленький сюрприз','Little surprise'),tr('Здесь спрятано доброе пожелание: создай пространство, которое делает тебя счастливее.','A small wish: build a place that makes you happy.'),'#df795a',-1.6,2.1)];
 extras[3].target=''; // A new free world has one room; old saved portals remain intact.
 for(const item of extras)if(!s.objects.some(o=>o.type===item.type)&&s.objects.length<maxItems)s.objects.push(item);
 return s;
}
function validImage(s){return s===''||!!mediaKit.fromData(s,['image/jpeg','image/png','image/webp'],maxImage,1024,1024)||!!mediaKit.fromData(s,['image/gif'],250000,1024,1024)&&!!window.GinToksWorldGif?.validate(s);}
function validate(s){
 if(!s||typeof s!=='object'||!templates.includes(s.template)||!themes.includes(s.theme)||!['day','night','warm','studio'].includes(s.lighting)||typeof s.title!=='string'||s.title.length>60||!Array.isArray(s.objects)||s.objects.length>maxItems)throw new Error('schema');
 const seen=new Set(),a=s.objects.map(o=>{
  if(!o||typeof o!=='object'||typeof o.id!=='string'||!/^[-a-zA-Z0-9]{1,80}$/.test(o.id)||seen.has(o.id)||!types.includes(o.type)||typeof o.label!=='string'||o.label.length>60||typeof o.note!=='string'||o.note.length>350||typeof o.color!=='string'||!/^#[0-9a-f]{6}$/i.test(o.color)||!Number.isFinite(o.x)||o.x< -4||o.x>4||!Number.isFinite(o.z)||o.z< -3||o.z>3||!Number.isFinite(o.rotation)||o.rotation< -180||o.rotation>180||!validImage(o.image??''))throw new Error('object');
  const scale=o.scale??1,enabled=o.enabled??true,target=o.target??'',giftCode=o.giftCode??'';
  if(!Number.isFinite(scale)||scale<.5||scale>1.8||typeof enabled!=='boolean'||typeof target!=='string'||target!==''&&!validRoomId(target)||typeof giftCode!=='string'||giftCode.length>24||/[\u0000-\u001f\u007f]/.test(giftCode))throw Error('interactive object');
  seen.add(o.id);return {id:o.id,type:o.type,label:o.label,note:o.note,color:o.color,x:o.x,z:o.z,rotation:o.rotation,scale,enabled:o.type==='light'||o.type==='screen'?enabled:true,target:o.type==='portal'?target:'',giftCode:o.type==='gift'?giftCode:'',image:o.type==='art'?(o.image??''):'',personal:personalTypes.has(o.type)&&(typeof o.personal==='boolean'?o.personal||!!o.image:!!o.image||['screen','gift'].includes(o.type)),openDate:o.type==='gift'&&validISODate(o.openDate)?o.openDate:''};
 });const roomId=s.roomId??s.template,weather=s.weather??'clear';if(!validRoomId(roomId)||!weatherTypes.includes(weather))throw Error('room');
 const schedule=validateSchedule(s.schedule),interior=interiors.validate(s.interior);return{roomId,template:s.template,title:s.title,theme:s.theme,lighting:s.lighting,weather,objects:a,...(schedule?{schedule}:{}),...(interior?{interior}:{})};
}
let pinboard={title:'',pins:[]},boardPaintTimer=0;const QUALITY_KEY='gintoks-worlds-quality';let qualityPreference='auto';try{const stored=localStorage.getItem(QUALITY_KEY);if(['auto','eco','detail'].includes(stored))qualityPreference=stored;}catch{}const autoEco=()=>((navigator.deviceMemory??8)<=4||(navigator.hardwareConcurrency??8)<=4||matchMedia('(pointer:coarse)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData);const effectiveQuality=()=>qualityPreference==='auto'?(autoEco()?'eco':'detail'):qualityPreference;$('world-quality').value=qualityPreference;let scenes={},active='gallery',blocked=false,selected=null,renderer=null,mode='2d',webglFailed=false,want3d=true,saveTimer=0,requesting=false,baseline=null,conflicted=false,boardFocusPending=false,roomMap=false,focusSeq=0,editMode=false,home='gallery',sceneDirty=false,legacyBaseline=null,videoRevision=0,videoBusy=false;
const VIEW_KEY='gintoks-worlds-view';try{want3d=localStorage.getItem(VIEW_KEY)!=='2d';}catch{}const rememberView=v=>{try{localStorage.setItem(VIEW_KEY,v)}catch{}};
try{
 baseline=localStorage.getItem(key);legacyBaseline=localStorage.getItem(legacyKey);const raw=baseline||legacyBaseline;
 if(raw){const parsed=JSON.parse(raw),v2=!!baseline;if(parsed.version!==(v2?2:1)||!validRoomId(parsed.active)||typeof parsed.scenes!=='object'||!parsed.scenes||Array.isArray(parsed.scenes))throw Error('storage');
  const ids=v2?Object.keys(parsed.scenes):templates.filter(t=>Object.hasOwn(parsed.scenes,t));if(ids.length>templates.length+maxNamedRooms||ids.filter(id=>!templates.includes(id)).length>maxNamedRooms)throw Error('rooms');
  for(const id of ids){if(!validRoomId(id))throw Error('room');const v=validate(parsed.scenes[id]);if(v2&&v.roomId!==id)throw Error('room id');scenes[id]={...v,roomId:id};}
  if(!templates.includes(parsed.active)&&!Object.hasOwn(scenes,parsed.active))throw Error('active');
  active=parsed.active;home=v2?parsed.home:active;if(!templates.includes(home))throw Error('home');
 }
}catch{blocked=true;scenes={};active='gallery';home='gallery';}
window.GinToksWorldRoomContext=Object.freeze({active,home});
const current=()=>scenes[active]||(scenes[active]=starter(active,active));
let datePreview=null,datePreviewRoom='',dateSignature='',dateTimer=0;
function localCalendarDate(){const d=new Date();return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function activeSchedule(){if(datePreview&&datePreviewRoom===active)return datePreview;const schedule=current().schedule;return schedule?.date===localCalendarDate()?schedule:null;}
function effectiveScene(){const scene=current(),schedule=activeSchedule();const result={...scene,roomSize:previewSize||'small'};return schedule?{...result,lighting:schedule.lighting,weather:schedule.weather}:result;}
function effectiveBoard(){const k=window.GinToksBoardDesign,d=pinboard.design||k.defaults(),schedule=activeSchedule();return schedule?{...pinboard,design:{...d,preset:schedule.style,accent:null,wallpaper:''}}:pinboard;}
function dateForm(){return validateSchedule({date:$('date-scene-date').value,style:$('date-scene-style').value,lighting:$('date-scene-lighting').value,weather:$('date-scene-weather').value});}
function dateFormReset(){const s=current().schedule;$('date-scene-date').value=s?.date||localCalendarDate();$('date-scene-style').value=s?.style||'sunset';$('date-scene-lighting').value=s?.lighting||'warm';$('date-scene-weather').value=s?.weather||'clear';}
function showDateStatus(){const preview=datePreviewRoom===active&&!!datePreview,schedule=current().schedule,effective=activeSchedule();const badge=$('date-scene-badge');badge.hidden=!effective;badge.textContent=preview?tr('Предпросмотр даты','Date preview'):tr('Особая дата','Special date');badge.title=effective?effective.date:'';document.body.dataset.dateScene=preview?'preview':effective?'active':'off';document.body.dataset.dateLighting=effective?.lighting||current().lighting;document.body.dataset.dateWeather=effective?.weather||current().weather;$('date-scene-preview').textContent=preview?tr('Выйти из просмотра','End preview'):tr('Предпросмотр','Preview');$('date-scene-disable').disabled=!schedule;setText('date-scene-status',preview?tr('Предпросмотр временный, обычная сцена сохранена.','Temporary preview; regular scene is unchanged.'):effective?tr('Сегодня действует особая сцена.','Special scene is active today.'):schedule?tr('Запланировано: ','Scheduled: ')+schedule.date:tr('Особая дата не задана.','No special date set.'));}
function refreshDateScene(force=false){const schedule=activeSchedule(),signature=JSON.stringify([active,schedule,datePreviewRoom===active&&!!datePreview]);showDateStatus();if(!force&&signature===dateSignature)return;dateSignature=signature;renderPinMap();if(mode==='3d'&&renderer){renderer.setBoard(effectiveBoard());renderer.update(effectiveScene(),selected,false);}const d=effectiveBoard().design||window.GinToksBoardDesign.defaults();const plan=$('plan-items');interiors.applyPlan(plan,current(),schedule?window.GinToksBoardDesign.palette(d).bg:({ember:'#383b3c',sand:'#af8468',sea:'#234651'})[current().theme]);}
function queueDateCheck(){clearTimeout(dateTimer);const now=new Date(),midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0,50);dateTimer=setTimeout(()=>{refreshDateScene();queueDateCheck();},Math.max(100,Math.min(60000,midnight-now)));}
const allRoomIds=()=>[...new Set([active,...Object.keys(scenes),...templates.filter(id=>{try{return localStorage.getItem(id===home?'gintoks-worlds-board-v1':'gintoks-worlds-board-v1-room-'+id)!==null}catch{return false}})])];
const roomExists=id=>allRoomIds().includes(id);
const roomTitle=id=>scenes[id]?.title||({gallery:tr('Моя галерея','My gallery'),loft:tr('Моя студия','My studio'),orbit:tr('Моя орбита','My orbit')})[id]||tr('Без названия','Untitled');
const boardApi=()=>window.GinToksWorldBoard;
const videoApi=()=>window.GinToksWorldVideo;
const videoKey=(room,id)=>room+':'+id;
const selectedObject=()=>current().objects.find(o=>o.id===selected)||null;
function status(text){setText('storage-status',text);}
function save(immediate=false){clearTimeout(saveTimer);saveTimer=0;sceneDirty=true;if(blocked||conflicted){status(conflicted?tr('Другая вкладка изменила миры. Экспортируй текущий JSON и обнови страницу.','Another tab changed the worlds. Export your current JSON and reload.'):tr('Хранилище недоступно или повреждено. Экспортируй проект.','Storage is unavailable or damaged. Export your project.'));return false;}
 const commit=()=>{saveTimer=0;try{if(localStorage.getItem(key)!==baseline||baseline===null&&localStorage.getItem(legacyKey)!==legacyBaseline){conflicted=true;status(tr('Другая вкладка изменила миры. Экспортируй текущий JSON и обнови страницу.','Another tab changed the worlds. Export your current JSON and reload.'));return false;}const raw=JSON.stringify({version:2,active,home,scenes});localStorage.setItem(key,raw);baseline=raw;sceneDirty=false;publishQuota();status(tr('Сохранено в этом браузере','Saved in this browser'));return true;}catch{status(tr('Не удалось сохранить. Сделай резервную копию JSON.','Could not save. Make a JSON backup.'));return false;}};
 if(immediate)return commit();status(tr('Изменения…','Saving…'));saveTimer=setTimeout(commit,180);return true;
}
function assignSelected(id){if(!current().objects.some(o=>o.id===id))return;selected=id;renderUI(true);renderer?.select(selected);}
function renderRoomList(){
 const host=$('custom-room-list');host.replaceChildren();
 const extras=allRoomIds().filter(id=>id!==home);setText('rooms-count',allRoomIds().length+' / 1 · '+tr('миров','worlds'));setText('linked-room-count','1 / 1');
 for(const id of extras){const e=document.createElement('div');e.className='room-entry';const b=document.createElement('button');b.type='button';b.className='small room-go';b.dataset.roomId=id;b.textContent=roomTitle(id);b.setAttribute('aria-current',String(active===id));b.addEventListener('click',()=>switchRoom(id));const tag=document.createElement('span');tag.className='room-hint';tag.textContent=tr('Отдельный мир','Separate world');b.append();e.append(b,tag);host.append(e);}
 $('room-create').disabled=true;$('go-home-room').disabled=active===home;
}
function renderPortalTarget(o){
 const el=$('portal-target');el.replaceChildren();let n=document.createElement('option');n.value='';n.textContent=tr('Выбери комнату','Choose a room');el.append(n);
 for(const id of allRoomIds().filter(id=>id!==active)){n=document.createElement('option');n.value=id;n.textContent=roomTitle(id);el.append(n);}
 if(o?.target&&o.target!==active&&roomExists(o.target))el.value=o.target;else el.value='';
}
function refreshVideo(o){
 const rev=++videoRevision,room=active;$('video-remove').disabled=true;$('video-choose').disabled=videoBusy;setText('video-status','');
 if(!o||o.type!=='screen')return;
 if(!videoApi()){setText('video-status',tr('Локальные видео недоступны.','Local videos unavailable.'));$('video-choose').disabled=true;return;}
 const key=videoKey(room,o.id);videoApi().get(key).then(record=>{if(rev!==videoRevision||active!==room||selected!==o.id)return;setText('video-status',record?record.name:tr('Видео ещё не выбрано.','No video attached yet.'));$('video-remove').disabled=!record||videoBusy;}).catch(()=>{if(rev===videoRevision)setText('video-status',tr('Не удалось открыть хранилище видео.','Could not open video storage.'));});
}
let lastObjectTransfer='';
function renderUI(fields=true){
 const s=current(),o=selectedObject();document.body.dataset.worldRoom=active;document.body.dataset.worldSize=previewSize||'small';$('personal-quota').textContent=personalCount(s)+' / 3';$('room-size-status').textContent=previewSize?tr('Предпросмотр · не сохраняется','Preview · not saved'):tr('Маленькая · твой тариф','Small · your allowance');setText('scene-title',s.title||tr('Без названия','Untitled'));setText('room-heading',s.title||tr('Моя комната','My room'));$('world-title').value=s.title;interiors.sync(s);$('theme').value=s.theme;$('lighting').value=s.lighting;$('room-weather').value=s.weather;renderRoomList();
 document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.template===s.template)));
 setText('count',s.objects.length+'/'+maxItems);$('add-object').disabled=s.objects.length>=maxItems||!canPersonal(s,null);$('quick-object-add').disabled=s.objects.length>=maxItems||personalTypes.has($('quick-object-type').value)&&!canPersonal(s,null);
 const list=$('object-list');list.replaceChildren();const plan=$('plan-items');plan.replaceChildren();
 const planColors={ember:'#383b3c',sand:'#af8468',sea:'#234651'};interiors.applyPlan(plan,s,activeSchedule()?window.GinToksBoardDesign.palette(effectiveBoard().design).bg:planColors[s.theme]);
 for(let i=0;i<s.objects.length;i++){const item=s.objects[i],b=document.createElement('button');b.type='button';b.className='object-row';b.dataset.objectId=item.id;b.dataset.objectType=item.type;b.setAttribute('aria-pressed',String(item.id===selected));const sw=document.createElement('span');sw.className='swatch';sw.style.backgroundColor=item.color;const label=document.createElement('span');label.className='obj-name';label.textContent=item.label||typeLabels[item.type];const n=document.createElement('span');n.className='num';n.textContent=String(i+1).padStart(2,'0');if(item.type==='art'){const artFlag=document.createElement('small');artFlag.className='frame-row-tag';artFlag.textContent=item.image?tr('Фото','Photo'):tr('Рамка','Frame');label.append(document.createElement('br'),artFlag);}b.append(sw,label,n);b.addEventListener('click',()=>{assignSelected(item.id);if(mode==='3d'&&!editMode){renderer?.focus(item);updateEmpty();}});list.append(b);
  const marker=document.createElement('button');marker.type='button';marker.className='map-dot';marker.dataset.objectId=item.id;marker.dataset.objectType=item.type;marker.classList.toggle('highlightable',interactiveTypes.has(item.type));marker.textContent=String(i+1).padStart(2,'0');if(item.type==='art'){marker.classList.add('map-art-frame');if(item.image){marker.textContent='';const preview=document.createElement('img');preview.alt='';preview.src=item.image;marker.append(preview);const number=document.createElement('span');number.className='map-frame-number';number.textContent=String(i+1).padStart(2,'0');marker.append(number);}}marker.setAttribute('aria-label',(item.label||typeLabels[item.type])+' · '+typeLabels[item.type]);marker.title=item.label||typeLabels[item.type];marker.style.left=(50+item.x*10/(previewSize==='large'?1.5:previewSize==='medium'?1.25:1))+'%';marker.style.top=(50+item.z*12.5/(previewSize==='large'?1.5:previewSize==='medium'?1.25:1))+'%';marker.style.backgroundColor=item.color;marker.style.color='#111';marker.setAttribute('aria-pressed',String(item.id===selected));marker.addEventListener('click',()=>{assignSelected(item.id);if(!editMode&&item.type==='art'){activateObject(item.id);return;}if(!editMode&&interactiveTypes.has(item.type))activateObject(item.id);else window.dispatchEvent(new CustomEvent('gintoks-drawer-open',{detail:{panel:'room'}}));});plan.append(marker);
 }
 frames.refresh(s,selected);$('frame-open-selected').hidden=!o||o.type!=='art';$('object-fields').hidden=!o;const transferKey=o?o.id+'|'+o.label+'|'+o.type:'';if(transferKey!==lastObjectTransfer){lastObjectTransfer=transferKey;const transfer=$('object-transfer');transfer.replaceChildren();if(o)rich.handoff(transfer,{id:o.id,label:o.label||typeLabels[o.type]});}$('focus-object').disabled=!o||mode!=='3d';$('selection-image').hidden=!o;
 setText('selection-title',o?(o.label||typeLabels[o.type]):tr('Добавь первый объект','Add your first object'));setText('selection-note',o?(o.type==='gift'?tr('Нажми на подарок, чтобы открыть послание.','Tap the gift to reveal its message.'):o.note):tr('Выбери «Добавить», чтобы создать новую композицию.','Choose Add to create a new composition.'));
 if(o){$('selection-image').style.backgroundColor=o.color;$('selection-image').style.backgroundImage=o.image?'url("'+o.image+'")':'none';if(fields){$('object-type').value=o.type;$('object-label').value=o.label;$('object-note').value=o.note;$('object-color').value=o.color;$('object-x').value=o.x;$('object-z').value=o.z;$('object-rotation').value=o.rotation;$('object-scale').value=o.scale??1;$('object-enabled').checked=o.enabled!==false;$('gift-code').value=o.giftCode||'';renderPortalTarget(o);}
  setText('x-value',o.x.toFixed(2));setText('z-value',o.z.toFixed(2));setText('rotation-value',o.rotation+'°');setText('scale-value',(o.scale??1).toFixed(1)+'×');$('image-file').disabled=o.type!=='art';$('image-choose').disabled=o.type!=='art';$('image-choose').textContent=o.image?tr('Заменить фото ↗','Replace photo ↗'):tr('Поставить фото в эту рамку ↗','Place photo in this frame ↗');$('remove-image').disabled=!o.image;$('duplicate-object').disabled=s.objects.length>=maxItems||o.personal&&!canPersonal(s,null);$('capsule-date').value=o.openDate||'';
  $('object-visit').disabled=mode!=='3d';$('object-activate').hidden=!interactiveTypes.has(o.type);$('object-power-field').hidden=!['light','screen'].includes(o.type);$('portal-fields').hidden=o.type!=='portal';$('gift-fields').hidden=o.type!=='gift';$('video-fields').hidden=o.type!=='screen';
  if(fields)refreshVideo(o);
 }
 if(!o)refreshVideo(null);
}
function switchRoom(id){
 if(id===active)return true;if(!roomExists(id)||blocked||conflicted||videoBusy)return false;
 if(sceneDirty&&!save(true))return false;
 const previous=active,previousSelected=selected;previewSize=null;$('room-size-preview').value='small';
 if(!boardApi()?.switchRoom(id)){status(tr('Переход отменён: проверь сохранение доски или черновик.','Room change cancelled: check board storage or draft.'));return false;}
 closeAction();photoRevision++;focusSeq++;datePreview=null;datePreviewRoom='';active=id;selected=current().objects[0]?.id||null;
 if(!save(true)){active=previous;selected=previousSelected;boardApi()?.switchRoom(previous);renderUI(true);return false;}
 setEditMode(false);renderUI(true);dateFormReset();refreshDateScene(true);if(mode==='3d'){renderer?.setBoard(effectiveBoard());renderer?.update(effectiveScene(),selected,true);renderer?.home();}else showMode('2d',true);
 updateEmpty();window.dispatchEvent(new Event('gintoks-drawer-close'));return true;
}
document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.template!==active&&roomExists(b.dataset.template)){switchRoom(b.dataset.template);return;}const scene=current();if(scene.template===b.dataset.template)return;scene.template=b.dataset.template;scene.theme=({gallery:'ember',loft:'sand',orbit:'sea'})[scene.template];scene.lighting=scene.template==='orbit'?'night':'day';changed(true,true);}));
$('go-home-room').addEventListener('click',()=>switchRoom(home));
$('room-create').addEventListener('click',()=>{
 const name=$('room-new-name').value.trim().slice(0,60),template=$('room-new-template').value;
 if(!name||!templates.includes(template)){setText('room-create-status',tr('Введи название комнаты.','Enter a room name.'));return;}
 if(allRoomIds().length>=1||blocked||conflicted||videoBusy){setText('room-create-status',tr('Один мир бесплатно; дополнительные миры требуют серверного доступа.','One free world; additional worlds require server access.'));return;}
 if(sceneDirty&&!save(true))return;if(allRoomIds().some(id=>roomTitle(id).trim().toLocaleLowerCase()===name.toLocaleLowerCase())){setText('room-create-status',tr('Комната с таким названием уже есть.','A room with this name already exists.'));return;}
 const id='room-'+uid();scenes[id]=starter(template,id);scenes[id].title=name;
 if(switchRoom(id)){$('room-new-name').value='';$('room-create-box').open=false;setText('room-create-status','');}
 else{delete scenes[id];setText('room-create-status',tr('Комната не сохранена. Проверь место в браузере или черновик.','Room not saved. Check browser storage or the pending draft.'));renderUI(true);}
});
// Wizard stages only a brand-new board and scene. Existing room data is never replaced.
function createMemoryWorld(name,template,style,photos){
 if(!name||name.length>60||!templates.includes(template)||!dateStyles.includes(style)||!Array.isArray(photos)||photos.length!==3||!photos.every(rich.isPhoto))throw Error('schema');
 if(blocked||conflicted||videoBusy||boardApi()?.snapshot()?.pins.length||personalCount(current()))throw Error('limit');
 const before=current(),next={...before,template,title:name,theme:({terminal:'ember',sunset:'sand',archive:'sand',forest:'sand',aurora:'sea',midnight:'sea',ocean:'sea'})[style],lighting:['midnight','aurora','ocean'].includes(style)?'night':style==='sunset'?'warm':'day'};
 const board={title:name,pins:photos.map((media,i)=>({id:uid(),type:'photo',label:tr('Момент ','Moment ')+(i+1),body:'',media})),design:{...window.GinToksBoardDesign.defaults(),preset:style,layout:'gallery'}};
 scenes[active]=next;if(!save(true)){scenes[active]=before;throw Error('storage');}
 if(!boardApi()?.replaceCurrent(board)){scenes[active]=before;save(true);throw Error('board');}
 changed(true,true);focusWholeBoard(true);return active;
}
window.GinToksWorldWizard=Object.freeze({create:createMemoryWorld,capacity:()=>!pinboard.pins.length&&!personalCount(current())?1:0});
interiors.bind({scene:current,board:()=>boardApi()?.snapshot(),effectiveBoard,change:()=>changed(false,true),addFurniture:kind=>{const s=current(),set=interiors.furniture(kind);if(!set.length||s.objects.length+set.length>maxItems){setText('interior-status',tr('Не хватает места для комплекта. Удали лишний предмет или добавь один отдельно.','Not enough object slots for this set. Remove an object or add items individually.'));return false;}for(const x of set){const n=obj(x.type,x.label,'',x.color,x.x,x.z,x.rotation||0);s.objects.push(n);selected=n.id;}changed(true);setText('interior-status',tr('Комплект добавлен.','Furniture added.'));return true;}});
function changed(fields=false,room=false){renderUI(fields);showDateStatus();if(mode==='3d')renderer?.update(effectiveScene(),selected,room);save();}
$('world-title').addEventListener('input',e=>{current().title=e.target.value.slice(0,60);renderUI(false);save();});
$('theme').addEventListener('change',e=>{current().theme=e.target.value;changed(false,true);});
$('lighting').addEventListener('change',e=>{current().lighting=e.target.value;changed(false,true);});
$('room-weather').addEventListener('change',e=>{if(weatherTypes.includes(e.target.value)){current().weather=e.target.value;changed(false,true);}});
for(const [id,k] of [['object-label','label'],['object-note','note'],['object-color','color'],['object-x','x'],['object-z','z'],['object-rotation','rotation'],['object-scale','scale']]){
 $(id).addEventListener('input',e=>{const o=selectedObject();if(!o)return;if(k==='note'&&personalTypes.has(o.type)&&!o.personal){if(!canPersonal(current(),o)){e.target.value=o.note;status(quotaMessage());return;}o.personal=true;}o[k]=['x','z','rotation','scale'].includes(k)?Number(e.target.value):e.target.value;if(snapGrid&&['x','z'].includes(k))o[k]=Math.round(o[k]*2)/2;changed();});
}
async function removeVideoKeys(room,objects){
 const api=videoApi();if(!api)return true;let ok=true;
 for(const o of objects)if(o.type==='screen')try{await api.remove(videoKey(room,o.id));}catch{ok=false;}
 if(!ok)status(tr('Предметы обновлены, но некоторые локальные клипы не удалось удалить. Открой настройки браузера для очистки.','Objects updated, but some local clips could not be removed. Use browser storage settings to clear them.'));
 return ok;
}
async function replaceObjects(next,old,room=active){if(videoBusy)return false;const scene=current();scene.objects=next;if(!save(true)){scene.objects=old;renderUI(true);return false;}
 const keep=new Set(next.filter(o=>o.type==='screen').map(o=>o.id));videoBusy=true;try{await removeVideoKeys(room,old.filter(o=>!keep.has(o.id)));}finally{videoBusy=false;}return true;
}
$('object-type').addEventListener('change',async e=>{const o=selectedObject();if(!o||videoBusy)return;const type=e.target.value;if(!types.includes(type)||type===o.type)return;if(personalTypes.has(type)&&!canPersonal(current(),o)){e.target.value=o.type;status(quotaMessage());return;}const oldType=o.type,old={...o},room=active,scene=current();if(oldType==='screen'&&type!=='screen'&&!confirm(tr('Изменить тип экрана? Прикреплённое видео будет удалено.','Change screen type? Its attached video will be removed.'))){$('object-type').value=oldType;return;}
 o.type=type;o.personal=personalTypes.has(type);if(type!=='art')o.image='';if(type!=='portal')o.target='';if(type!=='gift'){o.giftCode='';o.openDate='';}if(!['screen','light'].includes(type))o.enabled=true;
 if(!save(true)){Object.assign(o,old);renderUI(true);return;}
 if(oldType==='screen'&&type!=='screen'){videoBusy=true;try{await removeVideoKeys(room,[old]);}finally{videoBusy=false;}}
 if(scene===current())changed(true);
});
const addItem=(type,label=null)=>{if(!types.includes(type)||current().objects.length>=maxItems||blocked||conflicted)return;if(personalTypes.has(type)&&!canPersonal(current(),null)){status(quotaMessage());return;}const s=current(),i=s.objects.length,n=obj(type,label||(type==='art'?tr('Новая рамка','New frame'):typeLabels[type]),'','#ff4b24',((i%3)-1)*2,1.5);if(type==='portal')n.target='';n.personal=personalTypes.has(type);s.objects.push(n);selected=n.id;changed(true);return n.id;};
$('add-object').addEventListener('click',()=>addItem('art'));$('quick-object-add').addEventListener('click',()=>addItem($('quick-object-type').value));
$('duplicate-object').addEventListener('click',()=>{const o=selectedObject(),s=current();if(!o||s.objects.length>=maxItems)return;if(o.personal&&!canPersonal(s,null)){status(quotaMessage());return;}const n={...o,id:uid(),label:(o.label+tr(' · копия',' · copy')).slice(0,60),x:Math.min(4,Math.max(-4,o.x+.5)),z:Math.min(3,Math.max(-3,o.z+.5))};s.objects.push(n);selected=n.id;changed(true);if(n.type==='screen')status(tr('Экран скопирован без видео.','Screen duplicated without video.'));});
$('delete-object').addEventListener('click',async()=>{const o=selectedObject(),s=current();if(!o||videoBusy)return;if(o.type==='screen'&&!confirm(tr('Удалить экран и прикреплённое к нему видео?','Delete the screen and its attached video?')))return;const old=s.objects;
 if(!await replaceObjects(old.filter(x=>x.id!==o.id),old))return;selected=s.objects[0]?.id||null;changed(true);});
$('reset-world').addEventListener('click',async()=>{if(videoBusy||blocked||conflicted||!confirm(tr('Заменить текущую комнату исходным шаблоном? Её прикреплённые видео будут удалены; доска и остальные комнаты сохранятся.','Reset this room to its starter layout? Its attached videos will be removed. The board and other rooms remain.')))return;
 const prev=current(),room=active,next=starter(prev.template,room);if(!templates.includes(room))next.title=prev.title;scenes[room]=next;if(!save(true)){scenes[room]=prev;renderUI(true);return;}
 videoBusy=true;try{await removeVideoKeys(room,prev.objects);}finally{videoBusy=false;}selected=next.objects[0]?.id||null;datePreview=null;datePreviewRoom='';changed(true,true);dateFormReset();refreshDateScene(true);});
$('portal-target').addEventListener('change',e=>{const o=selectedObject(),id=e.target.value;if(o?.type==='portal'&&(id===''||id!==active&&roomExists(id))){o.target=id;changed(false);}});
$('gift-code').addEventListener('input',e=>{const o=selectedObject();if(o?.type==='gift'){if(!canPersonal(current(),o)){e.target.value=o.giftCode;status(quotaMessage());return;}o.personal=true;o.giftCode=e.target.value.slice(0,24).replace(/[\u0000-\u001f\u007f]/g,'');save();}});
$('object-enabled').addEventListener('change',()=>{const o=selectedObject();if(o&&['light','screen'].includes(o.type))setPower(o,$('object-enabled').checked);});
$('remove-image').addEventListener('click',()=>{const o=selectedObject();if(o)removeFrameImage(o.id,false);});
$('image-choose').addEventListener('click',()=>$('image-file').click());
$('import-world-choose').addEventListener('click',()=>$('import-world').click());
let photoRevision=0;
function reportFrame(message,fromDialog){setText('image-status',message);if(fromDialog)frames.status(message);}
function commitFrameImage(item,data){const prev=item.image,wasPersonal=item.personal;if(blocked||conflicted||item.type!=='art'||!current().objects.includes(item))return false;if(!canPersonal(current(),item)){status(quotaMessage());return false;}item.personal=true;item.image=data;if(!save(true)){item.image=prev;item.personal=wasPersonal;renderUI(true);return false;}renderUI(true);if(mode==='3d')renderer?.update(effectiveScene(),selected,false);return true;}
async function applyFrameImage(file,id,fromDialog){const item=current().objects.find(o=>o.id===id),scene=current(),revision=++photoRevision;if(!file||!item||item.type!=='art'||blocked||conflicted)return;reportFrame(tr('Обрабатываем фото…','Processing photo…'),fromDialog);if(fromDialog)frames.busy(true);try{const data=file.type==='image/gif'||/\.gif$/i.test(file.name)?await mediaKit.readGif(file):await mediaKit.resizePhoto(file);if(revision!==photoRevision||scene!==current()||!scene.objects.includes(item)||item.type!=='art'||selected!==id||fromDialog&&!frames.isTarget(id)){return;}if(!commitFrameImage(item,data)){reportFrame(tr('Фото не сохранено. Исходная рамка не изменена.','Photo not saved. The original frame is unchanged.'),fromDialog);return;}reportFrame(tr('Фото сохранено именно в этой рамке.','Photo saved in this frame.'),fromDialog);}catch{if(revision===photoRevision)reportFrame(tr('Не удалось обработать фото. Проверь тип, размер и разрешение.','Could not process photo. Check type, size and dimensions.'),fromDialog);}finally{if(fromDialog&&revision===photoRevision)frames.busy(false);}}
function removeFrameImage(id,fromDialog){photoRevision++;if(fromDialog)frames.busy(false);const item=current().objects.find(o=>o.id===id);if(!item||item.type!=='art'||!item.image)return;if(!confirm(tr('Убрать фото только из этой рамки? Сам предмет останется.','Remove the photo only from this frame? The frame stays.')))return;if(commitFrameImage(item,''))reportFrame(tr('Фото убрано. Рамка сохранена.','Photo removed. Frame kept.'),fromDialog);else reportFrame(tr('Не удалось сохранить изменение.','Could not save this change.'),fromDialog);}
$('image-file').addEventListener('change',e=>{const f=e.target.files?.[0],item=selectedObject();e.target.value='';if(f&&item)void applyFrameImage(f,item.id,false);});
function frameFocus(id){const item=current().objects.find(x=>x.type==='art'&&x.id===id);if(!item)return false;assignSelected(id);if(mode==='3d'&&!editMode){renderer?.focus(item);setText('stage-guide',tr('Рамка в фокусе · нажми «Рамки» для фото','Frame in focus · use Frames for its photo'));updateEmpty();}else if(mode==='2d'&&!roomMap)showMode('2d',true);return true;}
function openFrame(id=null){if(!$('pin-popup').hidden)hidePin();closeAction();window.dispatchEvent(new Event('gintoks-drawer-close'));if(id&&!frameFocus(id))id=null;frames.open(current(),id||selected);}
frames.bind({select:id=>{photoRevision++;return frameFocus(id);},upload:(file,id)=>applyFrameImage(file,id,true),remove:id=>removeFrameImage(id,true),add:()=>{photoRevision++;const id=addItem('art',tr('Рамка ','Frame ')+(current().objects.filter(x=>x.type==='art').length+1));if(!id)return null;if(!save(true)){const s=current();s.objects=s.objects.filter(x=>x.id!==id);selected=s.objects[0]?.id||null;renderUI(true);if(mode==='3d')renderer?.update(effectiveScene(),selected,false);return null;}frameFocus(id);return id;},position:id=>{if(!frameFocus(id))return;frames.close();window.dispatchEvent(new CustomEvent('gintoks-drawer-open',{detail:{panel:'room'}}));requestAnimationFrame(()=>$('object-fields').scrollIntoView({block:'start'}));},look:id=>{frames.close();frameFocus(id);},cancel:()=>{photoRevision++;},scene:current,maxItems});
$('frames-open').addEventListener('click',()=>openFrame());$('frame-open-selected').addEventListener('click',()=>{const o=selectedObject();if(o?.type==='art')openFrame(o.id);});

function downloadRoom(data,name){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
$('world-share-export-room')?.addEventListener('click',()=>$('export-world').click());
$('export-world').addEventListener('click',()=>{const s=current();downloadRoom({format:'gintoks-world',version:2,world:s,board:boardApi()?.snapshot()},'gintoks-world-'+active+'.json');status(tr('Комната и доска экспортированы. Видео не входят в JSON; файл может содержать личные фото.','Room and board exported. Videos are not in the JSON; the file may contain private photos.'));});
$('import-world').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f||videoBusy)return;if(f.size>maxBytes){status(tr('Файл слишком большой.','File is too large.'));return;}const room=active,expected=baseline,boardBefore=boardApi()?.context();try{
 const p=JSON.parse(await f.text());if(![1,2].includes(p.version)||p.format!=='gintoks-world')throw Error('format');
 const v=validate(p.world);for(const o of v.objects){if(o.image)o.image=o.image.startsWith('data:image/gif;')?await mediaKit.normalizeGifData(o.image):await mediaKit.normalizePhotoData(o.image,140000,1024);}
 let nextBoard=null;if(p.version===2){nextBoard=boardApi()?.validateSnapshot(p.board);if(!nextBoard)throw Error('board');await mediaKit.normalizeBoard(nextBoard);}
 if(conflicted||blocked||active!==room||baseline!==expected||boardApi()?.context().baseline!==boardBefore?.baseline)throw Error('stale');
 const target=p.version===1&&roomExists(v.template)?v.template:room;
 if(!confirm(p.version===2?tr('Импорт заменит текущую комнату и её доску. Видео удаляются только у исчезнувших экранов. Другие комнаты не изменятся. Продолжить?','Import replaces this room and its board. Videos are removed only from screens that disappear. Other rooms stay unchanged. Continue?'):tr('Импорт заменит шаблон «'+v.template+'». Видео удаляются только у исчезнувших экранов. Доска сохранится. Продолжить?','Import replaces the '+v.template+' template. Videos are removed only from screens that disappear. Its board stays unchanged. Continue?')))return;
 if(sceneDirty&&!save(true))throw Error('storage');if(target!==active&&!switchRoom(target))throw Error('switch');
 const before=current();if(personalCount(v)>3){const legacyIds=new Set(before.objects.filter(o=>o.personal).map(o=>o.id));if(v.objects.some(o=>o.personal&&!legacyIds.has(o.id))){status(tr('В копии больше 3 личных объектов. Новые сверх лимита не импортируются; исходный JSON и текущий мир сохранены.','Backup has more than 3 personal objects. New objects above the limit cannot be imported; the source JSON and current world are intact.'));return;}}const oldBoard=boardApi()?.snapshot(),oldBaseline=baseline;v.roomId=target;scenes[target]=v;
 if(!save(true)){scenes[target]=before;throw Error('storage');}
 if(nextBoard&&!boardApi()?.replaceCurrent(nextBoard)){scenes[target]=before;save(true);throw Error('board storage');}
 const retained=new Set(v.objects.filter(o=>o.type==='screen').map(o=>o.id));videoBusy=true;try{await removeVideoKeys(target,before.objects.filter(o=>o.type==='screen'&&!retained.has(o.id)));}finally{videoBusy=false;}
 selected=v.objects[0]?.id||null;datePreview=null;datePreviewRoom='';setEditMode(false);changed(true,true);dateFormReset();refreshDateScene(true);save(true);status(tr('Комната восстановлена. Локальные видео из JSON не импортируются.','Room restored. Local videos are not imported from JSON.'));
 }catch{status(tr('Не удалось импортировать. Проверь формат, свободное место и изменения в другой вкладке.','Import failed. Check file format, available storage, and changes in another tab.'));}});
function updateEmpty(){const isRoom=(mode==='3d'&&!['board','pin'].includes(canvasView()))||roomMap;$('room-heading').hidden=!isRoom;$('board-heading').hidden=isRoom;const empty=!pinboard.pins.length;$('empty-board-3d').hidden=mode!=='3d'||!empty||canvasView()!=='board';$('plan-add').hidden=!empty;}
function publishQuota(){if(blocked||conflicted||sceneDirty)return;try{const worldsUsed=allRoomIds().length,boardPinsUsed=pinboard.pins.length,mediaObjectsUsed=personalCount(current());localStorage.setItem('gintoks-worlds-quota-v25',JSON.stringify({version:1,worlds:{used:worldsUsed,limit:1},board:{used:boardPinsUsed,limit:6},objects:{used:mediaObjectsUsed,limit:3},room:{size:'small',allowed:['small']}}));localStorage.setItem('gintoks-worlds-usage-v25',JSON.stringify({version:25,worldsUsed,boardPinsUsed,mediaObjectsUsed,roomSize:'small'}));}catch{}}function updateHud(){publishQuota();setText('board-heading',pinboard.title||tr('Моя доска','My board'));setText('hud-pin-count',pinboard.pins.length+' / 6');updateEmpty();}
function showMode(newMode,objectsMap=false){mode=newMode;roomMap=objectsMap&&newMode==='2d';$('map-room-now').hidden=newMode!=='2d'||roomMap;document.body.dataset.worldMode=mode;document.body.dataset.roomMap=String(roomMap);$('board-plan-view').hidden=newMode!=='2d'||roomMap;$('renderer').hidden=newMode!=='3d';$('floorplan').hidden=!roomMap;$('mode-3d').setAttribute('aria-pressed',String(mode==='3d'));$('mode-2d').setAttribute('aria-pressed',String(mode==='2d'));for(const id of ['zoom-in','zoom-out','home-camera'])$(id).disabled=mode!=='3d';$('focus-object').disabled=mode!=='3d'||!selectedObject();setText('render-status',mode==='3d'?tr('WebGL · 3D','WebGL · 3D'):webglFailed?tr('WebGL недоступен · 2D','WebGL unavailable · 2D'):tr('Доска · 2D','Board · 2D'));setText('stage-guide',mode==='3d'?tr('Перетяни, чтобы осмотреть комнату · «Доска» для приближения','Drag to explore the room · Board to zoom in'):roomMap?tr('Нажми на предмет, чтобы взаимодействовать; «Правка» — редактировать.','Tap an item to interact; Edit switches to editing.'):tr('Нажми на пин для просмотра','Tap a pin to view'));renderer?.setVisible(mode==='3d');renderer?.setEditMode?.(editMode);for(const id of ['walk-left','walk-right','walk-center','start-direct-edit','object-visit'])$(id).disabled=mode!=='3d';if(editMode)setGuide();
 if(mode==='3d'){renderer?.resize();if(boardFocusPending&&renderer){boardFocusPending=false;renderer.focusBoard(true);setText('stage-guide',tr('Доска в фокусе · «Комната» покажет весь мир','Board in focus · Room shows the full world'));}}
 updateEmpty();
}
function canvasView(){return $('renderer').querySelector('canvas')?.dataset.cameraView||'room';}
function focusWholeBoard(instant=false){focusSeq++;setEditMode(false);closeAction();if(!$('pin-popup').hidden)hidePin();if(mode==='3d'&&renderer){renderer.focusBoard(instant);setText('stage-guide',tr('Доска в фокусе · «Комната» покажет весь мир','Board in focus · Room shows the full world'));}else showMode('2d');updateEmpty();}
async function enter3D(){want3d=true;if(webglFailed||requesting)return;if(renderer){renderer.setBoard(effectiveBoard());renderer.update(effectiveScene(),selected,true);showMode('3d');renderer.home(true);updateEmpty();return;}requesting=true;setText('render-status',tr('Загрузка 3D…','Loading 3D…'));$('mode-3d').disabled=true;try{
 // Avoid downloading the 3D engine on browsers which cannot create WebGL2 at all.
 const probe=document.createElement('canvas');probe.width=probe.height=1;const gl=probe.getContext('webgl2',{powerPreference:'low-power',antialias:false});if(!gl)throw Error('WebGL2 unavailable');gl.getExtension('WEBGL_lose_context')?.loseContext();
 const mod=await import('/worlds/assets/worlds-engine-v25-a5bdbe129e7d.js');renderer=mod.createRenderer($('renderer'),{initialQuality:effectiveQuality(),onPin:presentPin,onSelect:id=>{assignSelected(id);const o=selectedObject();if(o&&!editMode){if(o.type==='art'){activateObject(o.id);return;}renderer?.focus(o);setText('stage-guide',tr('Объект в фокусе','Object in focus'));updateEmpty();}},onActivate:id=>activateObject(id),onTransform:(id,patch,commit)=>transformObject(id,patch,commit),onBoard:()=>focusWholeBoard(),onLost:()=>{focusSeq++;webglFailed=true;renderer=null;$('mode-3d').disabled=true;setEditMode(false);showMode('2d');}});renderer.setBoard(effectiveBoard());renderer.update(effectiveScene(),selected,true);renderer.setHighlight?.(highlight);$('mode-3d').disabled=false;if(want3d){showMode('3d');renderer.home(true);updateEmpty();}}catch(error){webglFailed=true;$('mode-3d').disabled=true;showMode('2d');}finally{requesting=false;}}
$('board-focus-now').addEventListener('click',()=>focusWholeBoard());document.querySelector('.pin-link')?.addEventListener('click',e=>{e.preventDefault();window.dispatchEvent(new Event('gintoks-drawer-close'));focusWholeBoard();});
$('mode-3d').addEventListener('click',()=>{rememberView('3d');boardFocusPending=false;enter3D();});$('mode-2d').addEventListener('click',()=>{focusSeq++;setEditMode(false);closeAction();want3d=false;rememberView('2d');showMode('2d');});
$('show-room-map').addEventListener('click',()=>{focusSeq++;setEditMode(false);closeAction();want3d=false;showMode('2d',true);window.dispatchEvent(new Event('gintoks-drawer-close'));});
$('zoom-in').addEventListener('click',()=>renderer?.zoom(.84));$('zoom-out').addEventListener('click',()=>renderer?.zoom(1.19));$('home-camera').addEventListener('click',()=>{focusSeq++;setEditMode(false);closeAction();renderer?.home();if(mode==='3d')setText('stage-guide',tr('Перетяни, чтобы осмотреть комнату · «Доска» для приближения','Drag to explore the room · Board to zoom in'));updateEmpty();});$('focus-object').addEventListener('click',()=>{focusSeq++;const o=selectedObject();if(o){renderer?.focus(o);updateEmpty();}});
$('stage').addEventListener('keydown',e=>{if(mode!=='3d'||e.target!==$('stage'))return;const delta={ArrowLeft:[-.45,0],ArrowRight:[.45,0],ArrowUp:[0,-.45],ArrowDown:[0,.45],a:[-.45,0],d:[.45,0],w:[0,-.45],s:[0,.45]}[e.key];if(delta){e.preventDefault();renderer?.pan(...delta);}else if(e.key==='+'||e.key==='='){e.preventDefault();renderer?.zoom(.84);}else if(e.key==='-'){e.preventDefault();renderer?.zoom(1.19);}});
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else setText('render-status',tr('Полноэкранный режим недоступен','Fullscreen unavailable'));}catch{setText('render-status',tr('Полноэкранный режим недоступен','Fullscreen unavailable'));}});
document.addEventListener('fullscreenchange',()=>renderer?.resize());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)save(true);});
window.addEventListener('pagehide',()=>{if(saveTimer)save(true);});window.addEventListener('storage',e=>{if(((e.key===key||e.key===null)&&e.newValue!==baseline)||(e.key===legacyKey&&baseline===null&&e.newValue!==legacyBaseline)){conflicted=true;status(tr('Другая вкладка изменила миры. Экспортируй текущий JSON и обнови страницу.','Another tab changed the worlds. Export your current JSON and reload.'));}});
let popupReturn=null,popupId=null;
function stopPinMedia(){for(const a of $('pin-popup-details').querySelectorAll('audio')){a.pause();a.removeAttribute('src');a.load();}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const a of $('pin-popup-details').querySelectorAll('audio'))a.pause();});
function hidePin(){stopPinMedia();const view=$('pin-popup');view.hidden=true;view.querySelector('img').removeAttribute('src');$('pin-popup-details').replaceChildren();popupId=null;if(popupReturn?.isConnected&&!popupReturn.closest('[hidden]')&&popupReturn!==document.body)popupReturn.focus({preventScroll:true});else $('stage').focus({preventScroll:true});popupReturn=null;}
function showPin(id){stopPinMedia();const pin=pinboard.pins.find(x=>x.id===id);if(!pin)return;popupReturn=popupReturn?.isConnected?popupReturn:document.activeElement;popupId=id;const view=$('pin-popup'),img=view.querySelector('img'),index=pinboard.pins.indexOf(pin);$('pin-popup-title').textContent=pin.label||tr('Без заголовка','Untitled');$('pin-popup-body').textContent=['checklist','timeline'].includes(pin.type)?'':pinKit.decode(pin.type,pin.body).text;if(pin.media&&pin.type!=='compare'){img.src=pin.media;img.alt=pin.label||tr('Изображение пина','Pin image');img.hidden=false;}else{img.removeAttribute('src');img.hidden=true;}
 pinKit.detail($('pin-popup-details'),pin,(i,done)=>window.dispatchEvent(new CustomEvent('gintoks-pin-check',{detail:{id,index:i,done}})));rich.handoff($('pin-popup-details'),pin);
 $('pin-popup-prev').disabled=index<=0;$('pin-popup-next').disabled=index>=pinboard.pins.length-1;view.hidden=false;$('pin-popup-close').focus({preventScroll:true});
}
function presentPin(id){setEditMode(false);closeAction();if(!pinboard.pins.some(x=>x.id===id))return;const seq=++focusSeq;window.dispatchEvent(new Event('gintoks-drawer-close'));if(!$('pin-popup').hidden){stopPinMedia();$('pin-popup').hidden=true;$('pin-popup').querySelector('img').removeAttribute('src');$('pin-popup-details').replaceChildren();}
 if(mode==='3d'&&renderer){renderer.setBoard(effectiveBoard());renderer.focusPin(id,()=>{if(seq===focusSeq&&mode==='3d')showPin(id);});updateEmpty();}else showPin(id);
}
$('pin-popup-close').addEventListener('click',()=>{focusSeq++;hidePin();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pin-popup').hidden){focusSeq++;hidePin();}});
$('pin-popup-prev').addEventListener('click',()=>{const i=pinboard.pins.findIndex(p=>p.id===popupId);if(i>0)presentPin(pinboard.pins[i-1].id);});
$('pin-popup-next').addEventListener('click',()=>{const i=pinboard.pins.findIndex(p=>p.id===popupId);if(i>=0&&i<pinboard.pins.length-1)presentPin(pinboard.pins[i+1].id);});
$('pin-popup-edit').addEventListener('click',()=>{const id=popupId;if(!id)return;focusSeq++;hidePin();window.dispatchEvent(new CustomEvent('gintoks-drawer-open',{detail:{panel:'pins'}}));window.dispatchEvent(new CustomEvent('gintoks-pin-edit',{detail:{id}}));});
window.addEventListener('gintoks-pin-view',e=>presentPin(e.detail.id));
let mapPins=[],mapDesign=null;
function renderPinMap(){
 const grid=$('board-plan-grid'),plan=$('board-plan-view'),kit=window.GinToksBoardDesign,design=effectiveBoard().design||kit.defaults(),designFields=['preset','accent','layout','card','glow','wallpaper','shade'];
 if(!mapDesign||designFields.some(k=>mapDesign[k]!==design[k])){const d=kit.validate(design),vars=kit.vars(d);document.body.dataset.worldStyle=d.preset;document.body.style.setProperty('--world-accent',kit.palette(d).accent);for(const [k,v] of Object.entries(vars)){grid.style.setProperty(k,v);plan.style.setProperty(k,v);$('floorplan').style.setProperty(k,v);}grid.dataset.layout=d.layout;grid.dataset.card=d.card;plan.dataset.hasWallpaper=String(!!d.wallpaper);const wallpaper=$('plan-wallpaper');if(d.wallpaper){if(wallpaper.getAttribute('src')!==d.wallpaper)wallpaper.src=d.wallpaper;wallpaper.hidden=false;}else{wallpaper.hidden=true;wallpaper.removeAttribute('src');}mapDesign=d;}
 const pins=pinboard.pins;
 // Preserve existing native IMG nodes during title and style changes.
 if(grid.children.length===6&&mapPins.length===pins.length&&!pins.some((pin,i)=>{const a=mapPins[i];return !a||['id','type','media'].some(k=>a[k]!==pin[k]);})){
  // Metadata edits and checklist ticks do not recreate unrelated GIF image elements.
  pins.forEach((pin,i)=>{const old=mapPins[i],button=grid.children[i];if(!button)return;if(pin.label!==old.label){button.querySelector('strong').textContent=pin.label||tr('Без заголовка','Untitled');button.setAttribute('aria-label',(pin.label||tr('Без заголовка','Untitled'))+' · '+pinKit.name(pin.type));}if(pin.body!==old.body)button.querySelector('small').textContent=pinKit.preview(pin.type,pin.body).slice(0,100);});
  mapPins=pins.map(({id,type,label,media,body})=>({id,type,label,media,body}));$('board-plan-empty').hidden=!!pins.length;updateHud();return;
 }
 grid.replaceChildren();
 for(const pin of pins){const button=document.createElement('button');button.type='button';button.className='plan-pin';button.dataset.pinId=pin.id;button.setAttribute('aria-label',(pin.label||tr('Без заголовка','Untitled'))+' · '+pinKit.name(pin.type));if(pin.media){const im=document.createElement('img');im.src=pin.media;im.alt='';button.append(im);}else{const icon=document.createElement('span');icon.textContent=pinKit.icon(pin.type);button.append(icon);}const label=document.createElement('strong');label.textContent=pin.label||tr('Без заголовка','Untitled');button.append(label);const small=document.createElement('small');small.textContent=pinKit.preview(pin.type,pin.body).slice(0,100);button.append(small);button.addEventListener('click',()=>showPin(pin.id));grid.append(button);}
 for(let i=pins.length;i<6;i++){const slot=document.createElement('span');slot.className='board-slot-empty';slot.setAttribute('aria-hidden','true');slot.textContent=String(i+1).padStart(2,'0');grid.append(slot);}mapPins=pins.map(({id,type,label,media,body})=>({id,type,label,media,body}));$('board-plan-empty').hidden=!!pins.length;if(popupId&&!pins.some(p=>p.id===popupId))hidePin();updateHud();
}

window.addEventListener('gintoks-board-changed',e=>{const styleChanged=pinboard.design&&pinboard.design.preset!==e.detail.design?.preset;pinboard=e.detail;renderPinMap();clearTimeout(boardPaintTimer);if(mode==='3d')boardPaintTimer=setTimeout(()=>{if(mode==='3d'){renderer?.setBoard(effectiveBoard());if(styleChanged){focusSeq++;renderer?.home();updateEmpty();}}},120);});
$('world-quality').addEventListener('change',e=>{qualityPreference=e.target.value;try{localStorage.setItem(QUALITY_KEY,qualityPreference)}catch{}renderer?.setQuality(effectiveQuality());});
/* Living objects are local-only; all user strings are inserted as text. */
const actionDialog=$('world-action-dialog'),actionContent=$('world-action-content');
let actionSeq=0,actionReturn=null,actionObject=null,actionBlobURL=null,portalTimer=0;
function textNode(tag,text,cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
function actionButton(label,fn,cls='small'){const b=textNode('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;}
function cleanupAction(){
 actionSeq++;const player=actionContent.querySelector('video');if(player){player.pause();player.removeAttribute('src');player.load();}
 if(actionBlobURL){URL.revokeObjectURL(actionBlobURL);actionBlobURL=null;}
 if(actionObject?.room===active&&actionObject?.type==='gift')renderer?.setObjectState?.(actionObject.id,{opened:false});
 actionObject=null;actionContent.replaceChildren();
}
function closeAction(){if(!actionDialog.open&&!actionDialog.hasAttribute('open'))return;
 // Cleanup synchronously: native close event is queued and another action may open first.
 cleanupAction();if(typeof actionDialog.close==='function')actionDialog.close();else actionDialog.removeAttribute('open');
}
actionDialog.addEventListener('close',()=>{if(actionDialog.open)return;cleanupAction();if(actionReturn?.isConnected&&!actionReturn.closest('[hidden]'))actionReturn.focus({preventScroll:true});actionReturn=null;});
$('world-action-close').addEventListener('click',closeAction);
actionDialog.addEventListener('click',e=>{if(e.target===actionDialog){const r=actionDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeAction();}});
function openAction(o){
 if(actionDialog.open)closeAction();cleanupAction();if(!$('pin-popup').hidden)hidePin();window.dispatchEvent(new Event('gintoks-drawer-close'));
 actionObject={room:active,id:o.id,type:o.type};actionReturn=document.activeElement;
 setText('world-action-title',o.label||typeLabels[o.type]);
 if(typeof actionDialog.showModal==='function')actionDialog.showModal();else actionDialog.setAttribute('open','');
 $('world-action-close').focus({preventScroll:true});return ++actionSeq;
}
function setPower(o,enabled){
 if(!o||!current().objects.includes(o)||!['light','screen'].includes(o.type))return;
 o.enabled=!!enabled;renderer?.setObjectState?.(o.id,{enabled:o.enabled});if(!renderer?.setObjectState&&mode==='3d')renderer?.update(effectiveScene(),selected,false);
 if(selected===o.id)$('object-enabled').checked=o.enabled;save();
 setText('stage-guide',o.type==='light'?(o.enabled?tr('Свет включён','Light on'):tr('Свет выключен','Light off')):(o.enabled?tr('Экран включён','Screen on'):tr('Экран выключен','Screen off')));
}
function setGuide(){setText('stage-guide',editMode?tr('Правка: перетащи предмет по полу. Для размера и поворота — «Мир».','Edit: drag an item across the floor. Use World for size and rotation.'):mode==='3d'?tr('Перетяни, чтобы осмотреть комнату · нажми на живой предмет','Drag to explore · tap an interactive item'):roomMap?tr('Нажми на предмет, чтобы взаимодействовать','Tap an item to interact'):tr('Нажми на пин для просмотра','Tap a pin to view'));}
function setEditMode(value){
 value=!!value;editMode=value;document.body.dataset.worldEdit=String(value);$('world-edit-mode').setAttribute('aria-pressed',String(value));$('world-edit-mode').querySelector('.edit-mode-label').textContent=value?tr('Готово','Done'):tr('Правка','Edit');renderer?.setEditMode?.(value);
 if(value){closeAction();if(mode==='2d'&&!roomMap)showMode('2d',true);else if(mode==='3d'&&['board','pin'].includes(canvasView()))renderer?.home();if(!$('pin-popup').hidden)hidePin();}
 setGuide();
}
$('world-edit-mode').addEventListener('click',()=>setEditMode(!editMode));
$('start-direct-edit').addEventListener('click',()=>{setEditMode(true);window.dispatchEvent(new Event('gintoks-drawer-close'));});
$('map-back-board').addEventListener('click',()=>focusWholeBoard(true));$('map-room-now').addEventListener('click',()=>{focusSeq++;setEditMode(false);showMode('2d',true);});
function transformObject(id,patch,commit){
 const o=current().objects.find(x=>x.id===id);if(!editMode||!o||!Number.isFinite(patch?.x)||!Number.isFinite(patch?.z))return;
 const x=Math.round(Math.max(-4,Math.min(4,patch.x))*2)/2,z=Math.round(Math.max(-3,Math.min(3,patch.z))*2)/2;if(selected===id){$('object-x').value=x;$('object-z').value=z;setText('x-value',x.toFixed(2));setText('z-value',z.toFixed(2));}
 if(commit){o.x=x;o.z=z;renderUI(true);save();}
}
function visitObject(o,done){if(!o||mode!=='3d'){done?.();return;}if(renderer?.visit)renderer.visit(o.id,done);else{renderer?.focus(o);done?.();}updateEmpty();}
for(const [id,x,z] of [['walk-left',-3.1,-1.7],['walk-right',3.1,-1.7],['walk-center',0,1.3]])$(id).addEventListener('click',()=>{if(mode!=='3d')return;setEditMode(false);closeAction();window.dispatchEvent(new Event('gintoks-drawer-close'));if(renderer?.walkTo)renderer.walkTo(x,z);else renderer?.home();setText('stage-guide',tr('Прогулка по комнате','Walking through the room'));});
$('object-visit').addEventListener('click',()=>{const o=selectedObject();if(!o)return;setEditMode(false);window.dispatchEvent(new Event('gintoks-drawer-close'));visitObject(o);});
$('object-activate').addEventListener('click',()=>{const o=selectedObject();if(!o)return;setEditMode(false);activateObject(o.id);});
function showAlbum(o){
 openAction(o);actionContent.append(textNode('p',tr('Фотографии и GIF из этой комнаты.','Photos and GIFs from this room.')));
 const cards=[...pinboard.pins.filter(p=>p.media).map(p=>({id:p.id,src:p.media,label:p.label||tr('Пин','Pin'),pin:true})),...current().objects.filter(x=>x.type==='art'&&x.image).map(x=>({id:x.id,src:x.image,label:x.label||tr('Фото','Photo'),pin:false}))];
 if(!cards.length){actionContent.append(textNode('p',tr('Альбом пока пуст. Добавь фото на доску или картину.','The album is empty. Add a photo pin or artwork.')));return;}
 const grid=document.createElement('div');grid.className='world-album';
 for(const item of cards){const b=document.createElement('button');b.type='button';const im=document.createElement('img');im.alt='';im.src=item.src;const title=textNode('strong',item.label);b.append(im,title);b.addEventListener('click',()=>{if(item.pin){closeAction();presentPin(item.id);}else{actionContent.replaceChildren();const large=document.createElement('img');large.src=item.src;large.alt=item.label;large.className='world-action-video';actionContent.append(large,textNode('p',item.label),actionButton(tr('Назад к альбому','Back to album'),()=>showAlbum(o)));}});grid.append(b);}
 actionContent.append(grid);
}
function showGift(o){
 openAction(o);if(o.openDate&&localCalendarDate()<o.openDate){actionContent.append(textNode('h3',tr('Капсула времени','Time capsule')),textNode('p',tr('Откроется ','Opens ')+o.openDate),textNode('p',tr('Дата берётся с этого устройства, это игровой эффект, не шифрование.','Uses this device date; a playful effect, not encryption.')));return;}const reveal=()=>{
 const icon=textNode('div','✦','world-gift-icon'),body=textNode('div','','world-gift-reveal');body.append(icon,textNode('h3',tr('Сюрприз открыт!','Surprise revealed!')),textNode('p',o.note||tr('Подарок открыт. Автор может добавить послание в редакторе.','Gift opened. Its author can add a message in the editor.')));actionContent.replaceChildren(body);renderer?.setObjectState?.(o.id,{opened:true});
 };
 if(!o.giftCode){reveal();return;}
 const label=textNode('label',tr('Введите код сюрприза','Enter the surprise code')),input=document.createElement('input');input.type='text';input.autocomplete='off';input.maxLength=24;input.id='gift-guess';label.htmlFor=input.id;const msg=textNode('p',tr('Код — игровая загадка, не защита данных.','The code is a playful puzzle, not data protection.'),'tiny');msg.setAttribute('role','status');
 const check=()=>{const normalize=v=>v.normalize('NFKC').trim().toLocaleLowerCase();if(normalize(input.value)===normalize(o.giftCode))reveal();else{msg.textContent=tr('Не тот код. Попробуй ещё раз.','Not the right code. Try again.');input.focus();}};
 const submit=actionButton(tr('Открыть подарок','Open gift'),check,'primary');submit.id='gift-unlock';input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});actionContent.append(label,input,submit,msg);input.focus();
}
async function showScreen(o){
 const seq=openAction(o);
 const hint=textNode('p',tr('Видео хранится только на этом устройстве.','Video stays on this device.'));actionContent.append(hint);
 if(o.enabled===false){actionContent.append(textNode('p',tr('Экран выключен.','Screen is off.')),actionButton(tr('Включить экран','Power on'),()=>{setPower(o,true);showScreen(o);},'primary'));return;}
 const api=videoApi();if(!api){actionContent.append(textNode('p',tr('Хранилище видео недоступно.','Video storage unavailable.')));return;}
 const msg=textNode('p',tr('Ищем локальное видео…','Finding local video…'));actionContent.append(msg);
 try{const file=await api.get(videoKey(active,o.id));if(seq!==actionSeq||!actionDialog.open)return;msg.remove();if(!file){actionContent.append(textNode('p',tr('Добавь короткий MP4 или WebM в редакторе объекта.','Attach a short MP4 or WebM in the object editor.')),actionButton(tr('Редактировать экран','Edit screen'),()=>{closeAction();window.dispatchEvent(new CustomEvent('gintoks-drawer-open',{detail:{panel:'room'}}));}));return;}
  actionBlobURL=URL.createObjectURL(file.blob);const player=document.createElement('video');player.className='world-action-video';player.src=actionBlobURL;player.controls=true;player.playsInline=true;player.preload='metadata';player.setAttribute('aria-label',file.name);actionContent.append(textNode('p',file.name,'tiny'),player);const play=actionButton(tr('Воспроизвести','Play video'),()=>{player.play().catch(()=>{play.textContent=tr('Используй кнопку ▶ на видео','Use the video’s ▶ control');});},'primary');actionContent.append(play);
 }catch{if(seq===actionSeq)msg.textContent=tr('Не удалось открыть локальное видео.','Could not open local video.');}
}
function showArtwork(o){openAction(o);if(o.image){const img=document.createElement('img');img.className='world-action-video';img.alt=o.label;img.src=o.image;actionContent.append(img);}actionContent.append(textNode('p',o.note),actionButton(tr('Редактировать рамку','Edit frame'),()=>openFrame(o.id)));}function activateObject(id){
 if(editMode)return;const o=current().objects.find(x=>x.id===id);if(!o)return;assignSelected(id);const seq=++focusSeq;window.dispatchEvent(new Event('gintoks-drawer-close'));
 if(o.type==='portal'){
  closeAction();if(!o.target||o.target===active||!roomExists(o.target)){openAction(o);actionContent.append(textNode('p',tr('Дверь пока декоративная. Дополнительные связанные комнаты потребуют будущего тарифа; попробуй демо из меню «Мир».','This door is decorative for now. Extra linked rooms require future access; try the demo from the World menu.')),actionButton(tr('Настроить портал','Configure portal'),()=>{closeAction();window.dispatchEvent(new CustomEvent('gintoks-drawer-open',{detail:{panel:'room'}}));}));return;}
  renderer?.setObjectState?.(o.id,{opened:true});const target=o.target,prev=active;document.body.classList.add('portal-transition');setTimeout(()=>document.body.classList.remove('portal-transition'),1600);
  const go=()=>{clearTimeout(portalTimer);if(seq!==focusSeq||active!==prev)return;focusSeq++;if(!switchRoom(target)){renderer?.setObjectState?.(o.id,{opened:false});setGuide();}};
  if(mode==='3d'){clearTimeout(portalTimer);portalTimer=setTimeout(go,1400);visitObject(o,go);}else go();return;
 }
 if(o.type==='art'){visitObject(o);showArtwork(o);return;}if(o.type==='light'){closeAction();setPower(o,o.enabled===false);visitObject(o);return;}
 if(o.type==='shelf'){visitObject(o);showAlbum(o);return;}
 if(o.type==='screen'){visitObject(o);void showScreen(o);return;}
 if(o.type==='gift'){visitObject(o);showGift(o);return;}
 visitObject(o);
}
$('video-choose').addEventListener('click',()=>{if(!videoBusy)$('video-file').click();});
$('video-file').addEventListener('change',async e=>{
 const f=e.target.files?.[0],o=selectedObject(),room=active;e.target.value='';if(!f||!o||o.type!=='screen'||videoBusy||!videoApi())return;if(!canPersonal(current(),o)){status(quotaMessage());return;}const wasPersonal=o.personal;o.personal=true;
 // Persist the object before attaching the media so an unsaved/deleted item cannot orphan the clip.
 if(!save(true)){o.personal=wasPersonal;return;}
 videoBusy=true;$('video-choose').disabled=true;$('video-remove').disabled=true;setText('video-status',tr('Проверяем видео…','Validating video…'));
 try{const info=await videoApi().save(videoKey(room,o.id),f);if(active===room&&selected===o.id)setText('video-status',info.name);}catch(error){const limits={size:tr('Видео больше 15 МБ.','Video exceeds 15 MB.'),format:tr('Нужен корректный MP4 или WebM.','A valid MP4 or WebM is required.'),duration:tr('Видео длиннее 60 секунд.','Video exceeds 60 seconds.'),resolution:tr('Видео превышает 1080p.','Video exceeds 1080p.'),quota:tr('Лимит хранения видео исчерпан.','Video storage quota exceeded.'),unsupported:tr('Этот браузер не воспроизводит видео.','This browser cannot play the video.')} ;if(active===room&&selected===o.id)setText('video-status',limits[error.code]||tr('Не удалось сохранить видео.','Could not save video.'));}finally{videoBusy=false;$('video-choose').disabled=false;if(active===room&&selected===o.id){try{$('video-remove').disabled=!await videoApi().has(videoKey(room,o.id));}catch{$('video-remove').disabled=true;}}}
});
$('video-remove').addEventListener('click',async()=>{const o=selectedObject(),room=active;if(!o||o.type!=='screen'||videoBusy||!videoApi()||!confirm(tr('Удалить прикреплённое локальное видео?','Remove the attached local video?')))return;videoBusy=true;try{await videoApi().remove(videoKey(room,o.id));if(active===room&&selected===o.id)setText('video-status',tr('Видео удалено.','Video removed.'));}catch{setText('video-status',tr('Не удалось удалить видео.','Could not remove video.'));}finally{videoBusy=false;refreshVideo(selectedObject());}});


$('date-scene-save').addEventListener('click',()=>{try{const schedule=dateForm();const scene=current(),old=scene.schedule;scene.schedule=schedule;if(!save(true)){if(old)scene.schedule=old;else delete scene.schedule;setText('date-scene-status',tr('Не удалось сохранить дату.','Could not save date.'));return;}datePreview=null;datePreviewRoom='';refreshDateScene(true);dateFormReset();}catch{setText('date-scene-status',tr('Выбери корректную календарную дату.','Choose a valid calendar date.'));}});
$('date-scene-preview').addEventListener('click',()=>{if(datePreviewRoom===active&&datePreview){datePreview=null;datePreviewRoom='';refreshDateScene(true);return;}try{datePreview=dateForm();datePreviewRoom=active;refreshDateScene(true);}catch{setText('date-scene-status',tr('Выбери корректную календарную дату.','Choose a valid calendar date.'));}});
$('date-scene-disable').addEventListener('click',()=>{const scene=current(),old=scene.schedule;if(!old)return;delete scene.schedule;if(!save(true)){scene.schedule=old;setText('date-scene-status',tr('Не удалось отключить дату.','Could not disable date.'));return;}datePreview=null;datePreviewRoom='';refreshDateScene(true);dateFormReset();});
function resumedDateCheck(){if(!document.hidden){refreshDateScene();queueDateCheck();}}
document.addEventListener('visibilitychange',resumedDateCheck);window.addEventListener('focus',resumedDateCheck);window.addEventListener('pageshow',resumedDateCheck);

$('quick-object-type').addEventListener('change',()=>renderUI(false));$('highlight-objects').addEventListener('click',()=>{highlight=!highlight;document.body.dataset.highlight=String(highlight);$('highlight-objects').setAttribute('aria-pressed',String(highlight));renderer?.setHighlight?.(highlight);});
$('room-size-preview').addEventListener('change',e=>{previewSize=['medium','large'].includes(e.target.value)?e.target.value:null;renderUI(true);if(mode==='3d'){renderer?.update(effectiveScene(),selected,true);renderer?.home(true)}});
$('capsule-date').addEventListener('change',e=>{const o=selectedObject();if(!o||o.type!=='gift')return;if(!canPersonal(current(),o)){e.target.value=o.openDate||'';status(quotaMessage());return;}o.personal=true;o.openDate=validISODate(e.target.value)?e.target.value:'';changed(true);});
window.dispatchEvent(new Event('gintoks-board-request'));selected=current().objects[0]?.id||null;renderUI(true);showMode('2d');dateFormReset();refreshDateScene(true);queueDateCheck();if(blocked)status(tr('Хранилище недоступно или повреждено. Экспортируй проект.','Storage is unavailable or damaged. Export your project.'));
if(want3d)enter3D();
})();
