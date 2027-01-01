(()=>{'use strict';
const l=document.documentElement.lang==='ru'?'ru':'en',ru=l==='ru',t=(r,e)=>ru?r:e,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],key='gintoks-space-starter-v22';
const packs={
 daily:{name:t('Быстрый старт: день','Quick start: day'),note:t('Мой следующий шаг','My next action'),sample:t('Открыть черновик письма и записать три пункта.','Open the email draft and write three points.'),desc:t('Запиши одно конкретное действие, отметь выполненное вечером.','Write one concrete next action and review it tonight.')},
 focus:{name:t('Быстрый старт: фокус','Quick start: focus'),note:t('Мой фокус-блок','My focus block'),sample:t('25 минут — проверить вводный раздел статьи; телефон вне поля зрения.','25 minutes — review the article introduction; keep the phone out of sight.'),desc:t('Выбери один результат и короткий интервал; после оцени, что получилось.','Choose one outcome and a short timebox, then reflect on the result.')},
 study:{name:t('Быстрый старт: учёба','Quick start: study'),note:t('Моя учебная карточка','My study card'),sample:t('Вопрос: почему дроби приводят к общему знаменателю? Ответ записать по памяти.','Question: why do fractions need a common denominator? Write the answer from memory.'),desc:t('Запиши вопрос, вспомни ответ без конспекта, назначь повторение.','Write a question, recall the answer unaided, schedule a review.')},
};
const os={
 pc:t('Распакуй ZIP в новую папку. В Obsidian выбери «Открыть папку как хранилище». Можно открыть .md в любом редакторе.','Extract the ZIP into a new folder. In Obsidian choose Open folder as vault. Any Markdown editor also works.'),
 android:t('В «Файлах» скачай и распакуй ZIP в доступное место, не в закрытую системную папку. В Obsidian открой новую папку как хранилище (разреши доступ к выбранной папке). Если меню не совпадает, открой .md в любом редакторе.','In Files, download and extract the ZIP to an accessible folder, not a protected system directory. Open that folder as a new vault in Obsidian (allow access to the chosen folder). If the menu differs, open the Markdown files in an editor.'),
 ios:t('В «Файлах» нажми ZIP, чтобы извлечь папку. Для Obsidian сначала создай новое хранилище и перемести .md в его папку в «Файлах»; не перезаписывай существующие файлы. Или используй приложение, открывающее Markdown.','In Files tap the ZIP to extract it. For Obsidian, create a new vault first and move the Markdown files into its Files folder; do not overwrite existing files. Or open the Markdown files in an editor.')
};
const choice=$('#sx-goal'),platform=$('#sx-platform'),note=$('#sx-note'),boxes=all('[data-start-check]');
if(!choice||!platform||!note)return;
const initial=new URLSearchParams(location.search).get('kit');if(Object.hasOwn(packs,initial))choice.value=initial;
let state={};
try{const p=JSON.parse(localStorage.getItem(key)||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))for(const k of Object.keys(packs)) if(Array.isArray(p[k]))state[k]=[...new Set(p[k].filter(n=>Number.isInteger(n)&&n>=0&&n<3))]}catch{}
const report=()=>{$('#sx-progress').value=boxes.filter(b=>b.checked).length;$('#sx-count').textContent=String($('#sx-progress').value)+' / 3';$('#sx-complete').hidden=$('#sx-progress').value!==3};
const refresh=()=>{const p=packs[choice.value];if(!p)return;$('#sx-pack-name').textContent=p.name;$('#sx-pack-desc').textContent=p.desc;$('#sx-archive').href='/space/assets/starter-v22-'+l+'-'+choice.value+'.zip';$('#sx-os').textContent=os[platform.value]||os.pc;$('#sx-note-label').textContent=p.note;note.placeholder=p.sample;boxes.forEach((b,i)=>b.checked=(state[choice.value]||[]).includes(i));report()};
choice.addEventListener('change',()=>{note.value='';$('#sx-note-message').textContent='';refresh()});
platform.addEventListener('change',refresh);
boxes.forEach((b,i)=>b.addEventListener('change',()=>{state[choice.value]=boxes.flatMap((c,j)=>c.checked?[j]:[]);try{localStorage.setItem(key,JSON.stringify(state))}catch{}report()}));
$('#sx-example').addEventListener('click',()=>{note.value=packs[choice.value].sample;note.focus()});
const getNote=()=>{const value=note.value.trim();if(!value){$('#sx-note-message').textContent=t('Сначала введи свой текст.','Enter your own text first.');note.focus();return null}return '# '+packs[choice.value].note+'\n\n'+value+'\n\n'+t('Следующий обзор: __________','Next review: __________')+'\n'};
$('#sx-note-download').addEventListener('click',()=>{const v=getNote();if(!v)return;const u=URL.createObjectURL(new Blob([v],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='gintoks-'+choice.value+'-note.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);$('#sx-note-message').textContent=t('Заметка готова для сохранения.','Your note is ready to save.')});
refresh();
})();
