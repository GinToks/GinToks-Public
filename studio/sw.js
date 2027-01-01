'use strict';
// Dedicated Studio shell. No project data, API responses, or sibling-product caches are touched.
const RELEASE='studio27.1',CACHE='gintoks-studio-pwa-studio27.1',ORIGIN=self.location.origin;
const DOCS=['/studio/','/studio/ru/','/studio/en/','/studio/ru/cabinet/','/studio/en/cabinet/'];
const ALIASES=new Map(DOCS.flatMap(p=>[[p,p],[p+'index.html',p]]));
const HASHES={"/studio/assets/studio-192.png":"d22998bc7c3390275a63823a4afebb16110f0daf32017b71e94072e767fb796f","/studio/assets/studio-512.png":"85ab70c8bd84ab3184c9dddc2cc7dfa904bcc71da227f67a73cc685f8289cfde","/studio/assets/studio-maskable-512.png":"85ab70c8bd84ab3184c9dddc2cc7dfa904bcc71da227f67a73cc685f8289cfde","/studio/ru/manifest.webmanifest":"3e92e8162a73b2475752e011f3b82d335f9a6ffd925011834bbd6915fe489be6","/studio/en/manifest.webmanifest":"1b98e30eee50ac42a4062d17ae05d0587b09dabb3742bcb390818df24830efa5","/content/inter-latin-wght-normal.woff2":"547e20084dd8c790810ed9d511253308763e1843eaf701fcb2119e6f317074fc","/content/inter-cyrillic-wght-normal.woff2":"0d5174e53fd0f68a521bda9803aaf8a0ad223f3093c2c7a7fc3c9e261b2f47e9","/studio/assets/manrope-latin-wght-normal.woff2":"8f0d4877beac82c6ff9ebc3ea7192e5e711aec7dd6dce36fb82f1461544c4a46","/studio/assets/manrope-cyrillic-wght-normal.woff2":"b287fa8950a9aea1449d095c51ff15270517acad8397b4ccfa273932628426b5","/studio/assets/cabinet-v244-d820e3de0441.css":"d820e3de04416d8d8c98012f0c9008b2e353bb91182ff9f9438015ddb6348ee1","/studio/assets/cabinet-studio-v244-5551e67a7402.js":"5551e67a74020639adbe776e45015f13fed254ffa339bea4350e9d65c43558eb","/studio/assets/cabinet-bridge-v244-ccb5f57cb09e.js":"ccb5f57cb09e5538f135efcaf969affd3ac3b61ddeb3e822cfe12a387b22bd95","/studio/assets/cabinet-common-v244-prefs25-54d0f4a3d2b4.js":"54d0f4a3d2b4e1fd26776d16983c08756a6ec3632b752b93424ab0e69d532bcf","/studio/studio-theme-prefs25-748420d5ff3e.js":"748420d5ff3e7a8b56edeb17e969de113b9fec7952511d10f516ee4bd63f42f2","/id/assets/gt-preferences-v25-c322a99ec5e4.js":"c322a99ec5e43909ae82c2caeb6ab92ea0e216cf7c5dcdc8ef550c2665804a49","/content/gt-preferences-adapter-v25-be5e781d1a0e.js":"be5e781d1a0e4bf4340781f2e66307a6ca475ced88401a57c12a5991308e6555","/studio/studio-v26-b1d23021ca20.js":"b1d23021ca20f1ed8da761ad5237e352eac89719a45bf1e3d12887dd006c1108","/studio/assets/dnd-kit-dom-0.5.4-956829fe4a1c.js":"956829fe4a1c8fc7006709477abb54f8bb797ac7eab9a6c752fc81aae1fe74fa","/studio/assets/dnd-kit-dom-0.5.4-LICENSES.txt":"33325f6167d02ffb3f4559b133591a6eac1c64ddc7bdad02017377d665ba9430","/studio/studio-responsive-v27.1-4fcc834ab071.css":"4fcc834ab071712a4adccd1e2e844e5ef3ef00d3900f4d7b63651f78fd4de1ee","/studio/studio-pwa-v27.1-05dcc70f0d97.js":"05dcc70f0d97c3cae46683e204811ab7954d0e105d573191926355eecd7b5080"};
const ABS=p=>new URL(p,ORIGIN).href,ASSETS=[...DOCS,...Object.keys(HASHES)],KNOWN=new Map(ASSETS.map(p=>[ABS(p),p]));
async function valid(path,response){
 if(!response?.ok||new URL(response.url||ORIGIN,ORIGIN).origin!==ORIGIN)return false;
 const mime=(response.headers.get('content-type')||'').toLowerCase();
 try{
  if(DOCS.includes(path))return mime.includes('text/html')&&(await response.clone().text()).includes('data-studio-release="' + RELEASE + '"');
  if(mime.includes('text/html'))return false;
  const bytes=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('')===HASHES[path]
 }catch{return false}
}
async function load(path){const r=await fetch(ABS(path),{cache:'no-store',credentials:'same-origin'});if(!await valid(path,r))throw Error('Studio offline asset validation failed: '+path);const bytes=await r.arrayBuffer(),headers=new Headers(r.headers);for(const h of ['content-encoding','content-length','transfer-encoding'])headers.delete(h);return [ABS(path),new Response(bytes,{status:r.status,statusText:r.statusText,headers})]}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=[];for(let i=0;i<ASSETS.length;i+=3)entries.push(...await Promise.all(ASSETS.slice(i,i+3).map(load)));
 const cache=await caches.open(CACHE);for(const [url,r]of entries)await cache.put(url,r)
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();for(const key of await caches.keys())if(key.startsWith('gintoks-studio-pwa-')&&key!==CACHE)await caches.delete(key)})()));
async function documentRequest(request,path){const cache=await caches.open(CACHE),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);try{const r=await fetch(request,{cache:'no-store',signal:controller.signal});if(r.ok&&new URL(r.url||ORIGIN).origin===ORIGIN&&(r.headers.get('content-type')||'').includes('text/html')){
 // Do not steal newer release documents into this release's offline cache.
 if(await valid(path,r))try{await cache.put(ABS(path),r.clone())}catch{}
 return r
 }}catch{}finally{clearTimeout(timeout)}
 return (await cache.match(ABS(path),{ignoreVary:true}))||new Response('Studio offline shell is unavailable. Reopen online.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})
}
self.addEventListener('fetch',event=>{const request=event.request,u=new URL(request.url);if(request.method!=='GET'||u.origin!==ORIGIN)return;
 if(request.mode==='navigate'&&ALIASES.has(u.pathname)){event.respondWith(documentRequest(request,ALIASES.get(u.pathname)));return}
 const path=KNOWN.get(u.href);if(!path)return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),hit=await cache.match(u.href,{ignoreVary:true});if(hit)return hit;const r=await fetch(request);if(await valid(path,r))try{await cache.put(u.href,r.clone())}catch{}return r})())
});
self.addEventListener('message',event=>{
 if(event.data?.type==='STUDIO_ACTIVATE'){event.waitUntil(self.skipWaiting());return}
 if(event.data?.type!=='STUDIO_STATUS'||!event.ports[0])return;
 event.waitUntil((async()=>{let missing=ASSETS.length;try{const cache=await caches.open(CACHE);missing=(await Promise.all(ASSETS.map(p=>cache.match(ABS(p),{ignoreVary:true})))).filter(x=>!x).length}catch{}
 event.ports[0].postMessage({ready:missing===0,release:RELEASE,assets:ASSETS.length,missing,scope:self.registration.scope})})())
});
