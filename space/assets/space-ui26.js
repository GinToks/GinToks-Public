(()=>{'use strict';
const ru=document.documentElement.lang==='ru';
const tools=document.querySelector('[data-library-tools],[data-note-controls]');
const scenario=document.querySelector('.s25-search');
const input=tools?.querySelector('input[type="search"]')||scenario?.querySelector('#s25-search');
const count=tools?.querySelector('[data-library-count],[data-note-count]')||scenario?.querySelector('#s25-count');
if(!input||!count)return;
// Clear only the query; keep the chosen category, existing saved state and URL behavior.
if(tools){
 const parent=tools.querySelector('.ct-library-tools-top');
 if(parent?.contains(input)&&parent.contains(count)){
  const clear=document.createElement('button');clear.type='button';clear.className='gt-space-clear';
  clear.textContent=ru?'Очистить':'Clear';clear.setAttribute('aria-label',ru?'Очистить строку поиска':'Clear search query');
  parent.insertBefore(clear,count);
  const refresh=()=>{clear.hidden=!input.value.length};
  clear.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()});
  input.addEventListener('input',refresh);
  tools.addEventListener('click',()=>queueMicrotask(refresh));
  window.addEventListener('popstate',refresh);
  refresh();
 }
}
// A brief confirmation only for changes to the actual count, not decorative card reflows.
// Motion mini uses native WAAPI, with no animation on load or reduced motion.
let last=count.textContent,interaction=0,animation=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mark=()=>{interaction=performance.now()+800};
input.addEventListener('input',mark,{capture:true});
(tools||scenario).addEventListener('click',mark,{capture:true});
new MutationObserver(()=>{
 const next=count.textContent;if(next===last)return;last=next;
 if(reduced.matches||performance.now()>interaction||typeof window.GTMotion?.animate!=='function')return;
 if(animation)animation.stop();
 animation=window.GTMotion.animate(count,{opacity:[.65,1],transform:['translateY(2px)','translateY(0px)']},{duration:.14,ease:[.2,.8,.2,1]});
}).observe(count,{childList:true,characterData:true,subtree:true});
reduced.addEventListener?.('change',()=>{if(reduced.matches&&animation){animation.stop();count.style.removeProperty('opacity');count.style.removeProperty('transform');animation=null}});
})();
