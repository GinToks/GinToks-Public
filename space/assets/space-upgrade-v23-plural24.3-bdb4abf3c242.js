(function(){
'use strict';
/* GINTOKS_RU_PLURALS_V243: integer cardinal agreement; decimals not rewritten. */
function gtPluralRU(n,one,few,many){const x=Math.abs(Number(n));if(!Number.isFinite(x))return many;if(!Number.isInteger(x))return few;const h=x%100,d=x%10;return h>=11&&h<=14?many:d===1?one:d>=2&&d<=4?few:many}

const app=document.querySelector('[data-s23-mode=upgrade]');if(!app)return;
const ru=document.documentElement.lang==='ru',tr=(a,b)=>ru?a:b;
const E=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const status=app.querySelector('[data-upgrade-status]'),results=app.querySelector('[data-results]'),list=app.querySelector('[data-diff-list]'),summary=app.querySelector('[data-summary]'),backup=app.querySelector('[data-backup]'),exp=app.querySelector('[data-export]'),compare=app.querySelector('[data-compare-files]');
const inputs=[...app.querySelectorAll('input[type=file]')],encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
let epoch=0,rows=[],mode={old:null,new:null};
function say(msg,error=false){status.textContent=msg;status.classList.toggle('s23-error',error)}
function discard(){epoch++;rows=[];results.hidden=true;list.replaceChildren();backup.checked=false;exp.disabled=true;compare.disabled=false;}
function fail(a,b){throw Error(tr(a,b))}
const allowed=/\.(md|txt|csv)$/i;
function pathPart(x){return x&&x!=='.'&&x!=='..'&&x.length<=120&&!/[<>:"/\\|?*\x00-\x1f\x7f]/.test(x)&&!/[. ]$/.test(x)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x)}
async function snapshot(input,folder,token){
 const files=Array.from(input.files||[]);
 if(!files.length)fail('Выбери файлы с обеих сторон.','Choose files on both sides.');
 if(files.length>1000)fail('Слишком много объектов. Выбери небольшую папку шаблонов.','Too many entries. Select a smaller template folder.');
 const map=new Map(),seen=new Set();let ignored=0,rootName=null,total=0;
 for(const f of files){
  if(epoch!==token)throw Error('cancelled');
  let parts=folder?String(f.webkitRelativePath||'').split('/'):[f.name];
  if(folder){if(parts.length<2||!pathPart(parts[0])||rootName&&parts[0]!==rootName)fail('Некорректный путь папки.','Invalid folder path.');rootName=parts.shift()}
  // Exclude hidden files / directories and every non-text type, before reading bytes.
  if(parts.some(p=>p.startsWith('.')&&p!=='.'&&p!=='..')||!allowed.test(parts[parts.length-1]||'')){ignored++;continue}
  if(!parts.every(pathPart))fail('Небезопасное имя файла. Измени имя и попробуй снова.','Unsafe filename. Rename it before trying again.');
  const path=parts.join('/').normalize('NFC'),key=path.toLowerCase();
  if(encoder.encode(path).length>1024||seen.has(key))fail('Повторяющийся или слишком длинный путь. Выбери папки, а не файлы с одинаковым именем.','Duplicate or excessively long path. Select folders instead of same-named individual files.');
  seen.add(key);
  if(map.size>=200||f.size>2*1024*1024||total+f.size>16*1024*1024)fail('Превышен лимит текстовых файлов: 200 файлов, 2 МБ на файл, 16 МБ на сторону.','Text-file limit exceeded: 200 files, 2 MB per file, 16 MB per side.');
  total+=f.size;
  const bytes=new Uint8Array(await f.arrayBuffer());
  let text;try{text=decoder.decode(bytes)}catch{fail('Есть файл не в UTF-8. Сохрани его в UTF-8 и повтори.','A file is not valid UTF-8. Save it as UTF-8 and retry.')}
  if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))fail('Найден двоичный или управляющий символ. Такой файл не сравнивается.','Binary or control characters found. Such a file cannot be compared.');
  map.set(key,{path,bytes,text});
 }
 if(!map.size)fail('Нет поддерживаемых текстовых файлов.','No supported text files found.');
 // Prevent a file and directory of the same name within a Windows-compatible extraction.
 for(const k of seen){const parts=k.split('/');for(let i=1;i<parts.length;i++)if(seen.has(parts.slice(0,i).join('/')))fail('Конфликт имён файлов и папок.','File and directory name conflict.')}
 return {map,ignored};
}
function same(a,b){return a.bytes.length===b.bytes.length&&a.bytes.every((v,i)=>v===b.bytes[i])&&a.path===b.path}
function download(name,blob){const url=URL.createObjectURL(blob),a=E('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function preview(r,d){let h=E('h3',d);const p=E('pre',r.text.length>50000?r.text.slice(0,50000)+'\n…':r.text);const div=E('div');div.append(h,E('p',tr(r.bytes.length+' '+gtPluralRU(r.bytes.length,"байт","байта","байт")+' · '+r.path,r.bytes.length+' bytes · '+r.path),'s23-muted'),p);
 if(r.text.length>50000)div.append(E('p',tr('На экране первые 50 000 символов. Скачай отдельную точную копию для полного просмотра.','The first 50,000 characters are shown. Download an exact separate copy for the full text.')));
 const b=E('button',tr('Скачать копию файла','Download file copy'));b.type='button';b.addEventListener('click',()=>download(r.path.split('/').pop(),new Blob([r.bytes],{type:'text/plain;charset=utf-8'})));div.append(b);return div}
const names={same:tr('Без изменений','Identical'),new:tr('Добавлено','New'),changed:tr('Конфликт / изменено','Conflict / changed'),old:tr('Только в текущей папке','Current only')};
function updateExport(){exp.disabled=!backup.checked||!rows.some(r=>r.choice?.checked)}
function render(a,b){
 rows=[];list.replaceChildren();let counts={same:0,new:0,changed:0,old:0};
 for(const k of [...new Set([...a.map.keys(),...b.map.keys()])].sort()){
  const old=a.map.get(k),next=b.map.get(k),kind=old&&next?(same(old,next)?'same':'changed'):old?'old':'new';
  counts[kind]++;rows.push({kind,old,next,path:(next||old).path});
 }
 summary.textContent=tr('Добавлено: '+counts.new+' · Изменено: '+counts.changed+' · Совпадает: '+counts.same+' · Только текущее: '+counts.old+' · Пропущено других типов: '+(a.ignored+b.ignored),'New: '+counts.new+' · Changed: '+counts.changed+' · Identical: '+counts.same+' · Current only: '+counts.old+' · Other skipped types: '+(a.ignored+b.ignored));
 // Order conflicts and additions before unchanged/current-only; keep all paths visible.
 for(const r of rows.sort((a,b)=>['changed','new','old','same'].indexOf(a.kind)-['changed','new','old','same'].indexOf(b.kind)||a.path.localeCompare(b.path))){
  const wrap=E('div',null,'s23-file-row'),body=E('div'),lab=E('strong',r.path),badge=E('div',names[r.kind],'s23-status');wrap.dataset.change=r.kind;body.append(lab,badge);
  if(r.kind==='changed'||r.kind==='new'){
   if(r.kind==='changed'&&r.old.path!==r.next.path)body.append(E('p',tr('Регистр или имя отличается: '+r.old.path,'Path spelling or case differs: '+r.old.path),'s23-muted'));
   const details=E('details');details.append(E('summary',tr('Посмотреть содержимое','Review contents')));
   let built=false;details.addEventListener('toggle',()=>{if(details.open&&!built){built=true;if(r.old)details.append(preview(r.old,tr('Текущий файл','Current file')));details.append(preview(r.next,tr('Новая версия','New version')))}});
   body.append(details);
  }else if(r.kind==='old')body.append(E('p',tr('Оставь без изменений, не удаляется.','Keep unchanged. Never deleted.'),'s23-muted'));
  wrap.append(body);
  if(r.kind==='changed'||r.kind==='new'){
   const label=E('label',null,'s23-check'),cb=E('input');cb.type='checkbox';cb.dataset.stage=r.kind;r.choice=cb;label.append(cb,E('span',tr('В отдельный ZIP','Include in staging ZIP')));cb.addEventListener('change',updateExport);wrap.append(label)
  }
  list.append(wrap)
 }
 results.hidden=false;say(tr('Готово. Исходные файлы не изменены.','Ready. Original files have not been changed.'));updateExport()
}
for(const input of inputs)input.addEventListener('change',()=>{discard();const [side,kind]=input.id.split('-');const other=app.querySelector('#'+side+'-'+(kind==='folder'?'file':'folder'));other.value='';mode[side]=kind;say(tr('Файлы выбраны. Запусти сравнение.','Files selected. Run comparison.'))});
compare.addEventListener('click',async()=>{
 discard();const token=epoch;compare.disabled=true;try{
  if(!mode.old||!mode.new)fail('Выбери обе версии.','Select both versions.');
  if(mode.old!==mode.new)fail('Используй одинаковый способ с обеих сторон: папки или отдельные файлы.','Use the same selection method on both sides: folders or individual files.');
  say(tr('Сравниваем локально…','Comparing locally…'));
  const a=await snapshot(app.querySelector('#old-'+mode.old),mode.old==='folder',token),b=await snapshot(app.querySelector('#new-'+mode.new),mode.new==='folder',token);
  if(epoch===token)render(a,b)
 }catch(err){if(epoch===token)say(err.message,true)}finally{if(epoch===token)compare.disabled=false}
});
app.querySelector('[data-reset-files]').addEventListener('click',()=>{discard();inputs.forEach(i=>i.value='');mode={old:null,new:null};say(tr('Память сравнения очищена.','Comparison memory cleared.'))});backup.addEventListener('change',updateExport);
const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}
function crc(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function header(size){const arr=new Uint8Array(size),v=new DataView(arr.buffer);return [arr,(i,x)=>v.setUint16(i,x,true),(i,x)=>v.setUint32(i,x,true)]}
function zip(entries){const out=[],central=[];let offset=0,zsize=0;for(const [path,data] of entries){
 const filename=encoder.encode(path),checksum=crc(data),[lh,s,w]=header(30);w(0,0x04034b50);s(4,20);s(6,0x0800);s(12,33);w(14,checksum);w(18,data.length);w(22,data.length);s(26,filename.length);out.push(lh,filename,data);
 const [ch,S,W]=header(46);W(0,0x02014b50);S(4,20);S(6,20);S(8,0x0800);S(14,33);W(16,checksum);W(20,data.length);W(24,data.length);S(28,filename.length);W(42,offset);central.push(ch,filename);zsize+=46+filename.length;offset+=30+filename.length+data.length;
 }const [end,s,w]=header(22);w(0,0x06054b50);s(8,entries.length);s(10,entries.length);w(12,zsize);w(16,offset);return new Blob([...out,...central,end],{type:'application/zip'})}
exp.addEventListener('click',()=>{if(!backup.checked)return;const selected=rows.filter(r=>r.choice?.checked);if(!selected.length)return;try{
 // Keep copies in separate namespaces, never silently merge with the existing vault.
 const entries=selected.map(r=>['STAGING/'+r.next.path,r.next.bytes]);
 const instructions=tr('Проверочный архив GinToks\nРаспакуй отдельно. Ничего не удаляется. Изменённые заметки сравни вручную.\n','GinToks review archive\nExtract separately. Nothing is deleted. Manually merge changed notes.\n');
 entries.push(['READ-ME-FIRST.txt',encoder.encode(instructions+selected.map(r=>names[r.kind]+' : '+r.next.path).join('\n'))]);
 download('gintoks-reviewed-staging.zip',zip(entries));say(tr('Отдельный ZIP подготовлен. Распакуй его вне основного Vault.','Separate staging ZIP prepared. Extract it outside your main vault.'));
 }catch(err){say(tr('Не удалось создать ZIP. Исходные файлы не изменены.','Unable to create ZIP. Original files have not changed.'),true)}});
})();
