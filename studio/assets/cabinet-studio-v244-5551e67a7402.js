'use strict';
/* Only loaded inside the Studio cabinet. Read-only projection of local projects. */
window.GTCabinet?.register(({tr,E,A,lang,host})=>{host.replaceChildren();
const key='gintoks-studio-workbench-v1',idOK=x=>typeof x==='string'&&/^[a-zA-Z0-9-]{8,80}$/.test(x);
try{
 const raw=localStorage.getItem(key);if(raw===null){host.append(E('p',tr('На этом устройстве пока нет сохранённых проектов. Создай проект в Studio.','There are no saved projects on this device yet. Create one in Studio.'),'cab-empty'));return}
 if(raw.length>2500000)throw Error('size');const x=JSON.parse(raw);
 if(!x||typeof x!=='object'||![1,2,3].includes(x.version)||!Array.isArray(x.projects)||x.projects.length>100||!Array.isArray(x.tasks)||x.tasks.length>500)throw Error('shape');
 const ids=new Set(),counts=new Map();
 for(const p of x.projects){
  if(!p||!idOK(p.id)||ids.has(p.id)||typeof p.title!=='string'||!p.title.trim()||p.title.length>110||!['active','paused','done'].includes(p.status))throw Error('project');ids.add(p.id);counts.set(p.id,{total:0,done:0});
 }
 for(const t of x.tasks){if(!t||!idOK(t.id)||!ids.has(t.projectId)||!['planned','doing','review','done'].includes(t.status))throw Error('task');if(t.resolution?.kind==='cancelled')continue;const q=counts.get(t.projectId);q.total++;if(t.status==='done')q.done++}
 if(!x.projects.length){host.append(E('p',tr('Нет сохранённых проектов. Создай первый в редакторе.','No saved projects. Create your first project in the editor.'),'cab-empty'));return}
 const labels={active:tr('В работе','Active'),paused:tr('На паузе','Paused'),done:tr('Завершён','Completed')};
 for(const p of x.projects){let row=E('article',null,'cab-row'),copy=E('div'),count=counts.get(p.id),progress=E('progress',null,'cab-progress');row.dataset.cabRow='1';row.dataset.searchText=p.title+' '+labels[p.status];progress.max=Math.max(1,count.total);progress.value=count.done;progress.setAttribute('aria-label',tr('Прогресс проекта','Project progress'));copy.append(E('h3',p.title),E('small',labels[p.status]+' · '+count.done+' / '+count.total+' '+tr('задач выполнено','tasks complete')),progress);row.append(copy,A('/studio/'+lang+'/#cabinet-project='+encodeURIComponent(p.id),tr('Открыть проект','Open project'),'cab-btn cab-primary'));host.append(row)}
}catch{host.replaceChildren(E('p',tr('Локальные записи не распознаны или недоступны. Мы не меняем их; проверь данные в самой Studio.','Local records were not recognized or are unavailable. They have not been changed; inspect them inside Studio.'),'cab-empty'))}
});
