/* GinToks Investigation Studio v21 — bounded fictional mini-games and conditions.
 * No external services, eval, or actual lock/access systems. */
(()=>{'use strict';
const MAX_SCENES=20,MAX_CONDS=8,MAX_ITEMS=8,MAX_GRAPH=10000,MAX_DATA=100000;
const own=(x,k)=>Object.hasOwn(x,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype,id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,40}$/.test(x),str=(x,n)=>typeof x==='string'&&x.length<=n,arr=(x,n)=>Array.isArray(x)&&x.length<=n,unique=a=>new Set(a).size===a.length,exact=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k)),clone=x=>JSON.parse(JSON.stringify(x)),norm=x=>String(x).normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase(),assert=(ok,code)=>{if(!ok)throw new Error('puzzles:'+code)};
const choiceId=c=>c.id||c.to;
const kinds=['dial','assemble','symbols','timeline'],defaults=()=>({scenes:{}}),emptyScene=()=>({puzzle:null,conditions:[],evidence:{},choices:{}});
function condition(c){assert(obj(c)&&id(c.scene)&&['scene','puzzle','evidence'].includes(c.kind),'condition');const keys=c.kind==='evidence'?['kind','scene','evidence']:['kind','scene'];assert(exact(c,keys)&&(c.kind!=='evidence'||id(c.evidence)),'condition fields');return clone(c)}
function conditions(v){assert(arr(v,MAX_CONDS),'conditions');const x=v.map(condition);assert(unique(x.map(c=>[c.kind,c.scene,c.evidence||''].join('/'))),'duplicate condition');return x}
function checkPuzzle(p){
 if(p===null)return null;assert(obj(p)&&kinds.includes(p.kind)&&str(p.prompt,600)&&str(p.hint,500),'puzzle');
 const base=['kind','prompt','hint'];
 if(p.kind==='dial'){assert(exact(p,[...base,'size','solution'])&&Number.isInteger(p.size)&&p.size>=2&&p.size<=6&&typeof p.solution==='string'&&/^[0-9]{0,6}$/.test(p.solution),'dial');}
 if(p.kind==='assemble'||p.kind==='timeline'){assert(exact(p,[...base,'items','order'])&&arr(p.items,MAX_ITEMS)&&p.items.length>=2&&arr(p.order,MAX_ITEMS),'sequence');for(const item of p.items)assert(exact(item,['id','label','detail'])&&id(item.id)&&str(item.label,240)&&str(item.detail,360),'piece');assert(unique(p.items.map(i=>i.id))&&p.order.every(id)&&unique(p.order),'order')}
 if(p.kind==='symbols'){assert(exact(p,[...base,'mapping','encoded'])&&arr(p.mapping,MAX_ITEMS)&&p.mapping.length>=2&&arr(p.encoded,14),'symbols');for(const m of p.mapping)assert(exact(m,['symbol','letter'])&&typeof m.symbol==='string'&&/^[A-Z0-9◇◆○●□■△▲☆★☀☾✦✧❄♢♣♥♠]{1,3}$/u.test(m.symbol)&&typeof m.letter==='string'&&/^[\p{L}\p{N}]{1,3}$/u.test(m.letter),'mapping');assert(unique(p.mapping.map(m=>m.symbol))&&p.encoded.every(s=>typeof s==='string'&&s.length<=3),'encoded')}
 return clone(p)
}
function validate(data,quest){
 assert(exact(data,['scenes'])&&obj(data.scenes)&&Object.keys(data.scenes).length<=MAX_SCENES&&JSON.stringify(data).length<=MAX_DATA,'data');const out=defaults(),sceneMap=new Map((quest?.scenes||[]).map(s=>[s.id,s]));
 for(const [sid,v] of Object.entries(data.scenes)){assert(id(sid)&&exact(v,['puzzle','conditions','evidence','choices'])&&obj(v.evidence)&&obj(v.choices)&&Object.keys(v.evidence).length<=8&&Object.keys(v.choices).length<=5,'scene config');
  const c={puzzle:checkPuzzle(v.puzzle),conditions:conditions(v.conditions),evidence:{},choices:{}};const s=sceneMap.get(sid);
  for(const [key,value] of Object.entries(v.evidence)){assert(id(key),'evidence key');const vv=conditions(value);c.evidence[key]=vv}
  for(const [key,value] of Object.entries(v.choices)){assert(id(key),'choice key');const vv=conditions(value);c.choices[key]=vv}
  // Preserve stale configuration on draft save; author can explicitly remove it.
  out.scenes[sid]=c
 }return out
}
function puzzleIssues(p){if(!p)return [];const out=[];if(!p.prompt.trim())out.push('puzzlePrompt');if(p.kind==='dial'&&p.solution.length!==p.size)out.push('puzzleDial');if(['assemble','timeline'].includes(p.kind)){const ids=p.items.map(x=>x.id);if(p.items.some(x=>!x.label.trim())||!unique(p.items.map(x=>norm(x.label)+'|'+norm(x.detail)))||p.order.length!==ids.length||p.order.some(x=>!ids.includes(x)))out.push('puzzleSequence');}
 if(p.kind==='symbols'){if(p.encoded.length<2||p.encoded.some(x=>!p.mapping.some(m=>m.symbol===x)))out.push('puzzleSymbols');}return out}
