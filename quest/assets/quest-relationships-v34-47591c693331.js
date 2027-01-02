(()=>{'use strict';
/* Character memory: fictional, optional dialogue; never evidence, answer, score or real account data. */
const P='gintoks-quest-new-dossier-v28:',K='gtRelationshipV34';
const L=(ru,en)=>({ru,en}),T=(c,x)=>x?.[c.lang==='en'?'en':'ru']||'';
const own=(x)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const text=x=>typeof x==='string'&&x.length>0&&x.length<1801;
function read(id){try{const raw=localStorage.getItem(P+id);if(!raw||raw.length>250000)return null;const r=JSON.parse(raw),m=window.GTNewCaseModules?.find(x=>x.id===id);if(!m||!own(r)||r.v!==1||r.id!==id||!Number.isSafeInteger(r.started)||r.started<0||!Number.isSafeInteger(r.updated)||r.updated<r.started||!Array.isArray(r.stages)||r.stages.length!==m.stages.length||!r.stages.every(own)||!Array.isArray(r.results)||!r.results.every(text)||!Array.isArray(r.findings)||r.findings.length>120||!r.findings.every(x=>own(x)&&text(x.id)&&text(x.title)&&text(x.body)&&Number.isInteger(x.stage)&&x.stage>=0&&x.stage<m.stages.length)||!own(r.memory)||!Number.isInteger(r.index)||r.index<0||r.index>m.stages.length||!['stage','passed','finished'].includes(r.phase)||r.results.length!==(r.phase==='passed'?r.index+1:r.index)||(r.phase==='finished')!==(r.index===m.stages.length))return null;return {r,m}}catch{return null}}
const final=(id,n)=>{const a=read(id);return a&&a.r.phase==='finished'&&a.r.index===n&&a.m.stages.length===n&&a.r.results.length===n?a.r:null};
const find=(r,id,stage)=>r.findings.find(x=>x.id===stage+':'+id&&x.stage===stage);
const ep=(r,ru,en)=>own(r.ending)&&text(r.ending.ru)&&text(r.ending.en)&&r.ending.ru.includes(ru)&&r.ending.en.includes(en);
function ticket(){
 const r=final('city-lost-departure',7);if(!r)return null;
 const v=r.memory.decision;if(!['public','private'].includes(v)||r.stages[6].decision!==v||!find(r,'final-'+v,6)||find(r,'final-'+(v==='public'?'private':'public'),6))return null;
 const f=find(r,'final-'+v,6);if(!/R-24/.test(f.body)||!ep(r,v==='public'?'обезличенное опровержение':'внутренний журнал',v==='public'?'anonymous correction':'internal register'))return null;
 return {id:r.id,started:r.started,variant:v}
}
function edition(){
 const r=final('universe-last-edition',7);if(!r)return null;const v=r.memory.lastEditionRoute;if(!['field','archive'].includes(v)||r.stages[2].responded!==true||r.stages[2].question!=='direct')return null;
 const wanted=v==='field'?'pavel-statement':'anna-statement',opposite=v==='field'?'anna-statement':'pavel-statement';
 if(!find(r,'bureau-dispatch',0)||!find(r,wanted,2)||find(r,opposite,2)||!ep(r,v==='field'?'Павел предоставил независимые кадры':'Анна помогла найти гранку',v==='field'?'Pavel provided independent frames':'Anna helped locate proof'))return null;
 return {id:r.id,started:r.started,variant:v}
}
const common={
 neutral:L('Это отдельный разговор, не новая улика. Прежний выбор не меняет ни материалы, ни правильный ответ в нынешнем деле.','This is a separate conversation, not new evidence. Your earlier choice does not change this case’s evidence or correct answer.'),
 unavailable:L('Предыдущее решение недоступно в сохранении. Персонаж не делает предположений о том, что ты выбрал.','The earlier decision is unavailable in your save. The character makes no assumptions about your choice.'),
 failure:L('Не удалось сохранить ответ. Прогресс расследования не изменён.','Could not save your reply. Investigation progress is unchanged.'),
 prompt:L('Что ответишь?','How do you respond?')
};
const entries={
 'city-amber-notice':{speaker:'vera-city',source:ticket,sourceTitle:L('Последний билет','The Last Ticket'),name:L('Вера · городская комиссия','Vera · Municipal Commission'),stage:'missing-notice',variants:{
 public:{line:L('Я прочла твоё обезличенное опровержение после истории с Тимуром. Хорошо, что ты исправил слух там, где он возник, и не раскрыл записи Елены. Сегодня я рассчитываю на ту же осторожность.','I read your anonymous correction after Timur’s case. I’m glad you corrected the rumor where it spread without exposing Elena’s recordings. Today I’m counting on that same care.'),replies:[
 {id:'public-care',label:L('Исправлять нужно там, где возник слух.','A rumor should be corrected where it spread.'),answer:L('Согласна. Только прежде чем выходить с объяснением, отделим то, что мы видели, от того, что предполагаем.','Agreed. But before issuing an explanation, let’s separate what we saw from what we assume.')},
 {id:'public-privacy',label:L('Главное — не раскрывать чужое личное.','The priority is protecting other people’s privacy.'),answer:L('Да. Елена не обязана была платить личной историей за чужую ошибку. И в новом деле мы будем столь же бережны.','Yes. Elena did not owe her personal story in payment for somebody else’s mistake. We’ll take the same care in this case.')}
 ]},private:{line:L('После вокзального дела ты выбрал разговор с участниками и исправление внутреннего журнала. Тимуру объяснили ошибку без нового публичного шума. Я это помню. В этот раз будем смотреть на обстоятельства отдельно.','After the station case, you chose a conversation with the people involved and an internal register correction. Timur received an explanation without more public noise. I remember that. This time we’ll assess the circumstances independently.'),replies:[
 {id:'private-trust',label:L('Не каждую ошибку стоит выносить на публику.','Not every mistake needs a public announcement.'),answer:L('Верно. Иногда достаточно вернуть доверие тем, кого это касается. А когда страдает публичная запись, ей нужна собственная проверка.','Right. Sometimes repairing trust with those affected is enough. When a public record is at issue, it deserves its own review.')},
 {id:'private-proof',label:L('Я всё равно хочу опираться на документы.','I still want to rely on the records.'),answer:L('Именно поэтому я позвала тебя. Личный разговор не заменяет проверку; мы сохраним оба подхода раздельно.','That’s exactly why I called you. A personal conversation does not replace verification; we’ll keep the two approaches separate.')}
 ]}
 }},
 'cross-third-bell':{speaker:'pavel-bureau',source:edition,sourceTitle:L('Последний выпуск','The Last Edition'),name:L('Павел · полевой корреспондент','Pavel · Field reporter'),stage:'legend-pavel',variants:{
 field:{line:L('Помню, в прошлый раз ты связался со мной перед сдачей номера и сверил два кадра, а не просил придумать причину паузы. Рад, что мы снова можем поговорить без поспешных выводов.','I remember you contacted me before press time and checked both frames, instead of asking me to invent a cause for the pause. I’m glad we can speak again without rushed conclusions.'),replies:[
 {id:'field-trust',label:L('Тогда твоя помощь была важна.','Your help mattered last time.'),answer:L('Спасибо. Но сегодня у нас другой материал. Сначала мои новые наблюдения, а прежнее оставим в старом отчёте.','Thank you. Today’s material is different. Let’s start with my new observations and leave the old ones in their own report.')},
 {id:'field-limits',label:L('Давай опять отделим взгляд от предположений.','Let’s separate observation from assumption again.'),answer:L('Точно. Я сам не люблю, когда в мой кадр вписывают то, чего в нём нет. Спроси, что я видел сегодня.','Exactly. I dislike people reading things into my frames that are not there. Ask me what I saw today.')}
 ]},archive:{line:L('В тот выпуск ты выбрал разговор с Анной. Я отправил редакционный запрос, но личной консультации со мной у тебя тогда не было. Поэтому начнём знакомство с моих собственных наблюдений, без чужих пересказов.','For that edition you chose to speak with Anna. I sent the newsroom request, but you and I didn’t have a personal consultation then. Let’s begin with my own observations, without other people’s retellings.'),replies:[
 {id:'archive-intro',label:L('Тогда познакомимся с твоей работой сейчас.','Then let’s get acquainted with your work now.'),answer:L('Хорошо. Я полевой корреспондент, а не архивист. Про то, чего сам не видел, скажу прямо.','Good. I’m a field reporter, not an archivist. I’ll be clear about anything I did not see myself.')},
 {id:'archive-boundary',label:L('Старая проверка архива не заменит твоих слов.','The old archive check cannot replace your account.'),answer:L('Верно. Анна проверяла свои материалы. Мои наблюдения сегодня — отдельный разговор, не подтверждение её слов.','Exactly. Anna checked her own material. My observations today are a separate conversation, not corroboration of hers.')}
 ]}
 }}
};
const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n};
function button(label,fn,kind){const b=el('button','gtr-btn',label);b.type='button';b.dataset.gtrAction=kind;b.addEventListener('click',fn);return b}
function validTarget(c,def,target){
 if(location.pathname.indexOf('/dossiers/')===-1||new URLSearchParams(location.search).get('case')!==target||!c||!own(c.memory)||typeof c.save!=='function')return null;
 const a=read(target);if(!a||a.r.phase!=='stage'||a.r.index<0||a.r.index>=a.m.stages.length)return null;
 if(def.stage&&a.m.stages[a.r.index]?.id!==def.stage)return null;
 // Review mode uses an isolated copy. The passed or old-stage context is not writable.
 const active=document.getElementById('gtnc-root');if(!active||!active.contains(c.host)||!active.querySelector('.gtnc-game-header'))return null;
 return a.r
}
function mount(c,{target,speaker,host}={}){
 const def=entries[target];if(!def||def.speaker!==speaker||!(host instanceof HTMLElement)||!c.host?.contains(host)||host.querySelector(':scope > .gtr-relationship'))return;
 const targetRun=validTarget(c,def,target);if(!targetRun)return;const prior=def.source();
 if(!prior)return; // No fabricated reunion without an actual prior completed decision.
 const model=def.variants[prior.variant];if(!model)return;
 const existing=c.memory[K],same=own(existing)&&existing.v===1&&existing.target===target&&existing.targetStarted===targetRun.started&&existing.source===prior.id&&existing.sourceStarted===prior.started&&existing.variant===prior.variant;
 const selected=same&&model.replies.find(x=>x.id===existing.reply)?existing.reply:null;
 const panel=el('section','gtr-relationship');panel.dataset.gtrTarget=target;panel.setAttribute('aria-label',T(c,L('Личный разговор','Personal conversation')));
 const h=el('details','gtr-fold');h.open=!!selected;const sum=el('summary','gtr-summary');sum.append(el('span','gtr-kicker',T(c,L('ЗНАКОМЫЙ ПЕРСОНАЖ','A FAMILIAR CHARACTER'))),el('strong','gtr-who',T(c,def.name)),el('small','gtr-origin',T(c,L('Вспоминает: ','Remembers: '))+T(c,def.sourceTitle)));
 const body=el('div','gtr-body'),line=el('blockquote','gtr-line',T(c,model.line)),status=el('p','gtr-status');status.setAttribute('role','status');
 const replies=el('div','gtr-replies'),answer=el('blockquote','gtr-answer');answer.hidden=true;
 const draw=(choice)=>{replies.replaceChildren();if(choice){const shown=model.replies.find(x=>x.id===choice);replies.append(el('p','gtr-you',T(c,L('Ты: ','You: '))+T(c,shown.label)));answer.hidden=false;answer.textContent=T(c,shown.answer);return}
 replies.append(el('p','gtr-prompt',T(c,common.prompt)));answer.hidden=true;
 for(const r of model.replies){replies.append(button(T(c,r.label),()=>{
  const fresh=def.source(),now=validTarget(c,def,target);if(!fresh||!now||fresh.id!==prior.id||fresh.started!==prior.started||fresh.variant!==prior.variant||now.started!==targetRun.started){status.textContent=T(c,common.unavailable);for(const b of replies.querySelectorAll('button'))b.disabled=true;return}
  const before=c.memory[K];c.memory[K]={v:1,target,targetStarted:targetRun.started,source:prior.id,sourceStarted:prior.started,variant:prior.variant,reply:r.id};if(c.save()===false){if(before===undefined)delete c.memory[K];else c.memory[K]=before;status.textContent=T(c,common.failure);return}
  status.textContent='';draw(r.id)
 },r.id))}
 };
 draw(selected);
 body.append(el('p','gtr-label',T(c,L('Сюжетная реплика · не доказательство','Story dialogue · not evidence'))),line,replies,answer,status,el('p','gtr-note',T(c,common.neutral)));h.append(sum,body);panel.append(h);const header=host.querySelector(':scope > header');if(header)header.after(panel);else host.append(panel)
}
window.GTQuestRelationshipMemory=Object.freeze({mount});
})();
