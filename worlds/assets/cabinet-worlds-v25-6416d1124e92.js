'use strict';
/* Only loaded inside the Worlds cabinet. No images, notes, audio or pin bodies displayed. */
window.GTCabinet?.register(({tr,E,A,lang,host})=>{host.replaceChildren();
const roomPattern=/^(gallery|loft|orbit|room-[-a-zA-Z0-9]{1,70})$/,templates=['gallery','loft','orbit'],key='gintoks-worlds-v2',legacy='gintoks-worlds-v1',boardKey='gintoks-worlds-board-v1';
function board(id,home){
 try{
  const raw=localStorage.getItem(id===home?boardKey:boardKey+'-room-'+id);if(raw===null)return {state:'none'};
  if(raw.length>2100000)throw Error();const v=JSON.parse(raw);if(!v||v.version!==1||!v.board||typeof v.board.title!=='string'||v.board.title.length>60||!Array.isArray(v.board.pins)||v.board.pins.length>6||v.board.pins.some(p=>!p||typeof p.id!=='string'||p.id.length>80))throw Error();
  return {state:'saved',title:v.board.title,count:v.board.pins.length}
 }catch{return {state:'unavailable'}}
}
try{
 let raw=localStorage.getItem(key),v2=raw!==null;if(raw===null)raw=localStorage.getItem(legacy);
 let home='gallery',rooms=[],active='gallery';
 if(raw!==null){
  if(raw.length>6500000)throw Error('size');const x=JSON.parse(raw);if(!x||x.version!==(v2?2:1)||!x.scenes||typeof x.scenes!=='object'||Array.isArray(x.scenes)||!roomPattern.test(x.active))throw Error('shape');
  home=v2?x.home:x.active;active=x.active;if(!templates.includes(home))throw Error('home');
  const entries=Object.entries(x.scenes);if(entries.length>12)throw Error('rooms');
  for(const [id,r] of entries){if(!roomPattern.test(id)||(!v2&&!templates.includes(id))||!r||typeof r.title!=='string'||r.title.length>60||!templates.includes(r.template)||(v2&&r.roomId!==id))throw Error('room');rooms.push({id,title:r.title,b:board(id,home),saved:true})}
 }
 const homeBoard=board(home,home);if(!rooms.some(r=>r.id===home)&&homeBoard.state!=='none')rooms.push({id:home,title:'',b:homeBoard,saved:false});
 if(!rooms.length){host.append(E('p',tr('Пока нет сохранённых миров или досок на этом устройстве. Открой редактор и создай своё пространство.','No saved worlds or boards on this device yet. Open the editor and create your own space.'),'cab-empty'));return}
 for(const r of rooms){
  const row=E('article',null,'cab-row'),copy=E('div'),title=r.saved?(r.title||tr('Мир без названия','Untitled world')):tr('Доска без сохранённой комнаты','Board without a saved room');
  row.dataset.cabRow='1';row.dataset.searchText=title+' '+(r.b.title||'');
  copy.append(E('h3',title),E('small',(r.id===active?tr('Последний открытый','Last opened')+' · ':'')+(r.saved?tr('Комната сохранена локально','Room saved locally'):tr('Локальный черновик доски','Local board draft'))));
  if(r.b.state==='saved')copy.append(E('p',(r.b.title||tr('Доска без названия','Untitled board'))+' · '+r.b.count+' / 6 '+tr('пинов','pins'),'cab-muted'));
  else copy.append(E('p',r.b.state==='unavailable'?tr('Запись доски не распознана, проверь редактор.','Board record unavailable; check the editor.'):tr('Отдельная доска ещё не сохранена.','No separate board save yet.'),'cab-muted'));
  row.append(copy,A('/worlds/'+lang+'/#cabinet-room='+encodeURIComponent(r.id),tr('Открыть мир / доску','Open world / board'),'cab-btn cab-primary'));host.append(row)
 }
}catch{host.replaceChildren(E('p',tr('Сохранения Worlds не распознаны. Мы не создаём вместо них новые миры и не перезаписываем данные.','Worlds saves could not be recognized. No replacement worlds have been created and no data has been overwritten.'),'cab-empty'))}
});
