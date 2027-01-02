(()=>{'use strict';
/* Illustrated HQ and atmosphere layer; never reads hidden case clues or writes a save.
   Tool actions delegate to visible, existing controls. All scenery is decorative. */
const html=document.documentElement,ru=html.lang==='ru',tr=(a,b)=>ru?a:b;
const root=document.getElementById('quest-root')||document.getElementById('gtnc-root');if(!root)return;
const modern=root.id==='gtnc-root',ns='http://www.w3.org/2000/svg';
const E=(tag,cls='',text='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
const V=(tag,attrs,children=[])=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,String(v));el.append(...children);return el};
const S=(name,attrs)=>V(name,attrs);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let sceneKey='',shotKey='',stageId='',lastCase='',dialog=null,dialogBody=null,hqStatus=null,returnFocus=null,skipReturn=false,scheduled=false,lamps=new Map();
const newUniverse={"radio-dead-city-1":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"shadows"},"radio-dead-city-2":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"shadows"},"radio-dead-city-3":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"shadows"},"radio-dead-city-4":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"shadows"},"radio-dead-city-5":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"shadows"},"spell-live-glyph":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"spell-echo-map":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"spell-misaligned-seal":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"spell-repeated-signal":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"spell-silent-protocol":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"double-profile-notice":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"double-profile-split":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"double-profile-shift":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"double-profile-consent":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"double-profile-review":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"dream-thief-visit":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"dream-thief-garden":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"dream-thief-voice":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"dream-thief-fragments":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"dream-thief-return":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"false-alarm-first-notice":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"false-alarm-drill-log":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"false-alarm-cross-check":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"false-alarm-public-copy":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"false-alarm-correction":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"foreign-edition-proof":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"lights"},"foreign-edition-draft":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"lights"},"foreign-edition-quote":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"lights"},"foreign-edition-route":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"lights"},"foreign-edition-correction":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"lights"},"season-snow-courtyard":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"shadows"},"season-rain-letter":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"shadows"},"season-summer-bridge":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"shadows"},"season-leafless-autumn":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"shadows"},"season-fourth-register":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"shadows"},"ghost-operator-stale":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"lights"},"ghost-operator-mask":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"lights"},"ghost-operator-timeline":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"lights"},"ghost-operator-duty":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"lights"},"ghost-operator-report":{"theme":"monitor","accent":"#e5c998","light":"#7f6a4b","wash":"#263d40","line":"#758e89","transition":"monitor","weather":"lights"},"last-server-1":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"last-server-2":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"last-server-3":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"last-server-4":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"last-server-5":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"last-server-6":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"lost-time-watch":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"lost-time-letter":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"lost-time-window":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"lost-time-return":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"midnight-error-1":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"midnight-error-2":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"midnight-error-3":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"midnight-error-4":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"mirror-hotel-arrivals":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"mirror-hotel-floor":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"mirror-hotel-echo":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"mirror-hotel-seventh":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"mirror-hotel-reconcile":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"nonexistent-home-returned-letter":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"nonexistent-home-postal-map":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"nonexistent-home-stamp":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"nonexistent-home-recipient":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"prophetic-machine-1":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"prophetic-machine-2":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"prophetic-machine-3":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"prophetic-machine-4":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"prophetic-machine-5":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"prophetic-machine-6":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"shadows"},"theatre-late-shadow":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"theatre-unsaid-line":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"theatre-shifting-wings":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"theatre-borrowed-role":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"theatre-final-light":{"theme":"archive","accent":"#e7c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"zero-floor-entry":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-floor-echo":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-floor-room":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-floor-lift":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-floor-register":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-floor-return":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"founding-quay":{"theme":"archive","accent":"#e6c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"founding-crossing":{"theme":"archive","accent":"#e6c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"founding-market":{"theme":"archive","accent":"#e6c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"founding-archive":{"theme":"archive","accent":"#e6c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"founding-charter":{"theme":"archive","accent":"#e6c7a2","light":"#785d3b","wash":"#322d24","line":"#78654e","transition":"paper","weather":"shadows"},"under-city-register":{"theme":"mystic-gate","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"under-city-street":{"theme":"mystic-gate","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"under-city-waterline":{"theme":"mystic-gate","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"under-city-square":{"theme":"mystic-gate","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"under-city-border":{"theme":"mystic-gate","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"tram-last-terminal":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"rain"},"tram-glass-ticket":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"rain"},"tram-midnight-record":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"rain"},"tram-last-line":{"theme":"street","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"door","weather":"rain"},"museum-shadowless-case":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"museum-living-catalog":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"museum-handless-clock":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"museum-viewing-portrait":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"museum-hall-beyond-frame":{"theme":"mystic-mirror","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"magic","weather":"magic"},"auction-black-preview":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"auction-double-label":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"auction-empty-vault":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"auction-disputed-owner":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"auction-final-hearing":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"closed-case-file":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"closed-case-trace":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"closed-case-witness":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"closed-case-review":{"theme":"archive","accent":"#e0abb6","light":"#734553","wash":"#3a2935","line":"#855b66","transition":"paper","weather":"shadows"},"zero-packet-missing-card":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-packet-blind-log":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-packet-extra-signature":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-packet-future-letter":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"zero-packet-quiet-publication":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-switchboard":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-transport":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-council":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-archive":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-newsroom":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"city-offline-return":{"theme":"monitor","accent":"#8de0d7","light":"#34736b","wash":"#193a3d","line":"#4d7d7b","transition":"monitor","weather":"lights"},"glass-institute-prism":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"monitor","weather":"lights"},"glass-institute-clock":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"monitor","weather":"lights"},"glass-institute-resonance":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"monitor","weather":"lights"},"glass-institute-map":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"monitor","weather":"lights"},"glass-institute-review":{"theme":"laboratory","accent":"#bbdbcf","light":"#4e746e","wash":"#253b39","line":"#59756e","transition":"monitor","weather":"lights"},
 'city-lost-departure':{theme:'street',accent:'#c6d9f1',light:'#435880',wash:'#263444',line:'#63768e',transition:'door',weather:'rain'},
 'cross-press-imprint':{theme:'press',accent:'#edcba1',light:'#80551b',wash:'#382d23',line:'#745a48',transition:'paper',weather:'shadows'},
 'cross-third-bell':{theme:'projection',accent:'#c8d5b4',light:'#4b6954',wash:'#2a372e',line:'#617263',transition:'monitor',weather:'shadows'},
 'hidden-ward-night-shift':{theme:'street',accent:'#c9dfdf',light:'#3c6870',wash:'#28383e',line:'#56767b',transition:'door',weather:'rain'},
 'hidden-ward-impossible-route':{theme:'street',accent:'#d6c4ee',light:'#654d8b',wash:'#362e48',line:'#74698d',transition:'fade',weather:'shadows'},
 'hidden-ward-threshold':{theme:'mystic-gate',accent:'#c9b9ff',light:'#62439b',wash:'#32284e',line:'#8072b7',transition:'magic',weather:'magic'},
 'mystic-living-script':{theme:'mystic-mirror',accent:'#cfbdfd',light:'#62439b',wash:'#32284e',line:'#8072b7',transition:'magic',weather:'magic'},
 'mystic-loop-vial':{theme:'mystic-clock',accent:'#a6e9e3',light:'#306f71',wash:'#253e4a',line:'#629eaa',transition:'magic',weather:'magic'},

 'mystic-mist-bell':{theme:'mystic-gate',accent:'#c9b9ff',light:'#62439b',wash:'#32284e',line:'#8072b7',transition:'magic',weather:'magic'},
 'mystic-mirror-ward':{theme:'mystic-mirror',accent:'#a6e9e3',light:'#306f71',wash:'#253e4a',line:'#629eaa',transition:'magic',weather:'magic'},
 'mystic-missing-hour':{theme:'mystic-clock',accent:'#f2d398',light:'#825b25',wash:'#42334b',line:'#9974bd',transition:'magic',weather:'magic'},

 'universe-silent-pier':{theme:'harbour',accent:'#ace6e1',light:'#276a70',wash:'#19393d',line:'#47676b',transition:'door',weather:'rain'},
 'universe-glass-room':{theme:'laboratory',accent:'#c9ece9',light:'#35676c',wash:'#25383f',line:'#58727a',transition:'monitor',weather:'lights'},
 'universe-last-edition':{theme:'press',accent:'#f2d3a9',light:'#80551b',wash:'#382d23',line:'#6f5541',transition:'paper',weather:'shadows'}
};
function context(){
 if(modern){const id=new URLSearchParams(location.search).get('case');return (window.GTNewCaseModules||[]).some(c=>c.id===id)?id:null;}
 const id=html.dataset.case||new URLSearchParams(location.hash.slice(1)).get('case');
 return Array.isArray(window.GTCaseData24)&&window.GTCaseData24.some(c=>c.id===id)?id:null;
}
function mode(){if(reduced.matches)return 'off';
 if(modern)return ['cinematic','light'].includes(html.dataset.gtncFx)?html.dataset.gtncFx:'off';
 try{const x=window.GTCinematic?.mode?.()||localStorage.getItem('gintoks-quest-cinematic-mode-v1')||'cinematic';return ['cinematic','light'].includes(x)?x:'off'}catch{return 'off'}
}
const profile=id=>{
 if(newUniverse[id])return newUniverse[id];
 const genre=root.dataset.v29Genre||'noir';
 if(id==='newyear')return {theme:'winter',transition:'door',weather:'snow'};
 if(/tram|city-|route|platform|harbour|panorama|hotel/.test(id))return {theme:'street',transition:'door',weather:'rain'};
 if(/digital|cyber/.test(id)||['science','digital','protocol'].includes(genre))return {theme:'monitor',transition:'monitor',weather:'lights'};
 if(/archive|postcard|letter|document|receipt/.test(id)||['archive','postal','press'].includes(genre))return {theme:'archive',transition:'paper',weather:'shadows'};
 if(/cinema|photo|signal/.test(id)||['cinema','corrupt'].includes(genre))return {theme:'projection',transition:'monitor',weather:'shadows'};
 if(/lab|forensic|sample|academy/.test(id)||['laboratory','academy','forensics'].includes(genre))return {theme:'laboratory',transition:'fade',weather:'lights'};
 return {theme:'noir',transition:'fade',weather:'shadows'};
};
function applyTheme(id){
 const p=profile(id);root.dataset.hqTheme=p.theme;root.dataset.hqWeather=p.weather;root.dataset.hqMotion=mode();
 if(newUniverse[id]){root.dataset.hqUniverse=id;for(const [k,v] of Object.entries({'--hq-universe-accent':p.accent,'--hq-universe-light':p.light,'--hq-universe-wash':p.wash,'--hq-universe-line':p.line}))root.style.setProperty(k,v);}
 else{delete root.dataset.hqUniverse;for(const k of ['--hq-universe-accent','--hq-universe-light','--hq-universe-wash','--hq-universe-line'])root.style.removeProperty(k)}
 return p;
}
function art(theme,wide=false){
 const svg=V('svg',{viewBox:wide?'0 0 640 160':'0 0 360 170',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true',focusable:'false',class:'hq-scene-svg'});
 // Entirely abstract scenery, not a reconstruction of actual evidence, locations or identities.
 const bg=(fill)=>S('rect',{x:0,y:0,width:640,height:170,fill});
 const g=V('g',{class:'hq-art-lines'});
 svg.append(bg('#192329'));
 if(['winter','street','harbour'].includes(theme)){
  svg.append(bg('#233743'),S('circle',{cx:285,cy:38,r:32,fill:'#98afb0',opacity:'.25'}));
  const skyline=V('g',{fill:'#17242e',stroke:'#607882','stroke-width':'.8'});
  for(let i=0;i<15;i++){const x=i*45-20,y=66+(i*29)%58;skyline.append(S('rect',{x,y,width:45,height:130-y,rx:1}));for(let j=y+10;j<123;j+=13)skyline.append(S('rect',{x:x+8,y:j,width:9,height:4,fill:'#dec4a2',opacity:(i+j)%3===0?'.7':'.23',stroke:'none'}))}
  svg.append(skyline);
  svg.append(S('path',{d:theme==='harbour'?'M0 130Q50 120 100 130T200 130T300 130T400 130T500 130T640 130V170H0Z':'M0 140L640 130V170H0Z',fill:'#15232a'}));
  svg.append(S('path',{d:'M0 149l640 -7M0 156l640 -7',stroke:'#78959a','stroke-width':1.2,opacity:.5}));
  if(theme==='winter')svg.append(S('path',{d:'M0 134L640 128',stroke:'#d7e8e5','stroke-width':5,opacity:.6}));
 }else if(['mystic-gate','mystic-mirror','mystic-clock'].includes(theme)){
  svg.append(bg('#15162d'),S('circle',{cx:320,cy:33,r:29,fill:'#b1bdff',opacity:'.22'}));
  for(let i=0;i<32;i++)svg.append(S('circle',{cx:(i*97+27)%640,cy:8+(i*29)%108,r:i%7===0?1.8:0.8,fill:i%3===0?'#ead9ac':'#cdc4ff',opacity:'.75'}));
  svg.append(S('path',{d:'M0 142Q80 125 160 138T320 139T480 137T640 142V170H0Z',fill:'#101427'}));
  if(theme==='mystic-gate'){
    for(let i=0;i<5;i++){const x=120+100*i;svg.append(S('path',{d:'M'+(x-18)+' 137V83Q'+x+' 39 '+(x+18)+' 83V137Z',fill:'#242640',stroke:'#9d94c8'}),S('circle',{cx:x,cy:95,r:8,fill:'#c8f4ec',opacity:'.65'}),S('circle',{cx:x,cy:95,r:16,fill:'none',stroke:'#b1ffe6','stroke-width':'.6',opacity:'.5'}))}
    svg.append(S('path',{d:'M256 140V75Q320 -12 384 75V140Z',fill:'#28264b',stroke:'#bba4ef','stroke-width':3}),S('path',{d:'M276 140V86Q320 24 364 86V140Z',fill:'#171b34',stroke:'#d7d1fd','stroke-width':1}),S('circle',{cx:320,cy:78,r:27,fill:'none',stroke:'#d9c6f4','stroke-width':1.4}),S('path',{d:'M320 58l14 20-14 20-14-20Z',fill:'#cfeee3',opacity:'.8'}));
  }else if(theme==='mystic-mirror'){
    for(let i=0;i<5;i++){const x=75+i*122;const mirror=V('g',{},[S('path',{d:'M'+(x-28)+' 142V55Q'+x+' 13 '+(x+28)+' 55V142Z',fill:'#302d60',stroke:'#c2b9fa','stroke-width':2}),S('path',{d:'M'+(x-17)+' 126l34-63m-30 70l25-46',stroke:'#c7fff0','stroke-width':1.5,opacity:'.5'})]);svg.append(mirror)}
    svg.append(S('path',{d:'M0 139L320 112 640 139M0 166l640-27M640 166L0 139',fill:'none',stroke:'#8f83ba',opacity:'.45'}),S('path',{d:'M315 38L325 67 315 95 305 67Z',fill:'#e5d7fd'}));
  }else{
    svg.append(S('path',{d:'M250 145V48L320 4 390 48V145Z',fill:'#2b2949',stroke:'#bfaaf0','stroke-width':2}),S('circle',{cx:320,cy:78,r:48,fill:'#17182c',stroke:'#dbc5ff','stroke-width':2}),S('circle',{cx:320,cy:78,r:39,fill:'none',stroke:'#90cfc7','stroke-width':'.8'}));
    for(let i=0;i<12;i++){const z=i*Math.PI/6;svg.append(S('line',{x1:320+Math.sin(z)*35,y1:78+Math.cos(z)*35,x2:320+Math.sin(z)*42,y2:78+Math.cos(z)*42,stroke:'#e9d8bd','stroke-width':2}))}
    svg.append(S('path',{d:'M320 43V78L343 95',stroke:'#f5e5bb','stroke-width':3,'stroke-linecap':'round',fill:'none'}),S('circle',{cx:320,cy:78,r:4,fill:'#fff1d2'}));
  }
  svg.append(S('path',{d:'M0 151Q90 130 180 153T350 150T520 148T640 157',fill:'none',stroke:'#aea4e0',opacity:'.35','stroke-width':12}));
 }else if(['monitor','projection','laboratory'].includes(theme)){
  svg.append(bg('#172a30'));
  for(let i=0;i<6;i++){const x=16+i*106;svg.append(S('rect',{x,y:22,width:86,height:82,rx:3,fill:'#152329',stroke:'#66878b'}),S('rect',{x:x+6,y:28,width:74,height:63,fill:'#284950',opacity:.8}));const d='M'+(x+10)+' 68l12 -7 11 8 12 -23 10 14 12 4 10 -16';svg.append(S('path',{d,stroke:'#b4e5cf','stroke-width':'1.4',fill:'none',opacity:.65}));}
  svg.append(S('path',{d:'M0 124H640V170H0Z',fill:'#1b282e'}),S('path',{d:'M0 127H640',stroke:'#8caaa3','stroke-width':2,opacity:.4}));
 }else if(['archive','press'].includes(theme)){
  svg.append(bg('#302c29'));
  for(let i=0;i<10;i++){let x=i*64;svg.append(S('rect',{x,y:15,width:60,height:125,fill:'#23272a',stroke:'#8d7561'}));for(let j=25;j<130;j+=26)svg.append(S('rect',{x:x+6,y:j,width:48,height:20,fill:'#5a4a3e',stroke:'#97826b','stroke-width':'.5'}),S('rect',{x:x+23,y:j+6,width:15,height:3,fill:'#cfbd9d'}))}
  svg.append(S('path',{d:'M0 142H640V170H0Z',fill:'#211e1a'}));
 }else{
  svg.append(bg('#282b31'),S('rect',{x:24,y:12,width:170,height:112,rx:4,fill:'#2e444a',stroke:'#718188','stroke-width':2}),S('path',{d:'M109 12v112M24 68h170',stroke:'#718188'}),S('rect',{x:256,y:24,width:80,height:119,rx:3,fill:'#1b2227',stroke:'#8c8780'}),S('circle',{cx:319,cy:87,r:3,fill:'#c8b08c'}),S('path',{d:'M0 137l640 -4v37H0Z',fill:'#202227'}));
 }
 svg.append(g);return svg
}
function atmosphere(host,p,animate){host.dataset.hqWeather=p.weather;host.dataset.hqMotion=animate?mode():'off';host.append(E('span','hq-weather-layer'));return host}
function makeShot(p,title,motif,fresh,kind='stage'){
 const fig=E('figure','hq-shot'+(kind==='intro'?' hq-intro-shot':' hq-stage-shot'));
 fig.dataset.hqTransition=motif;fig.dataset.hqFresh=fresh?'1':'0';fig.dataset.hqTheme=p.theme;
 const visual=E('div','hq-shot-visual');visual.setAttribute('aria-hidden','true');visual.append(art(p.theme,true));atmosphere(visual,p,true);visual.append(E('span','hq-transition-layer'));
 const cap=E('figcaption','hq-shot-caption');cap.append(E('span','hq-shot-meta',kind==='intro'?tr('Кадр вступления','Opening shot'):tr('Текущая сцена','Current scene')),E('strong','',title),E('small','',tr('Атмосферная иллюстрация · не улика','Atmospheric illustration · not evidence')));
 fig.append(visual,cap);return fig;
}
function introState(id,p){
 const old=root.querySelector('.q24-opening-content'),mod=root.querySelector('.gtnc-prologue-art');
 const host=old||mod?.parentElement;if(!host)return false;
 const title=host.querySelector('h1')?.textContent?.trim();if(!title)return true;
 const key=id+':'+(old?root.querySelector('[data-gt-prologue-step]')?.dataset.gtPrologueStep:mod.dataset.gtncPrologueStep)+':'+title;
 const fresh=key!==shotKey;shotKey=key;
 if(host.querySelector(':scope > .hq-intro-shot'))return true;
 const shot=makeShot(p,title,p.transition,fresh,'intro');
 // Existing modern prologue art is decorative; hide that element (not its text).
 if(mod){mod.classList.add('hq-original-art');mod.after(shot)}else{
  const titleEl=host.querySelector('h1');titleEl.after(shot);
 }
 return true
}
function stageState(id,p){
 const game=modern?root.querySelector('.gtnc-puzzle'):root.querySelector('.q24-game[data-phase=playing] .q24-stage-layout');
 if(!game)return;
 let host,title,index;
 if(modern){host=[...root.querySelectorAll(':scope > .gtnc-card')].find(x=>x.querySelector(':scope > h1.gtnc-title'));title=host?.querySelector('h1')?.textContent?.trim();index=root.querySelector('.gtnc-progress')?.value}
 else{host=root.querySelector('.q24-stage-head');title=host?.querySelector('h1')?.textContent?.trim();index=root.querySelector('.q24-progress')?.value}
 if(!host||!title)return;
 // The new open-room cases can change a visible location without changing stage.
 // Use only the active location label already rendered by the actual game.
 let room='',localProfile=p;
 if(modern&&id==='universe-silent-pier'){
  const loc=root.querySelector('.np-room[data-np-location]')?.dataset.npLocation;
  room=root.querySelector('.np-map [aria-current=location]')?.textContent?.trim()||'';
  if(loc){localProfile={...p,...(/pier/.test(loc)?{theme:'harbour',transition:'door',weather:'rain'}:/archive/.test(loc)?{theme:'archive',transition:'paper',weather:'shadows'}:/dispatch/.test(loc)?{theme:'monitor',transition:'monitor',weather:'lights'}:{theme:'noir',transition:'door',weather:'shadows'})}}
 }else if(modern&&id==='universe-glass-room'){
  room=root.querySelector('.gls-room-title')?.textContent?.trim()||'';
  const label=root.querySelector('.gls-nav [aria-current=location]')?.dataset.glsAction||root.querySelector('.gls-nav [aria-current=location]')?.textContent||'';
  if(room)localProfile={...p,...(/monitor|security|монитор/i.test(label)?{theme:'monitor',transition:'monitor',weather:'lights'}:/archive|архив/i.test(label)?{theme:'archive',transition:'paper',weather:'shadows'}:/lab|laborat|лаборатор/i.test(label)?{theme:'laboratory',transition:'fade',weather:'lights'}:{theme:'noir',transition:'door',weather:'shadows'})};
 }
 const key=id+':'+index+':'+title+':'+room, fresh=sceneKey!==key;
 const previous=host.parentElement?.querySelector(':scope > .hq-stage-shot')||host.querySelector(':scope > .hq-stage-shot');
 sceneKey=key;stageId=key;
 if(previous&&!fresh)return;if(previous)previous.remove();
 const shot=makeShot(localProfile,room?title+' · '+room:title,localProfile.transition,fresh);
 host.after(shot)
}
function live(el){return !!el&&el.isConnected&&!el.disabled&&!el.closest('[hidden],[inert]')&&el.getClientRects().length>0}
const direct=(sel)=>[...root.querySelectorAll(sel)].find(live);
const oldButtons=(kind)=>{
 const icon=kind==='phone'?'▤':'⌖';
 return [...root.querySelectorAll('.q24-evidence-card[data-action=open-evidence]')].filter(b=>live(b)&&b.querySelector('.q24-kind-icon')?.textContent?.trim()===icon)
};
const widgetSelector={phone:'.gtnc-puzzle :is(.pd-call,.pd-message,.living-call,.living-message,.gtnc-mail-stage,.gtnc-mail-grid,.gt-pd-mail,.nce-phone,.hq-modern-phone)',map:'.gtnc-puzzle :is(.gtnc-city-map,.gtpl-map,.q24-route,.np-map,.gls-nav,.hq-modern-map)'};
function targets(kind){
 if(kind==='desk')return [direct('.gt-journal-open')].filter(Boolean).map(el=>({el,click:true,label:tr('Блокнот','Notebook')}));
 if(kind==='board')return [direct('.gt-board-open')].filter(Boolean).map(el=>({el,click:true,label:tr('Следственная доска','Investigation board')}));
 if(kind==='folder')return [direct(modern?'.gtnc-puzzle':'.q24-evidence-list')||direct(modern?'.gtnc-history':'.q24-result')].filter(Boolean).map(el=>({el,click:false,label:tr('Материалы дела','Case materials')}));
 if(kind==='map'&&!modern){const list=oldButtons(kind).map(el=>({el,click:true,label:el.querySelector('strong')?.textContent||tr('Карта','Map')}));const route=direct('.q24-spatial:not(.q24-inspection)');if(route)list.push({el:route,click:false,label:tr('Карта маршрута','Route map')});return list}
 if(kind==='phone')return [direct('.qps-open')].filter(Boolean).map(el=>({el,click:true,label:tr('Телефон','Phone')}));
 const matches=[...root.querySelectorAll(widgetSelector[kind]||':not(*)')].filter(live),top=matches.filter(el=>!matches.some(parent=>parent!==el&&parent.contains(el)));
 return top.map((el,i)=>({el,click:false,label:kind==='phone'?tr('Текущий инструмент связи','Current communication tool')+(top.length>1?' '+(i+1):''):tr('Карта текущей сцены','Map of the current scene')+(top.length>1?' '+(i+1):'')}));
}
const objects=[
 ['desk','▤',tr('Стол','Desk'),tr('Блокнот следователя','Investigator notebook')],
 ['lamp','◐',tr('Лампа','Lamp'),tr('Изменить свет','Toggle light')],
 ['folder','▱',tr('Папка','Folder'),tr('Материалы текущего дела','Current case materials')],
 ['phone','▥',tr('Телефон','Phone'),tr('Доступные материалы связи','Available communication records')],
 ['map','⌖',tr('Карта','Map'),tr('Доступные карты и маршруты','Available maps and routes')],
 ['board','◇',tr('Доска','Board'),tr('Собранные связи и версии','Collected links and theories')]
];
function icon(kind){
 const svg=V('svg',{viewBox:'0 0 96 76','aria-hidden':'true',focusable:'false'});
 const path=(d,fill='none',stroke='#cbd3c7',w=1.5)=>S('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
 const rect=(x,y,w,h,fill='#28363a',stroke='#b9c9b9',rx=3)=>S('rect',{x,y,width:w,height:h,fill,stroke,rx,'stroke-width':1.5});
 if(kind==='desk'){svg.append(rect(12,37,72,17,'#614a36','#c8ae89'),path('M18 54v15m60-15v15M10 58h76','#332d27','#ad9274'),rect(24,18,42,18,'#d7c7a6','#a18e76',2),path('M29 24h28M29 29h22','none','#624f40'))}
 if(kind==='lamp'){svg.append(path('M48 22v40M29 65h38','none','#d5d3c4',3),path('M34 14h28l12 22H22Z','#a67b45','#dabd8f'),path('M40 36l-18 25h52L56 36Z','#efd49d35','#e0c58d66'),S('circle',{cx:48,cy:39,r:5,fill:'#ffecbd'}))}
 if(kind==='folder'){svg.append(path('M9 29V19h31l8 7h38v33H9Z','#6e5640','#c8b596',2),path('M14 31h77l-9 33H8Z','#ae895b','#d8c29b',2),path('M23 43h38M23 49h26','none','#6f563c'))}
 if(kind==='phone'){svg.append(rect(29,9,38,61,'#141e23','#c8d8d1',6),rect(35,16,26,43,'#294a49','#7c9a91',2),path('M39 22h15v11H39Z','#779b8c','#9dc6b6'),path('M44 38h14v11H44Z','#527d70','#88baaa'),S('circle',{cx:48,cy:64,r:2.5,fill:'#bac8be'}))}
 if(kind==='map'){svg.append(path('M9 23l24-10 29 10 25-10v46l-25 10-29-10-24 10Z','#a5b4a1','#e1e5d6',2),path('M33 13v46M62 23v46','none','#62786b'),path('M16 53l17-18 20 9 21-18','none','#42796d',3),S('circle',{cx:74,cy:26,r:4,fill:'#b66b4e'}))}
 if(kind==='board'){svg.append(rect(9,12,78,52,'#53463a','#c8b89a',3),rect(18,19,21,17,'#d7c8aa','#ab9c80',1),rect(58,23,20,16,'#c7c5ad','#8e9383',1),rect(36,43,23,15,'#afc1b6','#8a9b91',1),path('M28 27L69 31L48 51Z','none','#e1a696',2))}
 return svg
}
function leaveFor(target){
 if(!live(target.el)){hqStatus.textContent=tr('Инструмент пока недоступен.','The tool is not available yet.');return}
 skipReturn=true;dialog.close();if(target.click){target.el.click();return}
 const el=target.el;el.scrollIntoView({block:'start',behavior:'instant'});
 const focus=el.matches('button,input,select,a,textarea')?el:el.querySelector('button:not(:disabled),[tabindex="0"],input:not(:disabled),select:not(:disabled),a[href]');
 if(focus&&live(focus)){focus.focus({preventScroll:true});return}el.tabIndex=-1;el.focus({preventScroll:true});
}
function listTools(kind,items){
 const choices=dialogBody.querySelector('.hq-tool-choices');choices.replaceChildren();if(!items.length){hqStatus.textContent=tr('В текущей сцене нет этого инструмента.','This tool is not available in the current scene.');return}
 if(items.length===1){leaveFor(items[0]);return}
 choices.append(E('h3','',kind==='map'?tr('Выбери карту','Choose a map'):tr('Выбери материал связи','Choose a communication record')));
 for(const item of items){const b=E('button','hq-choice',item.label);b.type='button';b.addEventListener('click',()=>leaveFor(item));choices.append(b)}
 choices.scrollIntoView({block:'nearest',behavior:'instant'});choices.querySelector('button')?.focus({preventScroll:true})
}
function makeDialog(){
 dialog=E('dialog','hq-dialog');dialog.setAttribute('aria-labelledby','hq-title');const header=E('header','hq-dialog-header');const title=E('h2','',tr('Штаб расследования','Investigation HQ'));title.id='hq-title';
 const close=E('button','hq-close',tr('Закрыть ×','Close ×'));close.type='button';close.addEventListener('click',()=>dialog.close());header.append(title,close);dialogBody=E('div','hq-dialog-body');dialog.append(header,dialogBody);document.body.append(dialog);
 dialog.addEventListener('close',()=>{if(!skipReturn&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});skipReturn=false;returnFocus=null;dialogBody.replaceChildren()})
}
function openHQ(opener){
 const id=context();if(!id)return;const p=applyTheme(id);if(!dialog)makeDialog();if(dialog.open)return;
 returnFocus=opener;dialog.dataset.hqTheme=p.theme;dialog.dataset.hqMotion=mode();dialog.dataset.hqLamp=lamps.get(id)?'1':'0';
 // Only copy trusted CSS colors from the currently themed root.
 const cs=getComputedStyle(root);for(const k of ['--v29-accent-dark','--v29-accent-light','--v29-tint','--v29-line']){const v=cs.getPropertyValue(k).trim();if(/^#[a-f0-9]{6}$/i.test(v))dialog.style.setProperty(k,v);else dialog.style.removeProperty(k)}
 if(newUniverse[id])dialog.style.setProperty('--v29-accent-dark',p.accent)
 dialogBody.replaceChildren();const desc=E('p','hq-lead',tr('Это рабочее место, а не новый этап. Нажми предмет, чтобы открыть связанный инструмент. Декорации не содержат улик.','This is your workspace, not a new stage. Select an object to use an existing tool. The decorations contain no evidence.'));
 const scene=E('div','hq-workspace');scene.dataset.hqTheme=p.theme;const backdrop=E('div','hq-room-backdrop');backdrop.setAttribute('aria-hidden','true');backdrop.append(art(p.theme));atmosphere(backdrop,p,true);scene.append(backdrop);
 const grid=E('div','hq-objects');const choices=E('section','hq-tool-choices');hqStatus=E('p','hq-status');hqStatus.setAttribute('role','status');
 for(const [kind,glyph,label,sub] of objects){const usePhone=window.GTInvestigationJournal?.usesPhone(id);if((kind==='phone'&&!usePhone)||(kind==='desk'&&usePhone))continue;
  const tile=E('button','hq-object hq-object-'+kind);tile.type='button';tile.dataset.hqObject=kind;
  const available=kind==='lamp'||targets(kind).length>0;tile.disabled=!available;
  tile.append(icon(kind),E('strong','',label),E('small','',available?sub:tr('Пока недоступно','Not available yet')));
  if(kind==='lamp'){tile.setAttribute('aria-pressed',String(lamps.get(id)||false));}
  tile.addEventListener('click',()=>{choices.replaceChildren();if(kind==='lamp'){const on=!lamps.get(id);lamps.set(id,on);dialog.dataset.hqLamp=on?'1':'0';tile.setAttribute('aria-pressed',String(on));hqStatus.textContent=on?tr('Лампа включена. Это только оформление.','Lamp on. This affects visuals only.'):tr('Лампа выключена.','Lamp off.');return}
   listTools(kind,targets(kind));
  });
  grid.append(tile);
 }
 scene.append(grid);dialogBody.append(desc,scene,choices,hqStatus);dialog.showModal();dialog.querySelector('.hq-close').focus({preventScroll:true})
}
function mountButton(){
 const dock=root.querySelector('.gtj-dock');if(!dock)return;
 if(dock.querySelector('.hq-open'))return;
 const b=E('button','gtj-tool hq-open');b.type='button';b.setAttribute('aria-label',tr('Штаб расследования','Investigation HQ'));b.append(E('span','gtj-tool-icon','⌂'),E('span','gtj-tool-label',tr('Штаб','HQ')));b.addEventListener('click',()=>openHQ(b));dock.append(b);dock.classList.add('hq-dock');
}
function update(){scheduled=false;const id=context();
 if(!id){if(dialog?.open)dialog.close();delete root.dataset.hqTheme;delete root.dataset.hqUniverse;sceneKey=shotKey='';lastCase='';return;}
 if(lastCase!==id){if(dialog?.open)dialog.close();sceneKey=shotKey='';lastCase=id}
 const p=applyTheme(id);
 if(introState(id,p)){if(dialog?.open)dialog.close();return;}
 stageState(id,p);mountButton();
 if(dialog?.open&&(!root.querySelector('.gtj-dock')||!root.querySelector('.hq-open')))dialog.close();
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});window.addEventListener('hashchange',schedule);document.addEventListener('gtnc:render',schedule);reduced.addEventListener?.('change',()=>{root.dataset.hqMotion=mode();if(dialog?.open)dialog.dataset.hqMotion=mode();for(const el of root.querySelectorAll('.hq-shot-visual'))el.dataset.hqMotion=mode()});
update();
})();
