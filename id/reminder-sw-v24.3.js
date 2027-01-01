/* Narrow GinToks ID notification worker. No fetch/cache handler, no push, no timers. */
'use strict';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{
 const n=e.notification;n.close();
 if(typeof n.tag!=='string'||!n.tag.startsWith('gintoks-id-subscription:'))return;
 const lang=n.data?.lang==='en'?'en':'ru',path='/id/'+lang+'/',target=new URL(path+'#subscriptions',self.location.origin).href;
 e.waitUntil((async()=>{
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
   try{const u=new URL(client.url);if(u.origin!==self.location.origin||u.pathname!==path)continue;const c=await client.navigate(target);return (c||client).focus()}catch{}
  }
  return self.clients.openWindow(target)
 })())
});
