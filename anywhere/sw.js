'use strict';
// Dedicated, release-pinned offline shell. Only owned, exact /anywhere/ resources are intercepted.
const VERSION='anywhere-v27',CACHE='gintoks-'+VERSION,RELEASE='finance27';
const NAV=['/anywhere/ru/','/anywhere/en/','/anywhere/ru/vault/','/anywhere/en/vault/','/anywhere/ru/cabinet/','/anywhere/en/cabinet/'];
const aliases=new Map(NAV.flatMap(p=>[[p,p],[p+'index.html',p]]));
const ASSETS=["/anywhere/assets/flow-responsive-v27-79a1e114429a.css","/anywhere/assets/flow-motion-v26-041f845f8f69.js","/anywhere/assets/flow-polish-v26-58118effc89a.css","/content/gt-motion-mini-15.1.0-01127e09dfee.js",

 '/anywhere/assets/flow-extra-v25-8a874c773f5d.js','/anywhere/assets/flow-extra-v25-14e4355369a5.css',
 ...NAV,
 '/anywhere/assets/cabinet-v244-d820e3de0441.css','/anywhere/assets/cabinet-common-v244-prefs25-54d0f4a3d2b4.js','/anywhere/assets/cabinet-flow-v244-cc3c02ba7e1e.js',
 '/anywhere/ru/manifest.webmanifest','/anywhere/en/manifest.webmanifest',
 '/anywhere/assets/anywhere.css?v=finance14-legacy','/anywhere/assets/flow-theme.js?v=finance14-legacy','/anywhere/assets/recurrence.js?v=finance14-legacy','/anywhere/assets/flow-insights.js?v=finance14-legacy','/anywhere/assets/flow-core-v22-76a02c8344c5.js','/anywhere/assets/flow-ledger-v22-39270683f38f.js','/anywhere/assets/flow-account-ui-v23-plural24.3-6711ccedb3b9.js','/anywhere/assets/flow-prior-ui-v23-6b8750d2ed65.js','/anywhere/assets/flow-v22-cec5805838de.css','/anywhere/assets/flow-reminders-core-v25-a863399cf54c.js','/anywhere/assets/flow-reminders-store-v243-85758a96d3d8.js','/anywhere/assets/flow-reminders-ui-v243-f9e7f79b74eb.js','/anywhere/assets/flow-reminders-v243-fe7569c92e10.css','/anywhere/assets/flow-app-v27-e24c5034a0ec.js','/anywhere/assets/flow-privacy-v23-61865cd9202a.js','/anywhere/assets/flow-core-v23-3b6541b92af0.js','/anywhere/assets/flow-ui-v23-plural24.3-c63fb6dc4804.js','/anywhere/assets/flow-v23-d8e898d4217c.css','/anywhere/assets/flow-vault-crypto-v23-c8713914c751.js','/anywhere/assets/flow-vault-v23-aa9dd5ff2259.js','/anywhere/assets/flow-vault-v23-d60bfbf1608e.css','/anywhere/assets/chart.umd.min.31afbecadaef.js',
 '/anywhere/assets/manrope-latin-wght-normal.woff2','/anywhere/assets/manrope-cyrillic-wght-normal.woff2',
 '/anywhere/assets/flow-terminal-192.png','/anywhere/assets/flow-terminal-512.png',"/id/assets/gt-preferences-v25-c322a99ec5e4.js","/content/gt-preferences-adapter-v25-be5e781d1a0e.js","/anywhere/assets/flow-theme-prefs25-7822efabd0e6.js"];
