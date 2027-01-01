(()=>{'use strict';
const RU=document.documentElement.lang==='ru',T=(a,b)=>RU?a:b,$=s=>document.querySelector(s),REL='studio22',STATUS='STUDIO_STATUS';
let installPrompt=null,reg=null,checking=false,controlled=!!navigator.serviceWorker?.controller,reloadOffered=false;
const pwa=$('#pwa-status'),help=$('#install-help'),install=$('#install-studio'),reload=$('#pwa-reload'),check=$('#pwa-check'),net=$('#network-status');
const say=s=>{if(pwa)pwa.textContent=s},system=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updateNet(){net.textContent=navigator.onLine?'LOCAL / ONLINE':'OFFLINE';net.classList.toggle('offline',!navigator.onLine)}
function offerReload(){reload.hidden=false;reloadOffered=true;say(T('Новая версия готова. Перезапуск сохранит локальные данные.','New version ready. Reloading preserves local data.'))}
function offerInstall(){install.textContent=system()?T('Studio установлен','Studio installed'):T('Установить Studio','Install Studio');install.disabled=system()}
updateNet();window.addEventListener('online',()=>{updateNet();status()});window.addEventListener('offline',updateNet);offerInstall();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;offerInstall()});
window.addEventListener('appinstalled',()=>{installPrompt=null;offerInstall();help.hidden=true});
install.addEventListener('click',async()=>{if(system())return;if(installPrompt){const p=installPrompt;installPrompt=null;try{await p.prompt();await p.userChoice}catch{}offerInstall();return}help.textContent=T('Открой меню браузера и выбери «Установить приложение» или «На главный экран». На iPhone/iPad: Safari → Поделиться → На экран «Домой».','Open your browser menu and choose Install app or Add to home screen. On iPhone/iPad: Safari → Share → Add to Home Screen.');help.hidden=false});
async function status(){
 const c=navigator.serviceWorker?.controller||reg?.active;if(!c)return;
 try{const response=await new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error('timeout')),2500);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};c.postMessage({type:STATUS},[channel.port2])});
 if(reg?.waiting){offerReload();return}if(reloadOffered)return;
 say(response.ready?T('Офлайн-доступ готов · '+response.assets+' файлов · '+response.release,'Offline ready · '+response.assets+' files · '+response.release):T('Офлайн-доступ пока не готов. Открой Studio онлайн и повтори проверку.','Offline access is not ready yet. Open Studio online and check again.'));
 if(response.release!==REL&&response.ready)offerReload()
 }catch{if(!reloadOffered)say(T('Не удалось подтвердить офлайн-кэш.','Could not verify offline cache.'))}
}
if('serviceWorker' in navigator&&window.isSecureContext){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled)offerReload();controlled=true;status()});
 navigator.serviceWorker.register('/studio/sw.js',{scope:'/studio/',updateViaCache:'none'}).then(r=>{reg=r;if(r.waiting)offerReload();r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offerReload();else if(w.state==='activated')status();else if(w.state==='redundant'&&!reloadOffered)say(T('Обновление не завершилось. Текущая версия остаётся доступной.','Update did not finish. The current version remains available.'))})});navigator.serviceWorker.ready.then(status);status()}).catch(()=>say(T('Офлайн-доступ не удалось подготовить. Studio продолжает работать онлайн.','Could not prepare offline access. Studio still works online.')));
 check.addEventListener('click',async()=>{if(checking)return;checking=true;check.disabled=true;say(T('Проверяем обновления…','Checking for updates…'));try{if(reg)await reg.update();await status()}catch{say(T('Не удалось проверить обновление. Проверь соединение.','Could not check for updates. Check your connection.'))}finally{checking=false;check.disabled=false}});
 reload.addEventListener('click',()=>{if(reg?.waiting){const w=reg.waiting;w.postMessage({type:'STUDIO_ACTIVATE'});navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})}else location.reload()})
}else{say(T('Офлайн-установка недоступна в этом браузере.','Offline installation is unavailable in this browser.'));check.disabled=true}
})();
