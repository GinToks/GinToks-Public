/* GinToks ID v24.3 — pure manual-date reminder schedule; no account, finance or network data. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.GTIDReminder24=v})(globalThis,function(){
'use strict';
const PRODUCTS=['quest','studio','worlds','flow','space'],KINDS=['review','expiry'],MS=86400000;
function dateOK(v){try{return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='2000-01-01'&&v<='2100-12-31'&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v}catch{return false}}
function records(raw){if(raw===null)return [];if(typeof raw!=='string'||raw.length>20000)throw Error('invalid storage');const v=JSON.parse(raw);if(!v||typeof v!=='object'||![1,2].includes(v.version)||!Array.isArray(v.subscriptions)||v.subscriptions.length>5)throw Error('invalid records');const seen=new Set();return v.subscriptions.map(r=>{if(!r||typeof r!=='object'||!PRODUCTS.includes(r.product)||seen.has(r.product)||!dateOK(r.date)||(r.kind!==undefined&&!KINDS.includes(r.kind)))throw Error('invalid record');seen.add(r.product);return {product:r.product,date:r.date,kind:r.kind||'review'}})}
function prefs(raw){const fallback={version:1,enabled:false,showNames:false};if(raw===null)return fallback;try{if(typeof raw!=='string'||raw.length>300)throw Error();const v=JSON.parse(raw);if(!v||v.version!==1||typeof v.enabled!=='boolean'||typeof v.showNames!=='boolean')throw Error();return {version:1,enabled:v.enabled,showNames:v.showNames}}catch{return fallback}}
function daysUntil(date,now=new Date()){if(!dateOK(date)||!(now instanceof Date)||!Number.isFinite(now.getTime()))throw Error('invalid date');const t=Date.parse(date+'T00:00:00Z'),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());return Math.round((t-today)/MS)}
function eventFor(r,now=new Date()){if(!PRODUCTS.includes(r.product)||!KINDS.includes(r.kind)||!dateOK(r.date))throw Error('invalid record');const days=daysUntil(r.date,now);if(days>7||days< -7)return null;const rank=days<=0?3:days<=1?2:1;return {...r,days,rank,key:r.product+'|'+r.kind+'|'+r.date}}
function due(raw,now=new Date()){return records(raw).map(r=>eventFor(r,now)).filter(Boolean)}
function allowedClaim(row,event){if(row===undefined)return true;if(!row||row.key!==event.key||!Number.isInteger(row.rank)||row.rank<1||row.rank>3||typeof row.token!=='string')throw Error('invalid receipt');return row.rank<event.rank}
return Object.freeze({PRODUCTS:Object.freeze(PRODUCTS),KINDS:Object.freeze(KINDS),dateOK,records,prefs,daysUntil,eventFor,due,allowedClaim});
});
