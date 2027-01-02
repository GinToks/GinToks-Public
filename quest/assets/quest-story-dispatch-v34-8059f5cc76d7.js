/* Fictional in-world handoffs. They summarize only a finished case's established follow-up. */
(()=>{'use strict';
const ru=document.documentElement.lang==='ru',L=ru?'ru':'en',t=(r,e)=>ru?r:e, E=(tag,cls='',txt)=>{const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const bridge={
 'city-empty-platform>city-lost-departure':['Вера возвращает тебе папку вокзального дела. Дежурная просит проверить новое обращение пассажирки. Это отдельный случай: начни с нового материала.','Vera returns the station case folder. The attendant asks you to review a new passenger inquiry. It is a separate incident: begin with the new material.'],
 'city-empty-platform>hidden-ward-night-shift':['Из диспетчерской пришло обращение о ночном обходе Кленовой улицы. Отложи прежние выводы: речь о другом событии.','Dispatch has received an inquiry concerning a night patrol on Maple Street. Put the previous findings aside: this is a different event.'],
 'city-lost-departure>city-amber-notice':['Вера встречает тебя у стойки муниципального бюро. На выставочном стенде появилось спорное объявление. Сначала проверь основания сообщения.','Vera meets you at the Municipal Bureau desk. A disputed notice has appeared at the exhibition stand. First verify the grounds for the announcement.'],
 'universe-last-edition>cross-press-imprint':['В редакционном архиве запросили старую гранку C-14. Нужно сверить новый запрос с тем, что уже установлено в прежнем выпуске.','The newsroom archive has requested the old C-14 proof. Compare the new request with what was established in the earlier edition.'],
 'city-empty-platform>cross-third-bell':['Из музея передали отдельный вопрос о выставочном монтаже. Старые городские материалы помогут его проверить, но не заменят новое исследование.','The museum has referred a separate question about an exhibition montage. Earlier city records will help you assess it but cannot replace the new examination.'],
 'cross-third-bell>grand-archive-index':['Архив Бюро принял твои сопоставления и предлагает независимую сверку городского индекса. Не принимай совпадения за единую причину.','The Bureau archive has accepted your comparisons and requests an independent civic index audit. Do not treat similarities as a single cause.']
};
function panel(from,isActive=()=>true){
 const g=window.GTUniverseGate;if(!g?.get(from).completed)return null;
 const ids=(g.nextCases?.(from)||[]).filter(id=>{const x=g.get(id);return !x.locked&&!x.hidden&&!x.completed&&isActive(id)});
 if(!ids.length)return null;
 const section=E('section','q34-dispatch');section.setAttribute('aria-label',t('Новые поручения','New assignments'));
 const top=E('div','q34-dispatch-top');top.append(E('span','q34-dispatch-mark','✉'),E('div','q34-dispatch-heading',t('ВХОДЯЩЕЕ СООБЩЕНИЕ','INCOMING MESSAGE')),E('span','q34-dispatch-count',String(ids.length)));
 section.append(top,E('h2','',t('После расследования','After the investigation')),E('p','q34-dispatch-sub',t('Поступили новые материалы. Выбирай, когда открыть их: это не изменит твоё сохранённое дело.','New materials have arrived. Open them when you are ready: your closed case will remain unchanged.')));
 const list=E('div','q34-dispatch-items');
 for(const [index,id] of ids.entries()){
  const article=E('article','q34-letter');article.dataset.caseId=id;
  const btn=E('button','q34-letter-open',t('Открыть поручение','Open assignment')+' '+String(index+1).padStart(2,'0'));btn.type='button';btn.setAttribute('aria-expanded','false');
  const sheet=E('div','q34-letter-sheet');sheet.hidden=true;sheet.id='q34-letter-'+id;btn.setAttribute('aria-controls',sheet.id);
  const arc=g.arcFor?.(id),sameArc=arc?.cases.includes(from)&&arc.cases.indexOf(id)===arc.cases.indexOf(from)+1;
  const msg=bridge[from+'>'+id]?.[ru?0:1]||(sameArc?g.incoming?.(id):null)||t('В дежурном архиве зарегистрировано новое поручение. В нём понадобятся другие материалы; не переноси выводы автоматически из прошлого дела.','A new assignment has been registered at the duty archive. It requires different materials; do not transfer previous findings automatically.');
  const a=E('a','q34-letter-link',t('Перейти к расследованию ↗','Open investigation ↗'));a.href=g.href(id);
  sheet.append(E('small','q34-letter-source',t('СЛУЖЕБНЫЙ АРХИВ • НОВОЕ ПОРУЧЕНИЕ','DUTY ARCHIVE • NEW ASSIGNMENT')),E('h3','',g.title(id)),E('p','',msg),a);
  if(from==='hidden-ward-threshold'){const m=E('a','q34-letter-map',t('Посмотреть изменившуюся карту','View the changed map'));m.href='/quest/'+L+'/discover/?view=map';sheet.append(m)}
  btn.addEventListener('click',()=>{if(g.get(id).locked||!isActive(id))return;sheet.hidden=!sheet.hidden;btn.setAttribute('aria-expanded',String(!sheet.hidden));btn.textContent=sheet.hidden?t('Открыть поручение','Open assignment')+' '+String(index+1).padStart(2,'0'):t('Свернуть поручение','Fold assignment')});
  article.append(btn,sheet);list.append(article);
 }section.append(list);return section;
}
window.GTStoryDispatch=Object.freeze({panel});
})();
