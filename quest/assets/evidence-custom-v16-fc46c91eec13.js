(()=>{'use strict';const Core=window.GTDetectiveCore,lang=document.documentElement.lang==='en'?'en':'ru',tr=(r,e)=>lang==='en'?e:r,$=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),story=params.get('story')||'',docid=params.get('doc')||'';
const back=$('doc-back'),root=$('doc-content');let backHash='create';
const styles={note:'letter',web:'portal',ledger:'ledger',report:'report',source:'reference',photo:'photo',map:'map',letter:'letter',code:'terminal',secret:'secret',record:'ledger'};
const classes={letter:'ev-letter-sheet',portal:'ev-portal-main',ledger:'ev-ledger-wrap',report:'ev-report',reference:'ev-reference',photo:'ev-photo-frame',map:'ev-map',terminal:'ev-terminal',secret:'ev-secret-folder'};
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
try{
 if(!/^[a-z][a-z0-9-]{0,47}-[0-9a-f]{8}$/.test(story)||!/^[a-z][a-z0-9-]{0,47}$/.test(docid))throw Error();
 const q=Core.valid(JSON.parse(localStorage.getItem('gintoks-detective-open-case-v1-'+story)),true);if(Core.tag(q)!==story)throw Error();
 const doc=q.documents.find(d=>d.id===docid);if(!doc)throw Error();
 const r=location.hash.match(/^#return=(.*)$/);if(r){const value=decodeURIComponent(r[1]);if(value==='draft'||value==='create'||value==='resume='+story||/^shared=[A-Za-z0-9_-]{1,28000}$/.test(value)){if(value.startsWith('shared=')){const shared=Core.decode(value.slice(7));if(Core.tag(shared)===story)backHash=value}else backHash=value}}
 const style=styles[doc.kind]||'report';document.documentElement.dataset.evStyle=style;root.className='ev-doc '+classes[style];const h=make('h1','ev-title',doc.title),pre=make('pre','d-doc-text ev-body',doc.body),k=make('p','ev-kicker',doc.kind.toUpperCase()+' / '+q.title);root.replaceChildren(k,h,pre);document.title=doc.title+' · '+tr('Игровой документ','Fictional document');
 const identity=$('doc-identity');if(identity)identity.textContent=q.title;
 if(doc.kind==='ledger'&&doc.body.includes('\n')){pre.classList.add('ev-table-body');pre.replaceChildren();doc.body.split('\n').forEach((line,i)=>{if(i)pre.append(document.createTextNode('\n'));const row=make('span','ev-row',line);pre.append(row)})}
 if(doc.source){const u=new URL(doc.source);if(u.protocol==='https:'&&!u.username&&!u.password){const a=make('a','ev-source',tr('Открыть указанный автором источник ↗','Open author-provided source ↗'));a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';root.append(a,make('p','ev-source-note',tr('Внешняя ссылка автора · требуется интернет','Author-provided external reference · internet required')),make('p','ev-net-status',''))}}
}catch{root.replaceChildren(make('h1','ev-title',tr('Документ не найден','Document not found')),make('p','ev-body',tr('Открой дело заново или импортируй JSON.','Reopen the case or import JSON.')))}
back.href='/quest/'+lang+'/detective/#'+backHash;window.dispatchEvent(new Event('evidence:ready'));
})();
