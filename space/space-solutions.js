(()=>{'use strict';
const l=document.documentElement.lang==='ru'?'ru':'en',ru=l==='ru',t=(r,e)=>ru?r:e,base='/space/'+l+'/';
const g=document.querySelector('[data-finder]');
if(g){
 const data={
 capture:['daily','Daily Vault Lite',t('Сначала сделай одно место для входящих заметок и не строй сложную базу.','Start with one inbox for notes rather than a complex knowledge system.')],
 action:['action-vault','Action Vault',t('Подход PARA разделяет активные проекты и справочный материал.','PARA separates active projects from reference material.')],
 focus:['focus-blocks','Focus Blocks',t('Фокус-блок связывает конкретный результат с ограниченным временем.','A focus block ties a specific outcome to a limited time window.')],
 ai:['prompt','Prompt Lab',t('Структурированный запрос помогает задать результат, контекст и ограничения.','A structured prompt makes the desired result, context and constraints explicit.')]
 };
 const fallback={
 capture:['products/daily/','Daily Vault Lite'],
 action:['guides/para-basics/',t('Метод PARA','PARA method')],
 focus:['practice/#timer',t('Бесплатный таймер фокуса','Free focus timer')],
 ai:['guides/prompt-structure/',t('Структура запроса к ИИ','AI prompt structure')]
 };
 const goalMini={study:'exam-error-chain',freelance:'client-scope-change',work:'handoff-receipt',content:'content-claim-audit'};
 const names={study:t('Учёба','Study'),freelance:t('Фриланс','Freelance'),work:t('Работа','Work'),content:t('Контент','Content')};
 const $=id=>document.getElementById(id);
 const node=(tag,text,cl)=>{const a=document.createElement(tag);a.textContent=text;if(cl)a.className=cl;return a};
 const anchor=(href,label,cl='sv-link')=>{const a=node('a',label,cl);a.href=href;return a};
 $('sv-find').addEventListener('click',()=>{
  const goal=$('sv-goal').value,pain=$('sv-pain').value,budget=$('sv-budget').value,open=budget==='open',r=$('sv-result'),d=data[pain],f=fallback[pain];
  if(!Object.hasOwn(goalMini,goal)||!d||!f)return;
  r.replaceChildren();
  r.append(node('span',names[goal]+' / '+(open?t('ВАРИАНТ','OPTION'):t('БЕСПЛАТНО','FREE')),'ct-kicker'),node('h2',open?d[1]:f[1]),node('p',d[2]));
  const a=node('div','','sv-actions');
  a.append(anchor(base+(open?'products/'+d[0]+'/':f[0]),open?t('Смотреть продукт','View product'):t('Начать бесплатно','Start free'),'sv-button sv-primary'));
  a.append(anchor(base+'goals/'+goal+'/',t('Маршрут по цели','Goal path')));
  const free=anchor('/downloads/mini/'+l+'/'+goalMini[goal]+'.md',t('Бесплатная заметка ↓','Free note ↓'),'sv-button');free.download='';a.append(free);
  r.append(a);r.hidden=false;r.focus();
 });
}
const platform=document.querySelector('#sv-platform'),groups=[...document.querySelectorAll('[data-setup]')];
if(platform&&groups.length){
 const key='gintoks-space-setup-v14';let state={};
 try{const x=JSON.parse(localStorage.getItem(key)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))state=x}catch{}
 const store=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 const show=()=>{groups.forEach(g=>g.hidden=g.dataset.setup!==platform.value)};
 const refresh=g=>{const boxes=[...g.querySelectorAll('input[type=checkbox]')],count=boxes.filter(b=>b.checked).length;g.querySelector('output').textContent=count+' / '+boxes.length;g.querySelector('progress').value=count;};
 for(const group of groups){
  const n=group.dataset.setup,boxes=[...group.querySelectorAll('input[type=checkbox]')],saved=Array.isArray(state[n])?state[n]:[];
  boxes.forEach((b,i)=>{b.checked=saved.includes(i);b.addEventListener('change',()=>{state[n]=boxes.flatMap((b,i)=>b.checked?[i]:[]);store();refresh(group)})});refresh(group)
 }
 if(groups.some(g=>g.dataset.setup===state.platform))platform.value=state.platform;
 platform.addEventListener('change',()=>{state.platform=platform.value;store();show()});
 document.querySelector('#sv-reset').addEventListener('click',()=>{const group=groups.find(g=>g.dataset.setup===platform.value);if(!group)return;group.querySelectorAll('input[type=checkbox]').forEach(b=>b.checked=false);state[platform.value]=[];store();refresh(group)});
 show();
}
})();
