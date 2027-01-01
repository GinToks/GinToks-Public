(() => {
  'use strict';
  const ru=document.documentElement.lang === 'ru', L=(a,b)=>ru?a:b, by=id=>document.getElementById('ws-'+id);
  const KEY='gintoks-workspace-v1', MAX=100, MAX_BYTES=1000000, encoder=new TextEncoder(), ID=/^[a-zA-Z0-9_-]{1,100}$/;
  const empty=()=>({version:1,entries:[]});
  const say=msg=>{by('feedback').textContent=msg;};
  const text=(x,max)=>typeof x==='string' && x.length<=max;
  function validate(s){
    if(!s || typeof s!=='object' || s.version!==1 || !Array.isArray(s.entries) || s.entries.length>MAX)throw Error('schema');
    const seen=new Set(), entries=[];
    for(const x of s.entries){
      if(!x || typeof x!=='object' || typeof x.id!=='string' || !ID.test(x.id) || seen.has(x.id) || !['note','prompt'].includes(x.kind) || !text(x.title,120) || !x.title.trim() || !text(x.body,16000) || !Array.isArray(x.tags) || x.tags.length>10 || !x.tags.every(t=>text(t,40) && t.trim()) || new Set(x.tags).size!==x.tags.length || typeof x.pinned!=='boolean' || !text(x.created,30) || !text(x.updated,30) || !Number.isFinite(Date.parse(x.created)) || !Number.isFinite(Date.parse(x.updated)))throw Error('entry');
      seen.add(x.id);
      // Explicit allowlist of fields. Imported objects are never used as HTML.
      entries.push({id:x.id,kind:x.kind,title:x.title,body:x.body,tags:[...x.tags],pinned:x.pinned,created:x.created,updated:x.updated});
    }
    const result={version:1,entries};
    if(encoder.encode(JSON.stringify(result)).length>MAX_BYTES)throw Error('size');
    return result;
  }
  let state=empty(), baseline=null, available=true, corrupt=false, active=null, formSnapshot='';
  function readState(){
    try{
      baseline=localStorage.getItem(KEY);
      if(baseline!==null){
        if(encoder.encode(baseline).length>MAX_BYTES)throw Error('size');
        state=validate(JSON.parse(baseline));
      }else state=empty();
      corrupt=false;available=true;
    }catch(error){
      state=empty();corrupt=baseline!==null;
      if(corrupt)say(L('Локальные записи повреждены. Не сохраняй поверх них: восстанови JSON-копию или проверь другой браузер.','Local entries are corrupt. Do not overwrite them: restore a JSON backup or check another browser.'));
      else {available=false;say(L('Локальное хранилище недоступно. Записи пока не сохраняются; можно скачать текст как Markdown.','Local storage is unavailable. Entries cannot be saved; you can download text as Markdown.'));}
    }
  }
  function commit(candidate,replace=false){
    try{
      const normalized=validate(candidate), raw=JSON.stringify(normalized);
      if(!available)throw Error('storage');
      if(corrupt&&!replace){say(L('Сохранение заблокировано: восстанови резервную копию.','Saving is blocked: restore a backup.'));return false;}
      if(localStorage.getItem(KEY)!==baseline){say(L('Данные изменились в другой вкладке. Скачай черновик и обнови страницу перед сохранением.','Data changed in another tab. Download your draft and reload before saving.'));return false;}
      localStorage.setItem(KEY,raw);baseline=raw;state=normalized;corrupt=false;return true;
    }catch(e){say(L('Не удалось сохранить: проверь лимит 100 записей / 1 МБ или доступность хранилища. Предыдущие данные не изменены.','Could not save: check the 100-entry / 1 MB limit or storage access. Previous data remains unchanged.'));return false;}
  }
  function saved(){return state.entries.find(e=>e.id===active);}
  function formValues(){return [by('kind').value,by('title').value,by('tags').value,by('body').value,by('pin').checked];}
  function dirty(){return JSON.stringify(formValues())!==formSnapshot;}
  function allowDiscard(){return !dirty()||window.confirm(L('Есть несохранённые изменения. Продолжить без сохранения?','You have unsaved changes. Continue without saving?'));}
  function tagsFromInput(){
    const t=[...new Set(by('tags').value.split(',').map(s=>s.trim()).filter(Boolean))];
    if(t.length>10||t.some(s=>s.length>40)){say(L('Добавь не более 10 тегов по 40 символов.','Use at most 10 tags of 40 characters each.'));by('tags').focus();return null;}return t;
  }
  function editor(entry,focus=false){
    active=entry?.id||null;
    by('kind').value=entry?.kind||'note';by('title').value=entry?.title||'';by('tags').value=entry?.tags.join(', ')||'';by('body').value=entry?.body||'';by('pin').checked=entry?.pinned||false;
    by('delete').disabled=!entry;by('editor-title').textContent=entry?L('Редактирование','Edit entry'):L('Новая запись','New entry');
    formSnapshot=JSON.stringify(formValues());characters();render();
    if(focus){by('title').focus();by('editor-title').scrollIntoView({block:'nearest'});}
  }
  function characters(){by('chars').textContent=by('body').value.length+' / 16000';}
  function render(){
    const currentTag=by('filter-tag').value;
    by('filter-tag').replaceChildren(new Option(L('Все теги','All tags'),'all'));
    for(const tag of [...new Set(state.entries.flatMap(e=>e.tags))].sort((a,b)=>a.localeCompare(b)))by('filter-tag').append(new Option(tag,'tag:'+tag));
    if([...by('filter-tag').options].some(o=>o.value===currentTag))by('filter-tag').value=currentTag;
    const search=by('search').value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const kind=by('filter-kind').value, tag=by('filter-tag').value, pinned=by('filter-pin').checked;
    const visible=state.entries.filter(e=>{
      const hay=[e.title,e.body,...e.tags].join(' ').toLocaleLowerCase();
      return (kind==='all'||e.kind===kind)&&(tag==='all'||e.tags.includes(tag.slice(4)))&&(!pinned||e.pinned)&&search.every(s=>hay.includes(s));
    }).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||Date.parse(b.updated)-Date.parse(a.updated));
    by('list').replaceChildren();
    by('count').textContent=L('Показано: ','Shown: ')+visible.length+' / '+state.entries.length;
    by('empty').hidden=visible.length!==0;
    by('total').textContent=state.entries.length;by('notes').textContent=state.entries.filter(e=>e.kind==='note').length;by('prompts').textContent=state.entries.filter(e=>e.kind==='prompt').length;by('pinned').textContent=state.entries.filter(e=>e.pinned).length;
    for(const e of visible){
      const li=document.createElement('li');li.dataset.active=String(e.id===active);
      const open=document.createElement('button');open.type='button';open.className='ws-entry-open';open.setAttribute('aria-pressed',String(e.id===active));
      const title=document.createElement('strong');title.textContent=e.title;open.append(title);
      const meta=document.createElement('span');meta.className='ws-meta';meta.textContent=L(e.kind==='note'?'ЗАМЕТКА':'ПРОМПТ',e.kind==='note'?'NOTE':'PROMPT')+(e.tags.length?' · '+e.tags.map(t=>'#'+t).join(' '):'');open.append(meta);
      const preview=document.createElement('span');preview.className='ws-preview';preview.textContent=e.body.trim().replace(/\s+/g,' ').slice(0,190)||L('Нет текста','No text');open.append(preview);
      open.addEventListener('click',()=>{if(e.id!==active&&allowDiscard())editor(e,window.matchMedia('(max-width:780px)').matches);});
      const pin=document.createElement('button');pin.type='button';pin.className='ws-entry-pin';pin.textContent=e.pinned?'★':'☆';pin.setAttribute('aria-label',L(e.pinned?'Открепить: ':'Закрепить: ',e.pinned?'Unpin: ':'Pin: ')+e.title);pin.setAttribute('aria-pressed',String(e.pinned));
      pin.addEventListener('click',()=>{
        const wasDirty=dirty(), current=e.id===active;
        const next={version:1,entries:state.entries.map(x=>x.id===e.id?{...x,pinned:!x.pinned}:x)};
        if(commit(next)){if(current&&!wasDirty)editor(saved());else if(current){by('pin').checked=!e.pinned;const f=JSON.parse(formSnapshot);f[4]=!e.pinned;formSnapshot=JSON.stringify(f);}render();say(L('Избранное обновлено.','Favorites updated.'));}
      });
      li.append(open,pin);by('list').append(li);
    }
  }
  function makeID(){return globalThis.crypto?.randomUUID?.()||'entry-'+Date.now()+'-'+Math.random().toString(36).slice(2,12);}
  by('form').addEventListener('submit',e=>{
    e.preventDefault();const title=by('title').value.trim(), tags=tagsFromInput();if(tags===null)return;
    if(!title){say(L('Добавь название.','Add a title.'));by('title').focus();return;}
    const old=saved(), now=new Date().toISOString();
    if(!old&&state.entries.length>=MAX){say(L('Лимит 100 записей. Удали или экспортируй старые.','100-entry limit. Delete or export older entries.'));return;}
    const entry={id:old?.id||makeID(),kind:by('kind').value,title,body:by('body').value,tags,pinned:by('pin').checked,created:old?.created||now,updated:now};
    const next={version:1,entries:old?state.entries.map(x=>x.id===old.id?entry:x):[...state.entries,entry]};
    if(commit(next)){editor(entry);say(L('Запись сохранена в браузере.','Entry saved in this browser.'));}
  });
  by('new').addEventListener('click',()=>{if(allowDiscard()){editor(null,true);say('');}});
  by('delete').addEventListener('click',()=>{
    const e=saved();if(!e)return;
    if(!window.confirm(L('Удалить запись? Восстановление возможно только из резервной копии.','Delete this entry? Only a backup can restore it.')))return;
    if(commit({version:1,entries:state.entries.filter(x=>x.id!==e.id)})){editor(null);say(L('Запись удалена.','Entry deleted.'));}
  });
  for(const id of ['search','filter-kind','filter-tag','filter-pin'])by(id).addEventListener(id==='search'?'input':'change',render);
  by('body').addEventListener('input',characters);
  window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue='';}});
  window.addEventListener('storage',e=>{if(e.key===KEY){if(dirty()){say(L('Записи изменились в другой вкладке. Сохрани черновик в Markdown, затем обнови страницу.','Entries changed in another tab. Save the draft as Markdown, then reload.'));}else{readState();editor(saved()||null);}}if(e.key==='gintoks-material-saved-v1')materials();});
  async function copy(){
    const value=by('body').value;if(!value){say(L('Нет текста для копирования.','No text to copy.'));return;}
    try{await navigator.clipboard.writeText(value);say(L('Текст скопирован.','Text copied.'));}catch{by('body').focus();by('body').select();say(L('Текст выделен — скопируй вручную.','Text selected — copy manually.'));}
  }
  by('copy').addEventListener('click',copy);
  function download(name,content,type){
    const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  function markdown(e){return '# '+e.title.replace(/[\r\n]/g,' ')+'\n\n'+(e.tags.length?e.tags.map(t=>'#'+t.replace(/\s+/g,'-')).join(' ')+'\n\n':'')+e.body+'\n';}
  const date=()=>new Date().toISOString().slice(0,10);
  by('md').addEventListener('click',()=>{
    const title=by('title').value.trim()||L('Черновик','Draft'),tags=tagsFromInput();if(tags===null)return;
    const name=title.replace(/[^\p{L}\p{N}\-_.]+/gu,'-').replace(/^[.\-]+|[.\-]+$/g,'').slice(0,70)||'gin-notes';
    download(name+'.md',markdown({title,tags,body:by('body').value}),'text/markdown;charset=utf-8');say(L('Markdown подготовлен для скачивания.','Markdown ready to download.'));
  });
  by('bulk-md').addEventListener('click',()=>{download('gintoks-notes-'+date()+'.md',state.entries.map(markdown).join('\n---\n\n'),'text/markdown;charset=utf-8');});
  by('backup').addEventListener('click',()=>{
    if(corrupt){say(L('Данные повреждены: экспорт пустого кабинета заблокирован.','Data is corrupt: exporting an empty workspace is blocked.'));return;}
    download('gintoks-workspace-'+date()+'.json',JSON.stringify(state),'application/json;charset=utf-8');
    say(L('Экспорт JSON подготовлен.','JSON backup ready.'));
  });
  by('import').addEventListener('click',()=>by('file').click());
  by('file').addEventListener('change',async()=>{
    const file=by('file').files[0];by('file').value='';if(!file)return;
    if(file.size>MAX_BYTES){say(L('Файл превышает лимит 1 МБ.','File exceeds the 1 MB limit.'));return;}
    let next;
    try{next=validate(JSON.parse(await file.text()));}catch{say(L('Неверный формат резервной копии. Записи не изменены.','Invalid backup format. Existing entries are unchanged.'));return;}
    if(!window.confirm(L('Импорт заменит записи кабинета и несохранённый черновик. Продолжить?','Import will replace workspace entries and any unsaved draft. Continue?')))return;
    if(commit(next,true)){editor(null);say(L('Резервная копия восстановлена: ','Backup restored: ')+state.entries.length);}
  });
  async function materials(){
    let ids=[];
    try{const x=JSON.parse(localStorage.getItem('gintoks-material-saved-v1')||'[]');if(Array.isArray(x))ids=[...new Set(x.filter(v=>typeof v==='string'&&/^(guides|prompts):[a-z0-9-]+$/.test(v)).slice(0,300))];}catch{}
    by('materials-count').textContent=L('Сохранено в библиотеке: ','Saved in library: ')+ids.length;
    by('materials').replaceChildren();if(!ids.length)return;
    try{
      const response=await fetch('/content/manifest.json',{credentials:'same-origin'});if(!response.ok)throw Error('manifest');
      const list=await response.json();if(!Array.isArray(list))throw Error('manifest');
      const lookup=new Map(list.filter(v=>v?.lang===(ru?'ru':'en')).map(v=>[v.kind+':'+v.id,v]));
      for(const id of ids){
        const m=lookup.get(id), [kind,slug]=id.split(':');
        if(!m||typeof m.title!=='string')continue;
        const a=document.createElement('a');a.href='/space/'+(ru?'ru':'en')+'/'+kind+'/'+slug+'/';a.textContent=m.title;
        const li=document.createElement('li');li.append(a);by('materials').append(li);
      }
    }catch{by('materials-count').textContent=L('Сохранено: ','Saved: ')+ids.length+L(' · Открой библиотеку для списка.',' · Open the library for the list.');}
  }
  function toolCounts(){
    try{
      const data=JSON.parse(localStorage.getItem('gintoks-trackers-v1')||'null');
      if(data?.version===1&&Array.isArray(data.items))by('tool-trackers').textContent=L('Записей: ','Entries: ')+data.items.length;
    }catch{}
    try{
      const data=JSON.parse(localStorage.getItem('gintoks-academy-v1')||'null');
      if(data?.version===1&&Array.isArray(data.completed)){
        const n=new Set(data.completed.filter(v=>typeof v==='string')).size;
        if(n<=9)by('tool-academy').textContent=L('Пройдено: ','Completed: ')+n+'/9';
      }
    }catch{}
  }
  readState();editor(null);materials();toolCounts();
  window.addEventListener('storage',e=>{if(['gintoks-trackers-v1','gintoks-academy-v1'].includes(e.key))toolCounts();});
})();
