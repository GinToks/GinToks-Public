(()=>{'use strict';
const $=id=>document.getElementById(id),ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
const drawer=$('world-drawer'),scroll=drawer.querySelector('.drawer-scroll'),panels=[...drawer.querySelectorAll('[data-drawer-panel]')],titles={pins:tr('Пины','Pins'),design:tr('Оформление','Appearance'),room:tr('Редактор мира','World editor'),share:tr('Экспорт и доступ','Share & access')};
const triggers=[...document.querySelectorAll('[data-open-drawer]')];let active='',returnFocus=null;
function open(panel,trigger,newPin=false){
 if(!Object.hasOwn(titles,panel))return;
 if(drawer.hidden)returnFocus=trigger||document.activeElement;
 if(!drawer.hidden&&active===panel&&!newPin&&trigger?.closest('#world-toolbar')){returnFocus=trigger;close();return;}
 if(trigger?.closest('#world-toolbar'))returnFocus=trigger;
 const changed=active!==panel||drawer.hidden;
 active=panel;drawer.hidden=false;document.body.dataset.drawerOpen='true';$('drawer-title').textContent=titles[panel];panels.forEach(p=>p.hidden=p.dataset.drawerPanel!==panel);triggers.forEach(t=>{if(t.hasAttribute('aria-expanded'))t.setAttribute('aria-expanded',String(t.dataset.openDrawer===panel));});if(changed)scroll.scrollTop=0;
 if(newPin&&panel==='pins'){
  const b=$('pin-new');if(!b.hidden&&!b.disabled)b.click();else if(!$('pin-compose').hidden&&!$('pin-add').disabled)$('pin-label').focus({preventScroll:true});else $('pin-count').scrollIntoView({block:'nearest'});
 }else if(changed)$('drawer-close').focus({preventScroll:true});
}
function close(restore=true){if(drawer.hidden)return;drawer.hidden=true;document.body.dataset.drawerOpen='false';triggers.forEach(t=>{if(t.hasAttribute('aria-expanded'))t.setAttribute('aria-expanded','false');});if(restore&&returnFocus?.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus({preventScroll:true});else if(restore)$('stage').focus({preventScroll:true});returnFocus=null;active='';}
triggers.forEach(b=>b.addEventListener('click',()=>open(b.dataset.openDrawer,b,b.dataset.newPin==='true')));
$('drawer-close').addEventListener('click',()=>close());
window.addEventListener('gintoks-drawer-close',()=>close(false));
window.addEventListener('gintoks-drawer-open',e=>open(e.detail?.panel));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden&&$('pin-popup').hidden&&!document.querySelector('dialog[open]')){e.preventDefault();close();}});
document.addEventListener('pointerdown',e=>{if(!drawer.hidden&&e.target.closest('#renderer canvas,#board-plan-grid .plan-pin,#floorplan .map-dot'))close(false);});
$('board-focus-now').addEventListener('click',()=>close(false));
function fromHash(){let h=location.hash;if(h==='#pinboard'||h==='#pin-compose'||h==='#pin-grid')open('pins');else if(h==='#board-design')open('design');else if(h==='#editor'||h==='#object-list')open('room');else if(h==='#live-beta-entry')open('share');}
window.addEventListener('hashchange',fromHash);fromHash(); 
})();
