(()=>{'use strict';
/* Trace comparison is a desk tool. It records only the player's local hypotheses
and links already exposed by the map. Times are the player's selections from
revealed source excerpts, not an inferred chronology. No game state is written. */
const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b,lang=ru?'ru':'en',NS='http://www.w3.org/2000/svg';
function E(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function B(txt,fn){let e=E('button','qei-btn',txt);e.type='button';e.addEventListener('click',fn);return e}
function getTimes(frame){
 const out=[],seen=new Set();function add(text,title){if(!text)return;for(const line of text.split(/(?<=[.!?;])\s+|\n+/gu)){for(const hit of line.matchAll(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/gu)){const time=hit[1].padStart(2,'0')+':'+hit[2],id=time+'|'+title+'|'+line;if(seen.has(id))continue;seen.add(id);out.push({time,title,line:line.trim().slice(0,320),minutes:Number(hit[1])*60+Number(hit[2])})}}}
 const src=frame.querySelector('.qe-source-text');add(src?.textContent,t('Открытая карта','Open map'));
 // Other sources are available only in the current, verified, already-opened stage.
 try{
  const game=frame.closest('.q24-game[data-case-id]');if(!game)return out.slice(0,40);
  const c=window.GTCaseData24?.find(x=>x.id===game.dataset.caseId);if(!c)return out.slice(0,40);
  const raw=localStorage.getItem('gintoks-quest-official-v24:'+c.id);if(!raw||raw.length>1000000)return out.slice(0,40);
  const r=window.GTCaseCore24?.validateRun(c,JSON.parse(raw));if(!r||r.phase!=='playing'||r.phase!==game.dataset.phase)return out.slice(0,40);
  const stage=c.stages[r.index];if(!stage||!Array.isArray(r.opened))return out.slice(0,40);
  for(const id of r.opened){const ev=stage.evidence.find(x=>x.id===id);if(!ev)continue;const body=typeof ev.body?.[lang]==='string'?ev.body[lang]:'';const title=typeof ev.title?.[lang]==='string'?ev.title[lang]:t('Открытая улика','Opened clue');add(body,title)}
 }catch{}
 return out.slice(0,40)
}
function setup(host){
 if(host.dataset.q29Overlay)return;const graph=host.querySelector('.qei-graph'),rootSvg=graph?.querySelector('svg'),trace=host.querySelector('.qei-route'),frame=host.closest('.qe-frame');
 if(!graph||!rootSvg||!trace||!frame)return;const pins=[...graph.querySelectorAll('[data-map-node]')];
 if(!pins.length)return;host.dataset.q29Overlay='1';
 const points=new Map();for(const n of pins){let x=n.className.match(/\bqei-c([0-3])\b/),y=n.className.match(/\bqei-r([0-3])\b/);if(x&&y)points.set(n.textContent.trim(),[Number(x[1])*100+50,Number(y[1])*100+50])}
 const state={a:[],b:[]};let layerA=document.createElementNS(NS,'polyline'),layerB=document.createElementNS(NS,'polyline');
 for(const [el,id] of [[layerA,'a'],[layerB,'b']]){el.setAttribute('class','q29-map-overlay q29-route-'+id);el.setAttribute('fill','none');el.setAttribute('aria-hidden','true');rootSvg.append(el)}
 const panel=E('details','q29-compare-map');panel.append(E('summary','',t('Сопоставить два маршрута','Compare two routes')),E('p','q29-map-hint',t('Проложи маршрут штатными точками и сохрани его в A. Очисти текущую линию, проложи другую и сохрани в B. Это две твои версии, не доказанные пути.','Trace a route using the existing points and save it as A. Clear the active trace, trace another route and save it as B. These are your hypotheses, not proven paths.')));
 const controls=E('div','q29-map-controls'),cards=E('div','q29-map-cards'),status=E('p','q29-map-status');status.setAttribute('role','status');
 const info={};function read(){return [...trace.querySelectorAll('li')].map(n=>n.textContent.trim().replace(/^\d+\.\s*/u,'')).filter(n=>points.has(n))}
 function capture(id){const active=read();if(active.length<2){status.textContent=t('Сначала отметь не менее двух связанных точек.','Trace at least two connected points first.');return}state[id]=active;render()}
 for(const id of ['a','b']){
  const name=id.toUpperCase(),save=B(t('Записать в '+name,'Save as '+name),()=>capture(id)),clear=B(t('Сбросить '+name,'Clear '+name),()=>{state[id]=[];render()});
  save.dataset.q29Capture=id;clear.dataset.q29Clear=id;controls.append(save,clear);
  const card=E('section','q29-map-card q29-card-'+id);card.append(E('strong','',t('Версия ','Hypothesis ')+name));const path=E('p','q29-map-path'),duration=E('p','q29-map-duration'),quote=E('p','q29-map-quote'),source=E('div','q29-map-fields');
  const times=getTimes(frame),sel=[];
  if(times.length){for(const [key,label] of [['start',t('Начальная отметка','Start timestamp')],['end',t('Конечная отметка','End timestamp')]]){let w=E('label','',label),s=E('select');s.dataset.q29Time=id+'-'+key;const empty=E('option','',t('Не выбрано','Not selected'));empty.value='';s.append(empty);times.forEach((v,i)=>{const o=E('option','',v.time+' · '+v.title);o.value=String(i);s.append(o)});w.append(s);source.append(w);sel.push(s);s.addEventListener('change',render)}}
  else source.append(E('p','q29-map-hint',t('В уже открытом материале нет точного времени HH:MM.','No exact HH:MM timestamp in the currently opened material.')));
  card.append(path,source,duration,quote);cards.append(card);info[id]={path,duration,quote,times,sel}
 }
 const totals=E('p','q29-map-totals');panel.append(controls,cards,totals,status);host.append(panel);
 function metric(id){const d=info[id];if(!d.sel.length||d.sel.some(s=>s.value===''))return null;const p=d.times[Number(d.sel[0].value)],q=d.times[Number(d.sel[1].value)];if(!p||!q)return null;return {p,q,delta:q.minutes-p.minutes}}
 function render(){
  for(const [k,line] of [['a',layerA],['b',layerB]]){line.setAttribute('points',state[k].map(p=>points.get(p).join(',')).join(' '));const n=state[k].length;info[k].path.textContent=n?state[k].join(' → '):t('Маршрут не записан','Route not saved');const m=metric(k);info[k].duration.textContent=!m?'':m.delta<0?t('Порядок дат или переход через полночь не указан: интервал не вычислен.','Date order or midnight crossing is unknown: interval not calculated.'):t('Между выбранными отметками: ','Between selected timestamps: ')+m.delta+t(' мин.',' min.');info[k].quote.textContent=m?m.p.line+' / '+m.q.line:''}
  const a=state.a,b=state.b,shared=[...new Set(a)].filter(x=>b.includes(x));let details=a.length&&b.length?t('Общие точки: ','Shared points: ')+shared.length+t(' · A: связей ',' · A: links ')+(a.length-1)+t(' · B: связей ',' · B: links ')+(b.length-1):'';let m=metric('a'),n=metric('b');
  if(m&&n&&m.delta>=0&&n.delta>=0)details+=(details?' · ':'')+t('Разница выбранных интервалов: ','Difference between selected intervals: ')+Math.abs(m.delta-n.delta)+t(' мин. Не расчёт скорости движения.',' min. Not an estimate of travel speed.');
  totals.textContent=details;status.textContent=t('Сравнение твоих версий, не проверка ответа.','Comparison of your hypotheses, not an answer check.')
 }
 render();
}
function scan(node){if(node.nodeType!==1)return;if(node.matches('.qei-other-map'))setup(node);node.querySelectorAll('.qei-other-map').forEach(setup);let h=node.closest('.qei-other-map');if(h)setup(h)}
scan(document.body);new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)scan(n)}).observe(document.getElementById('quest-root')||document.body,{childList:true,subtree:true});
})();
