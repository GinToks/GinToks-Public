(()=>{'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

const ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
const rich=window.GinToksWorldRich;
const types=['text','photo','gif','checklist','link','event','capsule','voice','compare','timeline','challenge'];
const isMedia=type=>type==='photo'||type==='gif'||type==='compare';
const icon=type=>({text:'Aa',photo:'▧',gif:'GIF',checklist:'☑',link:'↗',event:'◷',capsule:'◉',voice:'♫',compare:'↔',timeline:'≋',challenge:'▣'}[type]||'Aa');
const name=type=>({text:tr('Текст','Text'),photo:tr('Фото','Photo'),gif:'GIF',checklist:tr('Чек-лист','Checklist'),link:tr('Ссылка','Link'),event:tr('Событие','Event'),capsule:tr('Капсула времени','Time capsule'),voice:tr('Голосовое послание','Voice message'),compare:tr('До / После','Before / After'),timeline:tr('Лента событий','Timeline'),challenge:tr('Фотозадание','Photo challenge')}[type]||'');
const checkItems=body=>String(body).split(/\r?\n/).filter(s=>s.trim()).map(line=>{
 const x=line.trim(),m=x.match(/^(?:[-*]\s+)?(?:\[([ xX])\]|([☐☑]))\s*(.*)$/);
 return{done:m?m[1]?.toLowerCase()==='x'||m[2]==='☑':false,text:(m?m[3]:x).trim()};
}).filter(r=>r.text);
const encodeChecks=rows=>rows.map(r=>(r.done?'☑ ':'☐ ')+r.text).join('\n');
function url(s){try{if(typeof s!=='string'||s.length>400||!/^https:\/\//i.test(s)||/[\s\x00-\x1f\x7f]/.test(s))return'';const u=new URL(s);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:'';}catch{return'';}}
function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'9999-12-31')return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
function decode(type,body,author=false){if(type==='capsule'){const d=rich.raw(body);return {value:d.value,text:author||rich.unlocked(body)?d.text:''};}if(type==='event'||type==='link'){const [value,...rest]=body.split('\n');return{value,text:rest.join('\n')};}return{value:'',text:body};}
function encode(type,body,value){
 const text=body.trim();
 if(type==='link'){const u=url(value.trim());if(!u)throw Error('link');return [u,text].filter(Boolean).join('\n');}
 if(type==='capsule'){if(!validDate(value)||!text)throw Error('capsule');return value+'\n'+text;}
 if(type==='timeline')return rich.cleanTimeline(text);
 if(type==='challenge'){if(!text||new TextEncoder().encode(text).length>600)throw Error('challenge');return text;}
 if(type==='event'){if(!validDate(value))throw Error('date');return [value,text].filter(Boolean).join('\n');}
 if(type==='checklist'){const items=checkItems(text);if(!items.length||items.length>12||items.some(x=>x.text.length>100))throw Error('checklist');return encodeChecks(items);}
 return text;
}
function validate(type,body){if(typeof body!=='string'||body.length>600)return false;if(type==='capsule')return validDate(rich.raw(body).value)&&!!rich.raw(body).text.trim();if(type==='timeline'){try{return rich.cleanTimeline(body)===body}catch{return false;}}if(type==='voice')return !!body.trim();if(type==='challenge')return !!body.trim()&&new TextEncoder().encode(body).length<=600;if(type==='link')return !!url(decode(type,body).value);if(type==='event')return validDate(decode(type,body).value);if(type==='checklist'){const items=checkItems(body);return items.length>0&&items.length<=12&&items.every(x=>x.text.length<=100)&&encodeChecks(items)===body;}return true;}
function preview(type,body){if(['capsule','voice','compare','timeline','challenge'].includes(type))return rich.preview(type,body);if(type==='checklist'){const rows=checkItems(body);return tr('Выполнено ','Done ')+rows.filter(x=>x.done).length+'/'+rows.length;}if(type==='event')return decode(type,body).value;if(type==='link'){try{return new URL(decode(type,body).value).hostname}catch{return''}}return body;}
function localDays(date){
 const now=new Date(),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()),target=new Date(date+'T00:00:00Z').getTime(),delta=Math.round((target-today)/86400000);
 return delta===0?tr('Сегодня','Today'):delta>0?tr('Через '+delta+' '+gtPluralRU(delta,"день","дня","дней"),delta+' days away'):tr(gtPluralRU((-delta),"Прошёл ","Прошло ","Прошло ")+(-delta)+' '+gtPluralRU((-delta),"день","дня","дней"),(-delta)+' days ago');
}
function detail(el,p,onToggle){
 el.replaceChildren();
 if(['capsule','voice','compare','timeline','challenge'].includes(p.type)){rich.detail(el,p);return;}
 if(p.type==='checklist'){
  const group=document.createElement('div');group.className='pin-checklist';const rows=checkItems(p.body);
  rows.forEach((r,i)=>{const label=document.createElement('label'),check=document.createElement('input'),span=document.createElement('span');check.type='checkbox';check.checked=r.done;check.addEventListener('change',()=>onToggle(i,check.checked));span.textContent=r.text;label.append(check,span);group.append(label);});el.append(group);
 }else if(p.type==='link'){
  const u=url(decode(p.type,p.body).value);if(!u)return;
  const anchor=document.createElement('a');anchor.className='pin-external';anchor.href=u;anchor.target='_blank';anchor.rel='noopener noreferrer';anchor.textContent=tr('Открыть ','Open ')+new URL(u).hostname+' ↗';el.append(anchor);
 }else if(p.type==='event'){
  const date=decode(p.type,p.body).value;if(!validDate(date))return;
  const row=document.createElement('div');row.className='pin-event-date';const time=document.createElement('time');time.dateTime=date;time.textContent=new Intl.DateTimeFormat(ru?'ru':'en',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));const caption=document.createElement('span');caption.textContent=localDays(date);row.append(time,caption);el.append(row);
 }
}
window.GinToksWorldPins=Object.freeze({types,isMedia,name,icon,checkItems,encodeChecks,url,validDate,decode,encode,validate,preview,detail});
})();
