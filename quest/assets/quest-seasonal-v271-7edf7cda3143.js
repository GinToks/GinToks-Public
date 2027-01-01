/* One editorial-controlled seasonal edition. No dates, timers or save mutations. */
(()=>{'use strict';
const ready=window.GTOfficialCatalogReady;if(!ready)return;
const lang=document.documentElement.lang==='en'?'en':'ru',ru=lang==='ru',t=(a,b)=>ru?a:b;
function E(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function masthead(){const top=E('div','gt-season-masthead');top.append(E('span','gt-season-edition','SPECIAL EDITION'),E('span','gt-season-kicker',t('НОВОГОДНИЙ ВЫПУСК','NEW YEAR EDITION')));return top}
function art(){const n=E('div','gt-season-art');n.setAttribute('aria-hidden','true');n.append(E('span','gt-season-star','✦'),E('span','gt-season-flake gt-season-flake-a','❄'),E('span','gt-season-flake gt-season-flake-b','❄'),E('span','gt-season-orbit'),E('span','gt-season-orbit gt-season-orbit-b'));return n}
function markStatus(host,active){let status=host.querySelector(':scope > .gt-season-status');if(!status){status=E('span','gt-season-status');host.append(status)}status.textContent=active?t('Сезонное событие · ограниченный период','Seasonal event · limited period'):t('Сезонное событие · сейчас скрыто','Seasonal event · currently hidden');status.dataset.active=active?'true':'false'}
function decorateCard(card,type,active){if(!card||!active||card.dataset.gtSeasonEdition)return;card.dataset.gtSeasonEdition='newyear';card.dataset.gtSeasonPlacement=type;
 if(type==='discover'){const visual=card.querySelector('.qd-card-art'),body=card.querySelector('.qd-card-body');if(!visual||!body)return;visual.append(art());visual.prepend(masthead());markStatus(visual,true)}
 else{const visual=E('div','gt-season-banner');visual.append(masthead(),art());markStatus(visual,true);card.prepend(visual)}
}
function decorateDossier(root,active){const hero=root.querySelector(':scope > .q24-hero[data-gt-cine-genre="magic"]');if(hero&&!hero.dataset.gtSeasonEdition){hero.dataset.gtSeasonEdition='newyear';hero.dataset.gtSeasonPlacement='dossier';const grid=hero.querySelector('.q24-hero-grid'),banner=E('div','gt-season-banner');banner.append(masthead(),art());markStatus(banner,active);(grid||hero.firstElementChild)?.before(banner)}
 const game=root.querySelector('.q24-game[data-case-id="newyear"]');if(game&&!game.dataset.gtSeasonEdition){game.dataset.gtSeasonEdition='newyear';game.dataset.gtSeasonPlacement='game';const line=E('div','gt-season-game-label');line.append(E('span','gt-season-edition','SPECIAL EDITION'),E('span','gt-season-kicker',t('НОВОГОДНИЙ ВЫПУСК','NEW YEAR EDITION')));game.prepend(line)}
}
ready.then(cfg=>{let pending=false;const apply=()=>{pending=false;const active=cfg.active('newyear');
 const c=document.querySelector('.q24-case-card[data-case-id="newyear"]');decorateCard(c,'cases',active);
 decorateCard(document.querySelector('.qd-card[data-discover-id="case-newyear"]'),'discover',active);
 decorateCard(document.querySelector('.gtq-feature-card[data-feature="newyear"]:not([hidden])'),'hub',active);
 const root=document.getElementById('quest-root');if(root&&(root.dataset.cinematicCase==='newyear'||root.querySelector('.q24-game[data-case-id="newyear"]')))decorateDossier(root,active);
 };
 apply();const observer=new MutationObserver(records=>{if(pending||!records.some(r=>r.type==='childList'&&r.addedNodes.length))return;pending=true;queueMicrotask(apply)});
 observer.observe(document.body,{childList:true,subtree:true});});
})();
