(()=>{'use strict';const Core=window.GTDetectiveCore,lang=document.documentElement.lang==='en'?'en':'ru',tr=(r,e)=>lang==='en'?e:r,$=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),story=params.get('story')||'',docid=params.get('doc')||'';
const back=$('doc-back'),root=$('doc-content');let backHash='create';
try{
 if(!/^[a-z][a-z0-9-]{0,47}-[0-9a-f]{8}$/.test(story)||!/^[a-z][a-z0-9-]{0,47}$/.test(docid))throw Error();
 const q=Core.valid(JSON.parse(localStorage.getItem('gintoks-detective-open-case-v1-'+story)),true);if(Core.tag(q)!==story)throw Error();
 const doc=q.documents.find(d=>d.id===docid);if(!doc)throw Error();
 const r=location.hash.match(/^#return=(.*)$/);if(r){const value=decodeURIComponent(r[1]);if(value==='draft'||value==='create'||value==='resume='+story||/^shared=[A-Za-z0-9_-]{1,28000}$/.test(value)){if(value.startsWith('shared=')){const shared=Core.decode(value.slice(7));if(Core.tag(shared)===story)backHash=value}else backHash=value}}
 const h=document.createElement('h1'),pre=document.createElement('pre'),k=document.createElement('p');h.textContent=doc.title;pre.className='d-doc-text';pre.textContent=doc.body;k.className='d-kicker';k.textContent=doc.kind.toUpperCase()+' / '+q.title;root.replaceChildren(k,h,pre);document.title=doc.title+' · GinToks Detective';
 if(doc.source){const a=document.createElement('a');a.textContent=tr('Открыть указанный автором источник ↗','Open author-provided source ↗');a.href=doc.source;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';a.className='d-btn';root.append(a)}
}catch{root.textContent=tr('Документ не найден в этом браузере. Открой дело заново или импортируй JSON.','Document not found in this browser. Reopen the case or import JSON.')}
back.href='/quest/'+lang+'/detective/#'+backHash;
})();
