/* Local cabinet membership projection. Never authenticates a real account or grants access. */
(()=>{'use strict';
const app=document.querySelector('[data-cabinet-product]');if(!app)return;
const lang=document.documentElement.lang==='ru'?'ru':'en',ru=lang==='ru',tr=(a,b)=>ru?a:b,product=app.dataset.cabinetProduct,key='gintoks-id-local-v1',products=['flow','space','studio','quest','worlds'],replays=['space','studio','quest','worlds'];
if(!products.includes(product))return;
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const A=(href,txt,cls='cab-btn')=>{let n=E('a',txt,cls);n.href=href;return n};
const stateEl=app.querySelector('[data-state]'),status=app.querySelector('[data-message]'),activation=app.querySelector('[data-activate]'),content=app.querySelector('[data-local]'),deactivate=app.querySelector('[data-deactivate]');
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const dateOK=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='2000-01-01'&&x<='2100-12-31'&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const fresh=()=>({version:2,theme:'system',consent:Object.fromEntries(replays.map(k=>[k,false])),subscriptions:[],memberships:{},dismissed:[],notify:{},cart:[]});
function parse(raw){
 if(raw===null)return fresh();if(typeof raw!=='string'||raw.length>16000)throw Error('ID size');
 const x=JSON.parse(raw);
 if(!object(x)||![1,2].includes(x.version)||!['system','light','dark'].includes(x.theme)||!object(x.consent)||!Array.isArray(x.subscriptions)||x.subscriptions.length>5)throw Error('ID shape');
 const seen=new Set();for(const s of x.subscriptions){if(!object(s)||!products.includes(s.product)||seen.has(s.product)||!dateOK(s.date))throw Error('ID subscriptions');seen.add(s.product)}
 if(x.version===1){const next={...x,version:2,memberships:{},dismissed:[],notify:{},cart:[]};return next}
 if(!object(x.memberships)||!object(x.notify)||!Array.isArray(x.dismissed)||!Array.isArray(x.cart))throw Error('ID shape');
 for(const k of Object.keys(x.memberships))if(!products.includes(k)||!dateOK(x.memberships[k]))throw Error('ID membership');
 for(const k of Object.keys(x.notify))if(!products.includes(k)||typeof x.notify[k]!=='boolean')throw Error('ID notification');
 for(const list of [x.dismissed,x.cart])if(list.length>5||new Set(list).size!==list.length||list.some(k=>!products.includes(k)))throw Error('ID list');
 return x
}
let current=null,reader=null,initialized=false,busy=false;
function read(){const raw=localStorage.getItem(key);return {raw,s:parse(raw)}}
function applyTheme(s){let legacy=null;try{const keys={flow:'gintoks-flow-appearance-v1',studio:'gintoks-studio-appearance-v1',quest:'gintoks-quest-theme-v1'};legacy=keys[product]?localStorage.getItem(keys[product]):null}catch{}const mode=window.GTEcosystemPrefs?.effective(product,'theme',legacy)??s?.theme??'system';const dark=mode==='dark'||(mode!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light'}
function say(message,error=false){status.textContent=message;status.classList.toggle('cab-error',error)}
function filterRows(){const inp=app.querySelector('[data-search]');if(!inp)return;const q=inp.value.trim().toLocaleLowerCase();for(const n of app.querySelectorAll('[data-cab-row]'))n.hidden=!!q&&!n.dataset.searchText.toLocaleLowerCase().includes(q)}
function show(){
 try{const {s}=read();current=s;applyTheme(s);const active=Object.hasOwn(s.memberships,product);stateEl.dataset.active=String(active);
 stateEl.textContent=active?tr('Активирован локально','Active locally'):tr('Не активирован','Not activated');activation.hidden=active;activation.disabled=busy;deactivate.hidden=!active;deactivate.disabled=busy;content.hidden=!active;
 const date=app.querySelector('[data-date]');date.textContent=active?tr('Отмечен в GinToks ID: ','Marked in GinToks ID: ')+s.memberships[product]:'';
 if(active&&reader){reader({ru,tr,E,A,lang,product,host:app.querySelector('[data-product-data]')});filterRows()}else if(!active)app.querySelector('[data-product-data]').replaceChildren();
 }catch{current=null;stateEl.textContent=tr('Настройки ID недоступны','ID preferences unavailable');stateEl.dataset.active='false';activation.hidden=false;activation.disabled=true;deactivate.hidden=true;content.hidden=true;app.querySelector('[data-product-data]').replaceChildren();say(tr('Настройки ID повреждены или браузер ограничивает сохранение. Мы ничего не перезаписываем. Можно открыть сам сервис.','ID preferences are damaged or browser storage is restricted. Nothing is overwritten. You can still open the product.'),true)}
}
async function mutate(turnOn){
 if(busy)return;busy=true;activation.disabled=true;deactivate.disabled=true;
 try{
  if(!turnOn&&!confirm(tr('Скрыть этот кабинет в локальном ID? Все данные самого сервиса останутся.','Hide this cabinet in local ID? All product data remains.')))return;
  const action=()=>{
   const {raw,s}=read();const active=Object.hasOwn(s.memberships,product);if(active===turnOn)return;
   if(turnOn){const date=new Date().toISOString().slice(0,10);if(!dateOK(date))throw Error('date');s.memberships[product]=date;s.dismissed=s.dismissed.filter(k=>k!==product)}
   else{delete s.memberships[product];delete s.notify[product];if(replays.includes(product))s.consent[product]=false;s.dismissed=[...new Set([...s.dismissed,product])]}
   const next=JSON.stringify(s);if(next.length>16000||localStorage.getItem(key)!==raw)throw Error('changed');
   localStorage.setItem(key,next);if(localStorage.getItem(key)!==next)throw Error('write')
  };
  if(navigator.locks?.request)await navigator.locks.request(key,action);else action();
  say(turnOn?tr('Отмечен только этот сервис. Реальная регистрация, права и покупки не создавались.','Only this service was marked. No real account, access rights or purchases were created.'):tr('Кабинет скрыт в ID. Сохранения приложения не изменены.','Cabinet hidden in ID. Product saves are unchanged.'));
 }catch{say(tr('Не удалось сохранить настройку. Обнови страницу и попробуй снова; сохранения сервиса не затронуты.','Unable to save the preference. Reload and retry; product data is untouched.'),true)}finally{busy=false;show()}
}
activation.addEventListener('click',()=>mutate(true));deactivate.addEventListener('click',()=>mutate(false));
app.querySelector('[data-search]')?.addEventListener('input',filterRows);
app.querySelector('[data-refresh]').addEventListener('click',()=>{show();if(current)say(tr('Локальный кабинет обновлён.','Local cabinet refreshed.'))});
window.GTCabinet=Object.freeze({register(fn){if(initialized||typeof fn!=='function')return;reader=fn;initialized=true;show()}});
window.addEventListener('storage',e=>{if(e.key===null||e.key===key||e.key?.startsWith('gintoks-'))show()});
window.addEventListener('pageshow',show);
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>applyTheme(current));window.addEventListener('gintoks:preferences',()=>applyTheme(current));window.addEventListener('storage',e=>{if(e.key===window.GTEcosystemPrefs?.key||e.key===null)applyTheme(current)});
show();
})();