function verifyPuzzle(p,value){
 try{p=checkPuzzle(p);if(!p||puzzleIssues(p).length)return false;if(p.kind==='dial')return typeof value==='string'&&value===p.solution;if(p.kind==='symbols')return typeof value==='string'&&norm(value).replace(/\s+/gu,'')===norm(p.encoded.map(s=>p.mapping.find(m=>m.symbol===s).letter).join('')).replace(/\s+/gu,'');return Array.isArray(value)&&value.length===p.order.length&&value.every((x,i)=>x===p.order[i]);}catch{return false}
}
const get=(o,k,fallback)=>o&&own(o,k)?o[k]:fallback,configFor=(data,sid)=>get(data?.scenes,sid,emptyScene()),evidenceKey=(sid,eid)=>sid+'/'+eid;
function conditionMet(c,s){switch(c.kind){case 'scene':return s.solved.has(c.scene);case 'puzzle':return s.puzzles.has(c.scene);case 'evidence':return s.opened.has(evidenceKey(c.scene,c.evidence));default:return false}}
const all=(xs,s)=>xs.every(c=>conditionMet(c,s));
function analyze(data,quest){
 const issues=[],add=(code,scene='',detail='')=>{if(issues.length<80&&!issues.some(i=>i.code===code&&i.scene===scene&&i.detail===detail))issues.push({code,scene,detail})};let d;
 try{d=validate(data,quest)}catch(e){return [{code:'puzzlesSchema',detail:e.message}]}
 const map=new Map(quest.scenes.map(s=>[s.id,s]));if(!map.has(quest.start))return [];
 for(const [sid,c] of Object.entries(d.scenes)){
  const owner=map.get(sid);if(!owner){add('puzzleConditionOwnerMissing','','scene:'+sid);continue;}
  for(const eid of Object.keys(c.evidence))if(!owner.evidence.some(e=>e.id===eid))add('puzzleConditionOwnerMissing',sid,'evidence:'+eid);
  for(const cid of Object.keys(c.choices))if(!owner.choices.some(x=>choiceId(x)===cid))add('puzzleConditionOwnerMissing',sid,'choice:'+cid);
  for(const issue of puzzleIssues(c.puzzle))add(issue,sid)
  const check=(xs,where)=>{for(const x of xs){const s=map.get(x.scene);if(!s||x.kind==='puzzle'&&!configFor(d,x.scene).puzzle||x.kind==='evidence'&&!s?.evidence.some(e=>e.id===x.evidence))add('puzzleConditionReference',sid,where)}};
  check(c.conditions,'scene');for(const [eid,v] of Object.entries(c.evidence))check(v,'evidence:'+eid);for(const [cid,v] of Object.entries(c.choices))check(v,'choice:'+cid)
 }
 if(issues.length)return issues;
 if(!Object.values(d.scenes).some(c=>c.conditions.length||Object.values(c.evidence).some(v=>v.length)||Object.values(c.choices).some(v=>v.length)))return issues;
 let explored=0,ended=false,complex=false;const reached=new Set(),usableEdges=new Set(),usableEvidence=new Set(),visited=new Set();
 const walk=(sid,solved,puzzles,opened,trail)=>{
  if(++explored>MAX_GRAPH){complex=true;return;}if(trail.has(sid)||!map.has(sid))return;
  const s=map.get(sid),c=configFor(d,sid),z={solved:new Set(solved),puzzles:new Set(puzzles),opened:new Set(opened)},nextTrail=new Set([...trail,sid]);
  // User can solve the mini-game and inspect all currently unlocked evidence
  // before native stage verification. Iterate closure of monotonic evidence.
  if(c.puzzle)z.puzzles.add(sid);
  const inspect=()=>{let changed=true;while(changed){changed=false;for(const prior of nextTrail){const scene=map.get(prior),rules=configFor(d,prior);for(const e of scene.evidence){const k=evidenceKey(prior,e.id);if(!z.opened.has(k)&&all(get(rules.evidence,e.id,[]),z)){z.opened.add(k);usableEvidence.add(k);changed=true}}}}};inspect()
  const signature=[sid,[...z.solved].sort().join(','),[...z.puzzles].sort().join(','),[...z.opened].sort().join(',')].join('|');if(visited.has(signature))return;visited.add(signature);
  if(!all(c.conditions,z)||s.check?.requireAllEvidence&&s.evidence.some(e=>!z.opened.has(evidenceKey(sid,e.id)))){add('puzzleConditionDeadEnd',sid,'scene');return}
  reached.add(sid);z.solved.add(sid);
  // Some evidence unlocks after native verification; include it in outgoing path.
  inspect()
  if(s.ending){ended=true;return}
  const choices=s.choices.filter(x=>all(get(c.choices,choiceId(x),[]),z));if(!choices.length){add('puzzleConditionDeadEnd',sid,'choices');return}
  for(const ch of choices){usableEdges.add(evidenceKey(sid,choiceId(ch)));walk(ch.to,z.solved,z.puzzles,z.opened,nextTrail);if(complex)return}
 };
 walk(quest.start,new Set(),new Set(),new Set(),new Set());
 if(complex){add('puzzleConditionComplex','','');return issues}
 if(!ended)add('puzzleConditionNoEnding');
 for(const s of quest.scenes){const c=configFor(d,s.id);if(!reached.has(s.id))add('puzzleConditionUnreachable',s.id);for(const e of s.evidence)if((get(c.evidence,e.id,[])).length&&!usableEvidence.has(evidenceKey(s.id,e.id)))add('puzzleConditionUnreachableEvidence',s.id,e.id);for(const ch of s.choices)if((get(c.choices,choiceId(ch),[])).length&&!usableEdges.has(evidenceKey(s.id,choiceId(ch))))add('puzzleConditionUnreachableChoice',s.id,choiceId(ch))}
 return issues
}
function prune(data,quest){
 const d=validate(data,quest),map=new Map(quest.scenes.map(s=>[s.id,s]));
 const valid=x=>{const s=map.get(x.scene);return !!s&&(x.kind!=='puzzle'||!!configFor(d,x.scene).puzzle)&&(x.kind!=='evidence'||s.evidence.some(e=>e.id===x.evidence))};
 for(const [sid,c] of Object.entries(d.scenes)){const s=map.get(sid);if(!s){delete d.scenes[sid];continue}c.conditions=c.conditions.filter(valid);for(const eid of Object.keys(c.evidence)){if(!s.evidence.some(e=>e.id===eid))delete c.evidence[eid];else c.evidence[eid]=c.evidence[eid].filter(valid)}for(const cid of Object.keys(c.choices)){if(!s.choices.some(x=>choiceId(x)===cid))delete c.choices[cid];else c.choices[cid]=c.choices[cid].filter(valid)}}return d
}
function validState(raw,quest,data){const state={version:1,solved:[]};if(obj(raw)&&raw.version===1&&arr(raw.solved,MAX_SCENES))state.solved=[...new Set(raw.solved.filter(sid=>quest.scenes.some(s=>s.id===sid)&&configFor(data,sid).puzzle))];return state}
function runtime(ctx){const {run,state,quest,data}=ctx,r=run||{};return {solved:new Set(Array.isArray(r.solved)?r.solved:[]),puzzles:new Set(validState(state,quest,data).solved),opened:new Set(Object.entries(obj(r.opened)?r.opened:{}).flatMap(([s,ids])=>Array.isArray(ids)?ids.map(i=>evidenceKey(s,i)):[]))}}
const local=(ctx,a,b)=>typeof ctx.T==='function'?ctx.T(a,b):ctx.lang==='en'?b:a;
function gated(ctx,list){const allowed=all(list,runtime(ctx));return {allowed,message:allowed?'':local(ctx,'Сначала выполни необходимые действия.','Complete the required actions first.')}} 
function checkGate(ctx){const c=configFor(ctx.data,ctx.scene.id),s=runtime(ctx);if(c.puzzle&&!s.puzzles.has(ctx.scene.id))return {ready:false,message:local(ctx,'Сначала реши мини-игру.','Solve the mini-game first.')};const g=gated(ctx,c.conditions);return {ready:g.allowed,message:g.message}}
const allowChoice=ctx=>gated(ctx,get(configFor(ctx.data,ctx.scene.id).choices,choiceId(ctx.choice),[])),allowEvidence=ctx=>gated(ctx,get(configFor(ctx.data,ctx.scene.id).evidence,ctx.evidence.id,[]));
function getDOM(ctx){const E=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e},B=(txt,fn,cls='gtp-button')=>{const b=E('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b},t=(r,e)=>local(ctx,r,e);return {E,B,t}}
function makePuzzle(kind,t){const p={kind,prompt:t('Реши мини-игру, чтобы продолжить.','Solve the mini-game to continue.'),hint:''};if(kind==='dial')return {...p,size:3,solution:'314'};if(kind==='symbols')return {...p,mapping:[{symbol:'◇',letter:t('А','A')},{symbol:'○',letter:t('Р','R')},{symbol:'△',letter:t('Х','C')}],encoded:['◇','○','△']};if(kind==='assemble')return {...p,prompt:t('Восстанови записку, соединяя края с одинаковыми буквами.','Restore the note by matching edge letters.'),items:[{id:'p1',label:t('Встреча','Meet'),detail:''},{id:'p2',label:t('у фонаря','at the lamp'),detail:''},{id:'p3',label:t('после','after'),detail:''},{id:'p4',label:t('заката','sunset'),detail:''}],order:['p1','p2','p3','p4']};return {...p,prompt:t('Соотнеси события с временем по уликам.','Match events to times using the clues.'),items:[{id:'p1',label:t('Открыли архив','Archive opened'),detail:'18:10'},{id:'p2',label:t('Поступил звонок','Call received'),detail:'18:25'},{id:'p3',label:t('Погас свет','Lights out'),detail:'18:40'}],order:['p1','p2','p3']}}
/* For assembly the connectors express spatial adjacency, not a numbered order.
   Timelines assign events to named time/anchor positions. Both retain schema order
   solely as the verification key so old authored files and solved saves migrate. */
function renderPlacement(ctx,p,body,setValue,E,B,t){
 const mosaic=p.kind==='assemble',count=p.items.length,cols=count<=4?2:3;
 const positions=p.order.slice(),byId=new Map(p.items.map(x=>[x.id,x]));
 const edges=new Map(),alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ';let edgeIndex=0;
 for(let i=0;i<positions.length;i++){const right=i%cols<cols-1&&i+1<positions.length,down=i+cols<positions.length;if(right)edges.set(i+':e',alphabet[edgeIndex++]);if(down)edges.set(i+':s',alphabet[edgeIndex++]);}
 const ports=id=>{const i=positions.indexOf(id);return [i>=cols?edges.get((i-cols)+':s')||'—':'—',edges.get(i+':e')||'—',edges.get(i+':s')||'—',i%cols?edges.get((i-1)+':e')||'—':'—']};
 const tile=id=>{const item=byId.get(id),[north,east,south,west]=ports(id),f=E('span','','gtp-ports');f.append(E('span',north,'gtp-port gtp-port-n'),E('span',west,'gtp-port gtp-port-w'),E('span',item.label+(item.detail?'\n'+item.detail:''),'gtp-fragment-text'),E('span',east,'gtp-port gtp-port-e'),E('span',south,'gtp-port gtp-port-s'));return f};
 const accessible=id=>{const x=byId.get(id),q=ports(id);return x.label+(x.detail?', '+x.detail:'')+', '+t('верх','top')+' '+q[0]+', '+t('право','right')+' '+q[1]+', '+t('низ','bottom')+' '+q[2]+', '+t('лево','left')+' '+q[3]};
 let slots=Array(count).fill(null),selected=null;
 const shuffled=[...p.items].sort((a,b)=>a.id.localeCompare(b.id)).reverse();if(shuffled.every((x,i)=>x.id===positions[i]))shuffled.push(shuffled.shift());
 const pile=E('div','',mosaic?'gtp-mosaic-pile':'gtp-time-pile'),board=E('div','',mosaic?'gtp-mosaic':'gtp-time-board'),status=E('p','','gtp-placement-status');board.dataset.cols=String(cols);status.setAttribute('role','status');
 const locate=id=>slots.indexOf(id),pos=i=>mosaic?String.fromCharCode(65+Math.floor(i/cols))+(i%cols+1):String(i+1);
 function draw(focus=null){
  pile.replaceChildren();board.replaceChildren();
  for(const x of shuffled){const b=B('',()=>{selected=selected===x.id?null:x.id;draw('tile:'+x.id)},mosaic?'gtp-button gtp-mosaic-tile':'gtp-button gtp-time-card');b.dataset.gtpPiece=x.id;b.setAttribute('aria-pressed',String(selected===x.id));b.disabled=locate(x.id)>=0;if(mosaic){b.append(tile(x.id));b.setAttribute('aria-label',accessible(x.id));}else b.textContent=x.label;pile.append(b);}
  for(let i=0;i<count;i++){const id=slots[i],mark=byId.get(positions[i])?.detail||t('Событие ','Event ')+(i+1);const b=B('',()=>{if(selected){const prev=locate(selected);if(prev===i){selected=null;draw('slot:'+i);return}const displaced=slots[i];slots[i]=selected;if(prev>=0)slots[prev]=displaced;selected=null;draw('slot:'+i);}else if(id){selected=id;draw('slot:'+i);}},mosaic?'gtp-button gtp-mosaic-slot':'gtp-button gtp-time-slot');b.dataset.gtpSlot=String(i);b.dataset.filled=id?'1':'0';b.setAttribute('aria-pressed',String(!!id&&selected===id));b.setAttribute('aria-label',pos(i)+' · '+(id?(mosaic?accessible(id):byId.get(id).label):t('Пусто','Empty')));
   if(mosaic){if(id)b.append(tile(id));else b.append(E('small',pos(i)+' · '+t('Пусто','Empty')));board.append(b);}else{b.textContent=id?byId.get(id).label:t('Выбери событие','Place event');const row=E('div','','gtp-time-row');row.append(E('strong',mark,'gtp-time-mark'),b);board.append(row);}
  }
  if(mosaic)for(let i=count;i<Math.ceil(count/cols)*cols;i++)board.append(E('div','','gtp-mosaic-hole'));
  setValue([...slots]);status.textContent=selected?t('Выбран фрагмент. Нажми на место или другое событие.','Piece selected. Choose a position or another event.'):t('Размещено ','Placed ')+slots.filter(Boolean).length+' / '+count;
  if(focus){const [kind,id]=focus.split(':');const el=kind==='tile'?[...pile.children].find(x=>x.dataset.gtpPiece===id):[...board.querySelectorAll('[data-gtp-slot]')].find(x=>x.dataset.gtpSlot===id);el?.focus({preventScroll:true});}
 }
 body.append(E('p',mosaic?t('Собери документ как мозаику: одинаковые буквы должны соприкасаться, «—» означает внешний край. Нажми фрагмент, затем свободное место.','Rebuild the document as a mosaic: matching letters must touch; “—” is an outer edge. Tap a piece, then a position.'):t('Сопоставь события с отметками на временной шкале. Нажми карточку события, затем нужную отметку.','Match events to the time markers. Tap an event card, then its time marker.')),pile,board,status);
 const tools=E('div','','gtp-actions');tools.append(B(t('Вернуть выбранное','Return selected'),()=>{const i=locate(selected);if(i>=0)slots[i]=null;selected=null;draw()}),B(t('Очистить поле','Clear board'),()=>{slots=Array(count).fill(null);selected=null;draw()}));body.append(tools);draw();
}

function renderPlayerScene(ctx){
 const p=configFor(ctx.data,ctx.scene.id).puzzle;if(!p)return;const {E,B,t}=getDOM(ctx),wrap=E('section','','gtp-panel gtp-play'),title=E('h3',t('Мини-игра','Mini-game')),names={dial:t('Цифровой шифр','Numeric puzzle'),assemble:t('Мозаика документа','Document mosaic'),symbols:t('Расшифровка символов','Symbol decoder'),timeline:t('Временная шкала','Timeline matching')};
 wrap.append(E('p',t('ИНТЕРАКТИВНАЯ УЛИКА','INTERACTIVE EVIDENCE'),'gtp-kicker'),title,E('p',names[p.kind],'gtp-name'),E('p',p.prompt));ctx.container.append(wrap);
 const state=validState(ctx.state,ctx.quest,ctx.data);if(state.solved.includes(ctx.scene.id)){wrap.append(E('p',t('✓ Мини-игра решена','✓ Mini-game solved'),'gtp-success'));return}
 let value=null;const body=E('div','','gtp-controls'),msg=E('p','','gtp-status');msg.setAttribute('role','status');wrap.append(body,msg);
 if(p.kind==='dial'){const wheel=E('div','','gtp-dial');let digits=Array(p.size).fill(0);value=digits.join('');digits.forEach((v,i)=>{const a=E('div','','gtp-wheel'),number=E('output','0');number.setAttribute('aria-label',t('Цифра ','Digit ')+(i+1));const move=n=>{digits[i]=(digits[i]+n+10)%10;number.value=String(digits[i]);number.textContent=String(digits[i]);value=digits.join('')};const up=B('▲',()=>move(1)),down=B('▼',()=>move(-1));up.setAttribute('aria-label',t('Увеличить цифру ','Increase digit ')+(i+1));down.setAttribute('aria-label',t('Уменьшить цифру ','Decrease digit ')+(i+1));a.append(up,number,down);wheel.append(a)});body.append(wheel,E('small',t('Вымышленный шифр, не настоящий замок.','Fictional puzzle, not a real lock.')))}
 else if(p.kind==='symbols'){const map=E('div','','gtp-symbol-map');for(const m of p.mapping){const token=E('span',m.symbol+' → '+m.letter);map.append(token)}const lab=E('label',t('Расшифрованная строка','Decoded string'),'gtp-field'),input=E('input');input.type='text';input.maxLength=100;input.autocomplete='off';input.addEventListener('input',()=>{value=input.value});lab.append(input);body.append(map,E('p',p.encoded.join(' '),'gtp-symbol-line'),lab);value=''}
 else if(p.kind==='assemble'||p.kind==='timeline'){renderPlacement(ctx,p,body,v=>value=v,E,B,t)}
 else{let order=[];const pile=E('div','','gtp-pile'),selected=E('ol','','gtp-selection'),tools=E('div','','gtp-actions');const scrambled=[...p.items].sort((a,b)=>a.id.localeCompare(b.id)).reverse();if(scrambled.every((x,i)=>x.id===p.order[i]))scrambled.push(scrambled.shift());const draw=()=>{pile.replaceChildren();selected.replaceChildren();for(const x of scrambled){const button=B(x.label+(x.detail?' · '+x.detail:''),()=>{if(!order.includes(x.id)){order.push(x.id);draw()}},'gtp-button gtp-item');button.disabled=order.includes(x.id);pile.append(button)}for(const [i,x] of order.entries()){const item=p.items.find(z=>z.id===x);const li=E('li',item.label+(item.detail?' · '+item.detail:''));const up=B('↑',()=>{if(i>0){[order[i],order[i-1]]=[order[i-1],order[i]];draw()}}),down=B('↓',()=>{if(i<order.length-1){[order[i],order[i+1]]=[order[i+1],order[i]];draw()}});up.disabled=i===0;down.disabled=i===order.length-1;up.setAttribute('aria-label',t('Выше ','Move up ')+item.label);down.setAttribute('aria-label',t('Ниже ','Move down ')+item.label);li.append(up,down);selected.append(li)}value=[...order]};tools.append(B(t('Убрать последнюю','Undo last'),()=>{order.pop();draw()}),B(t('Сбросить порядок','Reset order'),()=>{order=[];draw()}));body.append(E('p',t('Выбери фрагменты по порядку.','Choose the pieces in order.')),pile,selected,tools);draw()}
 const submit=B(t('Проверить мини-игру','Verify mini-game'),()=>{if(!verifyPuzzle(p,value)){msg.textContent=t('Не совпало. Проверь подсказки и попробуй снова.','Not correct. Review the clues and retry.');return}const next=validState(ctx.state,ctx.quest,ctx.data);next.solved=[...new Set([...next.solved,ctx.scene.id])];ctx.saveState(next);msg.textContent=t('✓ Решено. Теперь можно продолжить.','✓ Solved. You can continue.');submit.disabled=true;ctx.rerender?.() },'gtp-button gtp-primary');wrap.append(submit);if(p.hint){const hint=E('details');hint.append(E('summary',t('Подсказка','Hint')),E('p',p.hint));wrap.append(hint)}
}
function renderSceneEditor(ctx){
 const {E,B,t}=getDOM(ctx),sid=ctx.scene.id,wrap=E('section','','gtp-panel gtp-editor'),box=E('div','','gtp-editor-body');let localData=clone(ctx.data||defaults()),c=configFor(localData,sid);localData.scenes[sid]=c;
 const sync=()=>{ctx.setData(clone(localData));ctx.changed?.()};
 const field=(label,control)=>{const l=E('label',label,'gtp-field');l.append(control);return l};
 const input=(value,max,onchange,tag='input',commit='input')=>{const x=E(tag);if(tag==='input')x.type='text';x.value=value;x.maxLength=max;x.addEventListener(commit,()=>onchange(x.value));return x};
 const select=(value,opts,fn)=>{const x=E('select');for(const [v,label] of opts){const o=E('option',label);o.value=v;x.append(o)}x.value=value;x.addEventListener('change',()=>fn(x.value));return x};
 const btn=(txt,fn,cls)=>B(txt,fn,cls||'gtp-button');
 wrap.append(E('p',t('МИНИ-ИГРЫ / ПРАВИЛА ДОСТУПА','MINI-GAMES / ACCESS RULES'),'gtp-kicker'),E('h3',t('Интерактив сцены','Scene interaction')),E('p',t('Добавь проверяемую мини-игру и условия открытия. Без условий всё работает по обычным правилам.','Add a verifiable mini-game and unlock conditions. With no conditions, normal rules apply.')),box);ctx.container.append(wrap);
 const typeLabels={dial:t('Цифровой шифр','Numeric puzzle'),assemble:t('Мозаика документа','Document mosaic'),symbols:t('Расшифровка символов','Symbol decoder'),timeline:t('Временная шкала','Timeline matching')};
 const conditionOpts=()=>{const out=[];for(const s of ctx.quest.scenes){const title=s.title||s.id;out.push(['scene/'+s.id,t('Пройдена сцена: ','Scene verified: ')+title]);if(configFor(localData,s.id).puzzle)out.push(['puzzle/'+s.id,t('Решена мини-игра: ','Mini-game solved: ')+title]);for(const e of s.evidence)out.push(['evidence/'+s.id+'/'+e.id,t('Изучена улика: ','Evidence reviewed: ')+title+' / '+(e.title||e.id)])}return out};
 const condCode=x=>[x.kind,x.scene,...(x.kind==='evidence'?[x.evidence]:[])].join('/'),condParse=s=>{const [kind,scene,evidence]=s.split('/');return kind==='evidence'?{kind,scene,evidence}:{kind,scene}};
 function drawConditions(parent,label,list,write){
  const detail=E('details','','gtp-conditions');detail.open=list.length>0;detail.append(E('summary',label+' · '+list.length),E('p',t('Все выбранные условия обязательны.','Every selected condition must be met.')));const opts=conditionOpts();
  for(let i=0;i<list.length;i++){const row=E('div','','gtp-condition'),code=condCode(list[i]),o=opts.find(x=>x[0]===code);row.append(E('span',o?o[1]:t('Недоступная ссылка: ','Missing reference: ')+code),btn(t('Удалить','Remove'),()=>{const next=list.filter((_,j)=>j!==i);write(next);sync();draw()}));detail.append(row)}
  const available=opts.filter(x=>!list.some(y=>condCode(y)===x[0]));if(list.length<MAX_CONDS&&available.length){const picker=select(available[0][0],available,()=>{});const row=E('div','','gtp-condition-add');row.append(field(t('Добавить требование','Add requirement'),picker),btn(t('Добавить','Add'),()=>{write([...list,condParse(picker.value)]);sync();draw()}));detail.append(row)}
  parent.append(detail)
 }
 function draw(){
  box.replaceChildren();box.append(field(t('Мини-игра','Mini-game'),select(c.puzzle?.kind||'none',[['none',t('Без мини-игры','No mini-game')],...Object.entries(typeLabels)],kind=>{c.puzzle=kind==='none'?null:makePuzzle(kind,t);sync();draw()})));
  const p=c.puzzle;if(p){box.append(field(t('Задание','Prompt'),input(p.prompt,600,v=>{p.prompt=v;sync()},'textarea')),field(t('Подсказка (необязательно)','Hint (optional)'),input(p.hint,500,v=>{p.hint=v;sync()},'textarea')));
   if(p.kind==='dial'){const counter=select(String(p.size),[2,3,4,5,6].map(x=>[String(x),String(x)]),v=>{p.size=Number(v);p.solution=p.solution.padEnd(p.size,'0').slice(0,p.size);sync();draw()});const sol=input(p.solution,6,v=>{p.solution=v.replace(/[^0-9]/g,'').slice(0,p.size);sol.value=p.solution;sync()});sol.inputMode='numeric';box.append(field(t('Количество колёс','Number of wheels'),counter),field(t('Правильный вымышленный код','Correct fictional code'),sol));}
   else if(p.kind==='symbols'){
    box.append(E('p',t('Сопоставь символы с буквами или цифрами; ответ вычисляется из последовательности.','Map symbols to letters or digits; the answer is calculated from the sequence.')));
    p.mapping.forEach((m,i)=>{const row=E('div','','gtp-edit-row'),sym=input(m.symbol,3,v=>{const safe=v.toUpperCase().replace(/[^A-Z0-9◇◆○●□■△▲☆★☀☾✦✧❄♢♣♥♠]/gu,'').slice(0,3);if(safe&&safe!==m.symbol&&!p.mapping.some((x,j)=>j!==i&&x.symbol===safe)){p.encoded=p.encoded.map(x=>x===m.symbol?safe:x);m.symbol=safe;sync()}draw()},'input','change'),letter=input(m.letter,3,v=>{const safe=v.replace(/[^\p{L}\p{N}]/gu,'').slice(0,3);if(safe){m.letter=safe;sync()}draw()},'input','change');row.append(field(t('Символ','Symbol'),sym),field(t('Буква / цифра','Letter / digit'),letter));if(p.mapping.length>2)row.append(btn(t('Удалить','Remove'),()=>{p.encoded=p.encoded.filter(x=>x!==m.symbol);p.mapping.splice(i,1);sync();draw()}));box.append(row)});
    if(p.mapping.length<MAX_ITEMS)box.append(btn(t('Добавить символ','Add symbol'),()=>{const available=['★','☆','□','■','◆','▲','☾','☀','✦','✧','❄','A','B','C','D','E','F','G','H','I','J'].find(x=>!p.mapping.some(m=>m.symbol===x));p.mapping.push({symbol:available,letter:'X'});sync();draw()}));
    const seq=E('div','','gtp-symbol-line');seq.textContent=p.encoded.join(' ')||'—';box.append(E('h4',t('Закодированная последовательность','Encoded sequence')),seq);const actions=E('div','','gtp-actions');for(const m of p.mapping)actions.append(btn(m.symbol,()=>{if(p.encoded.length<14){p.encoded.push(m.symbol);sync();draw()}}));actions.append(btn(t('Последний удалить','Undo last'),()=>{p.encoded.pop();sync();draw()}));box.append(actions);
   }else{
    box.append(E('p',p.kind==='assemble'?t('Задай целую мозаику сверху вниз, слева направо. По её форме автоматически создаются совпадающие края. Игрок будет размещать перемешанные части на поле.','Define the completed mosaic row by row. Matching edges are generated automatically; players place scrambled pieces on a board.'):t('Расположи отметки времени по возрастанию и укажи соответствующее событие. Игрок видит только события отдельно от временной шкалы.','Arrange time markers in chronological order with their matching events. Players see events separately from the time markers.')));
    const order=[...p.order.filter(x=>p.items.some(i=>i.id===x)),...p.items.filter(x=>!p.order.includes(x.id)).map(x=>x.id)];
    p.order=order;
    if(p.kind==='assemble'){const cols=order.length<=4?2:3,grid=E('div','','gtp-author-grid');grid.dataset.cols=String(cols);order.forEach((pid,i)=>{const item=p.items.find(z=>z.id===pid),slot=E('span');slot.append(E('strong',String.fromCharCode(65+Math.floor(i/cols))+(i%cols+1)),E('small',item.label||t('Пустой фрагмент','Empty piece')));grid.append(slot)});box.append(grid);}
    order.forEach((pid,i)=>{const item=p.items.find(x=>x.id===pid),row=E('div','','gtp-piece-edit');row.append(E('strong',p.kind==='assemble'?String.fromCharCode(65+Math.floor(i/(order.length<=4?2:3)))+(i%(order.length<=4?2:3)+1):String(i+1).padStart(2,'0')),field(p.kind==='timeline'?t('Событие','Event'):t('Фрагмент','Piece'),input(item.label,240,v=>{item.label=v;sync()},'textarea')),field(p.kind==='timeline'?t('Время / отметка на шкале','Time / timeline marker'):t('Доп. деталь (необязательно)','Extra detail (optional)'),input(item.detail,360,v=>{item.detail=v;sync()},'textarea')));const actions=E('div','','gtp-actions'),up=btn('↑ '+t('Выше','Up'),()=>{[p.order[i],p.order[i-1]]=[p.order[i-1],p.order[i]];sync();draw()}),down=btn('↓ '+t('Ниже','Down'),()=>{[p.order[i],p.order[i+1]]=[p.order[i+1],p.order[i]];sync();draw()});up.disabled=i===0;down.disabled=i===order.length-1;actions.append(up,down);if(p.items.length>2)actions.append(btn(t('Удалить','Remove'),()=>{p.items=p.items.filter(x=>x.id!==pid);p.order=p.order.filter(x=>x!==pid);sync();draw()}));row.append(actions);box.append(row)});
    if(p.items.length<MAX_ITEMS)box.append(btn(t('Добавить фрагмент','Add piece'),()=>{let i=1;while(p.items.some(x=>x.id==='p'+i))i++;const pid='p'+i;p.items.push({id:pid,label:'',detail:''});p.order.push(pid);sync();draw()}));
   }
  }
  box.append(E('h4',t('Условия доступа','Unlock conditions')));
  const cleaned=prune(localData,ctx.quest);if(JSON.stringify(cleaned)!==JSON.stringify(localData))box.append(btn(t('Удалить ссылки на удалённые элементы','Remove references to deleted elements'),()=>{if(confirm(t('Удалить только условия и настройки, которые ссылаются на удалённые элементы?','Remove only settings and conditions referring to deleted elements?'))){localData=prune(localData,ctx.quest);c=configFor(localData,sid);localData.scenes[sid]=c;sync();draw()}}));
  drawConditions(box,t('Проверка сцены','Scene verification'),c.conditions,next=>c.conditions=next);
  for(const e of ctx.scene.evidence)drawConditions(box,t('Улика: ','Evidence: ')+(e.title||e.id),get(c.evidence,e.id,[]),next=>{if(next.length)c.evidence[e.id]=next;else delete c.evidence[e.id]});
  for(const choice of ctx.scene.choices)drawConditions(box,t('Переход: ','Branch: ')+(choice.label||choice.to),get(c.choices,choiceId(choice),[]),next=>{if(next.length)c.choices[choiceId(choice)]=next;else delete c.choices[choiceId(choice)]});
  const summary=analyze(localData,ctx.quest).filter(x=>x.scene===sid||!x.scene);if(summary.length){const errors=E('ul','','gtp-errors');for(const x of summary){const msg={puzzlePrompt:t('Заполни задание мини-игры.','Fill in the mini-game prompt.'),puzzleDial:t('Длина кода должна совпадать с количеством колёс.','Code length must match the number of wheels.'),puzzleSequence:t('Заполни уникальные фрагменты, проверь порядок.','Fill in unique pieces and check the order.'),puzzleSymbols:t('Добавь минимум два символа в последовательность.','Add at least two symbols to the sequence.'),puzzleConditionOwnerMissing:t('Настройки относятся к удалённому элементу.','Settings belong to removed content.'),puzzleConditionReference:t('Условие ссылается на удалённый или несуществующий объект.','Condition refers to missing or removed content.'),puzzleConditionDeadEnd:t('Условия блокируют сцену или все переходы.','Conditions block the stage or all branches.'),puzzleConditionUnreachable:t('Сцена недостижима.','Scene is unreachable.'),puzzleConditionUnreachableEvidence:t('Улика никогда не откроется.','Evidence can never unlock.'),puzzleConditionUnreachableChoice:t('Переход никогда не откроется.','Branch can never unlock.'),puzzleConditionNoEnding:t('При этих условиях нет доступного финала.','No ending reachable under these conditions.'),puzzleConditionComplex:t('Слишком много вариантов маршрутов: упрости условия.','Too many possible routes: simplify the conditions.')};errors.append(E('li',(msg[x.code]||x.code)+(x.detail?' · '+x.detail:'')))}box.append(errors)}
 }
 draw()
}
const api={id:'puzzles',defaults,validate,analyze,renderSceneEditor,renderPlayerScene,checkGate,allowChoice,allowEvidence,verifyPuzzle,validState,prune};if(typeof module==='object'&&module.exports)module.exports=api;else{window.GTStudioV21Modules||={};window.GTStudioV21Modules.puzzles=api}
})();