const origin=self.location.origin,absolute=p=>new URL(p,origin).href;
const HASHED_CHART='/anywhere/assets/chart.umd.min.31afbecadaef.js',CHART_SHA='31afbecadaef6da89edf023df400e08b3dfb44dd099c57e711d5e69c4c731784';
const RELEASE_HASHES={"/anywhere/assets/flow-responsive-v27-79a1e114429a.css":"79a1e114429ae8ae9ef9a9b29e613dc51fa16fbc01ed0dfd45c0379c05e2b5b1","/anywhere/assets/flow-motion-v26-041f845f8f69.js":"041f845f8f69fe9395c9a97c7adc755afe456251035d2a704555cbbfd3b45c55","/anywhere/assets/flow-polish-v26-58118effc89a.css":"58118effc89ab8184e7f5499d580ee5f1baeb70887c2a501d11dffc53dc629fd","/content/gt-motion-mini-15.1.0-01127e09dfee.js":"01127e09dfeedb9d65a880af9b5464109e540c1a665ffa250b65b59a6312ffec","/anywhere/assets/flow-core-v22-76a02c8344c5.js":"76a02c8344c549b1bd1bb1299baa47ee67c33a7025961f08ad7fd47b7a66c6e1","/anywhere/assets/flow-ledger-v22-39270683f38f.js":"39270683f38f54e58a27defc85b8724c31c17b2a6b05ceafc5b270426c8a1d75","/anywhere/assets/flow-account-ui-v23-plural24.3-6711ccedb3b9.js":"6711ccedb3b9925ae17a6755d0bce91783c24b3854476f7d671289ac02ab2ccb","/anywhere/assets/flow-prior-ui-v23-6b8750d2ed65.js":"6b8750d2ed656e9d6b6b824105cf4bd779f3cba7f1717b316d7f6053f98aa1ec","/anywhere/assets/flow-v22-cec5805838de.css":"cec5805838def8936c565be0b5baa397a9d8f92d45f173d597c3a922033579c5","/anywhere/assets/flow-privacy-v23-61865cd9202a.js":"61865cd9202ac7c4930953dbeb3aaf705609e1b9e3e32bdf8a96e046c2640e90","/anywhere/assets/flow-core-v23-3b6541b92af0.js":"3b6541b92af0b6b256442bfc7281fa44ae33fb9b105c1187eb962eb619ef4e23","/anywhere/assets/flow-ui-v23-plural24.3-c63fb6dc4804.js":"c63fb6dc48049a67774fce9de8e5684a81830298fcf746658b5a59d5b87d0d1a","/anywhere/assets/flow-v23-d8e898d4217c.css":"d8e898d4217cd9ef05032ee172cb6110d4934eeea691b3e731caa2a9749fa5bd","/anywhere/assets/flow-vault-crypto-v23-c8713914c751.js":"c8713914c7511d507df6776ef3bbc1571735f9d9e03fa5ac6f73ef6981403e1e","/anywhere/assets/flow-vault-v23-aa9dd5ff2259.js":"aa9dd5ff2259a214c6b8ff8be5df26f29edcd75741bfa19ceb40dcc3466cebd8","/anywhere/assets/flow-vault-v23-d60bfbf1608e.css":"d60bfbf1608eeec7d99c48afe69872c96cd3ff56a4dc9cf7a867679ad7c94356","/anywhere/assets/flow-reminders-store-v243-85758a96d3d8.js":"85758a96d3d8855763375ffce347efc22f45d73dd933630ab344bbb9906036bc","/anywhere/assets/flow-reminders-ui-v243-f9e7f79b74eb.js":"f9e7f79b74eb73f9c163593a9c8bae391d828fe07cb3cf096265720836f8c861","/anywhere/assets/flow-reminders-v243-fe7569c92e10.css":"fe7569c92e109378b52aed5bcc0e937e5a1d13fc8e694d650028d47809f6fc98","/anywhere/assets/cabinet-v244-d820e3de0441.css":"d820e3de04416d8d8c98012f0c9008b2e353bb91182ff9f9438015ddb6348ee1","/anywhere/assets/cabinet-flow-v244-cc3c02ba7e1e.js":"cc3c02ba7e1ebf5bc5c74146edab750c8d2322c60a70d4415369811bf2173e29","/anywhere/assets/flow-app-v27-e24c5034a0ec.js":"e24c5034a0ec10f38e419e3901df1e7e677fcceab2972689e13f2f464a19e791","/anywhere/assets/flow-reminders-core-v25-a863399cf54c.js":"a863399cf54c44c20a4065519dbdb41447701fc2935e21cd9664ffbd25736e1e","/anywhere/assets/flow-extra-v25-8a874c773f5d.js":"8a874c773f5dd6bcc0196d30c8128185f6edae2af6a092aa54688332a4207153","/anywhere/assets/flow-extra-v25-14e4355369a5.css":"14e4355369a52c5ce8cb3733b4018c1f3151721cbba731e246181f50f993b1e8","/anywhere/assets/cabinet-common-v244-prefs25-54d0f4a3d2b4.js":"54d0f4a3d2b4e1fd26776d16983c08756a6ec3632b752b93424ab0e69d532bcf","/id/assets/gt-preferences-v25-c322a99ec5e4.js":"c322a99ec5e43909ae82c2caeb6ab92ea0e216cf7c5dcdc8ef550c2665804a49","/content/gt-preferences-adapter-v25-be5e781d1a0e.js":"be5e781d1a0e4bf4340781f2e66307a6ca475ced88401a57c12a5991308e6555","/anywhere/assets/flow-theme-prefs25-7822efabd0e6.js":"7822efabd0e6db842a9e0a4110832fef53ba6f7bfa32205229a27f91d4363622"};
async function hashIntegrity(response,expected){try{const bytes=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('')===expected}catch{return false}}
async function previousChart(){try{const keys=(await caches.keys()).filter(k=>k.startsWith('gintoks-anywhere-')&&k!==CACHE);for(const key of keys){const c=await caches.open(key);const fingerprint=await c.match(absolute(HASHED_CHART),{ignoreVary:true});if(fingerprint&&await validAsset(HASHED_CHART,fingerprint))return fingerprint;for(const v of ['finance5','finance4']){const hit=await c.match(absolute('/anywhere/assets/chart.umd.min.js?v='+v),{ignoreVary:true});if(hit&&await validAsset(HASHED_CHART,hit))return hit;}}}catch{}return null}
const known=new Set(ASSETS.map(absolute)),navPaths=new Set(aliases.keys());
async function isReleasePage(response,path){
 if(!response||!response.ok||new URL(response.url||origin).origin!==origin||!String(response.headers.get('content-type')).toLowerCase().includes('text/html'))return false;
 try{const text=await response.clone().text(),lang=aliases.get(new URL(path,origin).pathname)?.split('/')[2];return !!lang&&text.includes('data-anywhere-release="'+RELEASE+'"')&&text.includes('<html lang="'+lang+'"')}catch{return false}
}
async function validAsset(path,response){
 if(!response.ok||new URL(response.url||origin).origin!==origin)return false;
 const u=new URL(path,origin),type=(response.headers.get('content-type')||'').toLowerCase();
 if(navPaths.has(u.pathname))return isReleasePage(response,u.pathname);
 if(u.pathname===HASHED_CHART)return (type.includes('javascript')||type.includes('ecmascript'))&&await hashIntegrity(response,CHART_SHA);
 if(RELEASE_HASHES[u.pathname])return (u.pathname.endsWith('.js')?(type.includes('javascript')||type.includes('ecmascript')):type.includes('text/css'))&&await hashIntegrity(response,RELEASE_HASHES[u.pathname]);
 if(u.pathname.endsWith('.js'))return type.includes('javascript')||type.includes('ecmascript');
 if(u.pathname.endsWith('.css'))return type.includes('text/css');
 // Reject a hosting fallback HTML document in place of a manifest/font/image.
 return !type.includes('text/html');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Fetch all assets before writing to avoid a partially refreshed shell when an asset fails.
 const responses=[];for(let i=0;i<ASSETS.length;i+=3)responses.push(...await Promise.all(ASSETS.slice(i,i+3).map(async path=>{
  const url=absolute(path),reusable=path===HASHED_CHART?await previousChart():null,response=reusable||await fetch(url,{cache:navPaths.has(path)?'no-store':'default',credentials:'same-origin'});
  if(!await validAsset(path,response))throw Error('Failed to validate offline asset '+path);
  // Drain every response before awaiting the full batch: HTTP/1 keep-alive pools must not stall on unread bodies.
  const body=await response.arrayBuffer(),headers=new Headers(response.headers);for(const h of ['content-encoding','content-length','transfer-encoding'])headers.delete(h);
  return [url,new Response(body,{status:response.status,statusText:response.statusText,headers})];
 })));
 const cache=await caches.open(CACHE);
 for(const [url,r] of responses)await cache.put(url,r);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Claim first, then clean only previous Anywhere shell caches. No localStorage/IDB changes.
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith('gintoks-anywhere-')&&key!==CACHE)await caches.delete(key);
})()));
async function navigation(event,u){
 const target=absolute(aliases.get(u.pathname)),cache=await caches.open(CACHE),controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),3500);
 try{
  // Network-first for HTML so an online installed app can immediately discover the next release.
  const response=await fetch(event.request,{cache:'no-store',signal:controller.signal});
  if(response.ok&&new URL(response.url||origin).origin===origin&&String(response.headers.get('content-type')).toLowerCase().includes('text/html')){
   // A newer page uses a different asset query version and will not be cached with this shell.
   if(await isReleasePage(response,target))try{await cache.put(target,response.clone())}catch{}
   return response;
  }
 }catch{}finally{clearTimeout(timeout)}
 const hit=await cache.match(target,{ignoreVary:true});
 if(hit)return hit;
 return new Response('Flow offline shell unavailable. Open the app online and prepare offline access again.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);if(u.origin!==origin)return;
 if(event.request.mode==='navigate'&&navPaths.has(u.pathname)){event.respondWith(navigation(event,u));return;}
 const key=aliases.has(u.pathname)&&!u.search?absolute(aliases.get(u.pathname)):u.href;
 if(!known.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(key,{ignoreVary:true});
  if(hit)return hit;
  const response=await fetch(event.request);
  if(await validAsset(key,response))try{await cache.put(key,response.clone())}catch{}
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='ANYWHERE_STATUS'||!event.ports[0])return;
 event.waitUntil((async()=>{
  let missing=ASSETS.length;
  try{
   const cache=await caches.open(CACHE);
   const statuses=await Promise.all(ASSETS.map(async p=>Boolean(await cache.match(absolute(p),{ignoreVary:true}))));
   missing=statuses.filter(v=>!v).length;
  }catch{}
  event.ports[0].postMessage({ready:missing===0,version:VERSION,assets:ASSETS.length,missing,scope:self.registration.scope});
 })());
});

// User tapped a generic local reminder. Never accept arbitrary notification URLs or read financial data here.
self.addEventListener('notificationclick',event=>{
 const n=event.notification,d=n?.data;
 if(n?.tag!=='gintoks-flow-reminder-v1'||!d||Object.keys(d).length!==2||d.kind!=='flow-reminder'||!['ru','en'].includes(d.lang))return;
 n.close();event.waitUntil((async()=>{
  const valid=new Set(['/anywhere/ru/','/anywhere/en/','/anywhere/ru/index.html','/anywhere/en/index.html']);
  const target=absolute('/anywhere/'+d.lang+'/#planner');
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
   try{const u=new URL(client.url);if(u.origin!==origin||!valid.has(u.pathname)||!('focus'in client))continue;await client.focus();client.postMessage({type:'FLOW_REMINDER_OPEN'});return}catch{}
  }
  if(self.clients.openWindow)await self.clients.openWindow(target);
 })());
});
