/* Open an existing saved room/board through Worlds' normal room switch. */
(()=>{'use strict';const ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
function open(){const m=location.hash.match(/^#cabinet-room=(gallery|loft|orbit|room-[-a-zA-Z0-9]{1,70})$/);if(!m)return;
 const id=m[1];history.replaceState(null,'',location.pathname+location.search);
 const say=s=>{const el=document.querySelector('#storage-status');if(el)el.textContent=s};
 try{
 let raw=localStorage.getItem('gintoks-worlds-v2'),v2=raw!==null;if(raw===null)raw=localStorage.getItem('gintoks-worlds-v1');
 let home='gallery',saved=false;
 if(raw!==null){if(raw.length>6500000)throw Error();const v=JSON.parse(raw);if(v?.version!==(v2?2:1)||!v.scenes||typeof v.scenes!=='object')throw Error();home=v2?v.home:v.active;if(!['gallery','loft','orbit'].includes(home))throw Error();saved=Object.hasOwn(v.scenes,id)}
 if(!saved&&id===home){const board=localStorage.getItem('gintoks-worlds-board-v1');if(board&&board.length<=2100000){const v=JSON.parse(board);saved=v?.version===1&&typeof v.board?.title==='string'&&Array.isArray(v.board?.pins)}}
 if(!saved)throw Error();
 const b=[...document.querySelectorAll('[data-room-id],[data-template]')].find(x=>x.dataset.roomId===id||x.dataset.template===id);if(!b)throw Error();b.click();
 }catch{say(tr('Сохранённый мир или доска не найдены. Ничего не создано и не перезаписано.','Saved room or board was not found. Nothing was created or overwritten.'))}}
 document.addEventListener('DOMContentLoaded',open);window.addEventListener('hashchange',open)
})();
