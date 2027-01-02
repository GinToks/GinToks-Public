(()=>{'use strict';
/* Composes the v35 scoped cast API. Only identities and grammatical aliases are stored;
   no role summaries, biographies, facts, outcomes or hidden affiliations enter this registry.
   The people and city-canon engines still reveal only literal names in already observed sources. */
const base=window.GTScopedCast;if(!base?.forCase||!base?.resolved||!base?.match||!base?.name)return;
const hash=x=>{let h=2166136261;for(const c of x)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const sig=(key,gender)=>{const h=hash(key);return [h%6,(h>>>3)%5,(h>>>7)%4,(h>>>11)%3,((h>>>15)%6+h%6)%6,(h>>>19)%3,gender==='f'?0:(h>>>23)%2,h%5].join(':')};
const used=new Set(),baseIds=['founding-quay','under-city-register','tram-last-terminal','museum-shadowless-case','auction-black-preview','closed-case-file','zero-packet-missing-card','city-offline-switchboard','glass-institute-prism','double-profile-notice','foreign-edition-proof'];
const existing=new Map();for(const id of baseIds)for(const p of base.forCase(id)||[]){existing.set(p.id,p);used.add(sig(p.portraitKey,p.gender))}
function C(id,ru,en,ruForms=[],enForms=[],gender='',fullRu='',fullEn='',fullForms=[]){let portraitKey=id,n=0;while(used.has(sig(portraitKey,gender)))portraitKey=id+'-portrait-'+(++n);used.add(sig(portraitKey,gender));return Object.freeze({id,ru,en,forms:Object.freeze([...new Set([ru,en,...ruForms,...enForms,fullRu,fullEn,...fullForms].filter(Boolean))]),fullRu,fullEn,fullForms:Object.freeze([...new Set([fullRu,fullEn,...fullForms].filter(Boolean))]),gender,portraitKey})}
const U=id=>existing.get(id);
const P={
 mark:U('bureau-mark'),anna:U('bureau-anna'),vera:U('city-exhibit-vera'),museumVera:U('museum-ordinary-vera'),lada:U('ward-lada'),ilya:U('under-city-ilya'),packetSofia:U('packet-operator-sofia'),packetYana:U('packet-editor-yana'),mira:U('offline-station-mira'),
 hotelMila:C('mirror-hotel-mila','Мила','Mila',['Милы','Миле','Милу','Милой'],[],'f'),
 hotelLeonid:C('mirror-hotel-leonid','Леонид','Leonid',['Леонида','Леониду','Леонидом','Леониде'],[],'m'),
 dreamNora:C('dream-archive-nora','Нора','Nora',['Норы','Норе','Нору','Норой'],[],'f'),
 dreamYana:C('dream-archive-yana','Яна','Yana',['Яны','Яне','Яну','Яной'],[],'f'),
 shopSavva:C('lost-time-savva','Савва','Savva',['Саввы','Савве','Савву','Саввой'],[],'m'),
 shopPolina:C('lost-time-polina','Полина','Polina',['Полины','Полине','Полину','Полиной'],[],'f'),
 shopArtem:C('lost-time-artem-sedov','Артём','Artem',['Артёма','Артёму','Артёмом','Артёме','Артем','Артема','Артему','Артемом','Артеме'],[],'m','Артём Седов','Artem Sedov',['Артёма Седова','Артёму Седову','Артёмом Седовым','Артем Седов','Артема Седова','Артему Седову']),
 shopMarina:C('lost-time-marina','Марина','Marina',['Марины','Марине','Марину','Мариной'],[],'f'),
 theatreAda:C('shadow-theatre-ada','Ада','Ada',['Ады','Аде','Аду','Адой'],[],'f'),
 theatreEmil:C('shadow-theatre-emil','Эмиль','Emil',['Эмиля','Эмилю','Эмилем','Эмиле'],[],'m'),
 theatreSelma:C('shadow-theatre-selma','Сельма','Selma',['Сельмы','Сельме','Сельму','Сельмой'],[],'f'),
 theatreNestor:C('shadow-theatre-nestor','Нестор','Nestor',['Нестора','Нестору','Нестором','Несторе'],[],'m'),
 theatreRina:C('shadow-theatre-rina','Рина','Rina',['Рины','Рине','Рину','Риной'],[],'f'),
 theatreLucas:C('shadow-theatre-lucas','Лукас','Lucas',['Лукаса','Лукасу','Лукасом','Лукасе'],[],'m'),
 homeNestor:C('post-address-nestor','Нестор','Nestor',['Нестора','Нестору','Нестором','Несторе'],[],'m'),
 seasonOleg:C('fourth-season-oleg','Олег','Oleg',['Олега','Олегу','Олегом','Олеге'],[],'m'),
 seasonMarta:C('fourth-season-marta','Марта','Marta',['Марты','Марте','Марту','Мартой'],[],'f'),
 midnightMilena:C('midnight-milena','Милена','Milena',['Милены','Милене','Милену','Миленой'],[],'f'),
 midnightSemyon:C('midnight-semyon','Семён','Semyon',['Семёна','Семёну','Семёном','Семёне','Семен','Семена','Семену','Семеном','Семене'],['Semen'],'m'),
 midnightAda:C('midnight-ada','Ада','Ada',['Ады','Аде','Аду','Адой'],[],'f'),
 midnightMaya:C('midnight-maya','Майя','Maya',['Майи','Майе','Майю','Майей'],[],'f'),
 midnightYana:C('midnight-yana','Яна','Yana',['Яны','Яне','Яну','Яной'],[],'f'),
 midnightYesenia:C('midnight-yesenia','Есения','Yesenia',['Есении','Есению','Есенией'],['Esenia'],'f'),
 serverLeon:C('last-server-leon','Леон','Leon',['Леона','Леону','Леоном','Леоне'],[],'m'),
 serverNestor:C('last-server-nestor','Нестор','Nestor',['Нестора','Нестору','Нестором','Несторе'],[],'m'),
 serverAlbina:C('last-server-albina','Альбина','Albina',['Альбины','Альбине','Альбину','Альбиной'],[],'f'),
 serverWanda:C('last-server-wanda','Ванда','Wanda',['Ванды','Ванде','Ванду','Вандой'],[],'f'),
 serverLaura:C('last-server-laura','Лора','Laura',['Лоры','Лоре','Лору','Лорой'],[],'f'),
 serverYuri:C('last-server-yuri','Юрий','Yuri',['Юрия','Юрию','Юрием','Юрии'],['Yury'],'m'),
 alarmLina:C('false-alarm-lina','Лина','Lina',['Лины','Лине','Лину','Линой'],[],'f'),
 propheticFaina:C('prophetic-faina','Фаина','Faina',['Фаины','Фаине','Фаину','Фаиной'],[],'f'),
 propheticRosa:C('prophetic-rosa','Роза','Rosa',['Розы','Розе','Розу','Розой'],[],'f'),
 propheticTamir:C('prophetic-tamir','Тамир','Tamir',['Тамира','Тамиру','Тамиром','Тамире'],[],'m'),
 propheticSabina:C('prophetic-sabina','Сабина','Sabina',['Сабины','Сабине','Сабину','Сабиной'],[],'f'),
 propheticKira:C('prophetic-kira','Кира','Kira',['Киры','Кире','Киру','Кирой'],[],'f'),
 propheticPhilip:C('prophetic-philip','Филипп','Philip',['Филиппа','Филиппу','Филиппом','Филиппе'],['Philipp'],'m'),
 propheticArtur:C('prophetic-artur','Артур','Artur',['Артура','Артуру','Артуром','Артуре'],['Arthur'],'m'),
 radioInga:C('dead-radio-inga','Инга','Inga',['Инги','Инге','Ингу','Ингой'],[],'f'),
 radioZoya:C('dead-radio-zoya','Зоя','Zoya',['Зои','Зое','Зою','Зоей'],[],'f'),
 radioRaf:C('dead-radio-raf','Раф','Raf',['Рафа','Рафу','Рафом','Рафе'],[],'m'),
 radioArsen:C('dead-radio-arsen','Арсен','Arsen',['Арсена','Арсену','Арсеном','Арсене'],[],'m'),
 radioLazar:C('dead-radio-lazar','Лазарь','Lazar',['Лазаря','Лазарю','Лазарем','Лазаре'],[],'m'),
 radioValentin:C('dead-radio-valentin','Валентин','Valentin',['Валентина','Валентину','Валентином','Валентине'],[],'m'),
 radioEmma:C('dead-radio-emma','Эмма','Emma',['Эммы','Эмме','Эмму','Эммой'],[],'f')
};
const map=new Map();
const add=(ids,names)=>{for(const id of ids){const people=names.map(k=>P[k]).filter(Boolean);if(new Set(people.map(p=>p.id)).size!==people.length)throw Error('duplicate scoped identity');map.set(id,Object.freeze(people))}};
const range=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+'-'+(i+1));
// Shared identities are reused only when the author establishes continuity. Namesakes remain scoped separately.
add(['mirror-hotel-arrivals','mirror-hotel-floor','mirror-hotel-echo','mirror-hotel-seventh','mirror-hotel-reconcile'],['hotelMila','hotelLeonid','lada','anna']);
add(['dream-thief-visit','dream-thief-garden','dream-thief-voice','dream-thief-fragments','dream-thief-return'],['hotelLeonid','dreamNora','dreamYana','lada']);
add(['lost-time-watch','lost-time-letter','lost-time-window','lost-time-return'],['shopSavva','shopPolina','shopArtem','shopMarina','anna','lada']);
add(['theatre-late-shadow','theatre-unsaid-line','theatre-shifting-wings','theatre-borrowed-role','theatre-final-light'],['theatreAda','theatreEmil','theatreSelma','theatreNestor','theatreRina','theatreLucas','lada']);
add(['nonexistent-home-returned-letter','nonexistent-home-postal-map','nonexistent-home-stamp','nonexistent-home-recipient'],['mark','lada','anna','homeNestor']);
add(['season-snow-courtyard','season-rain-letter','season-summer-bridge','season-leafless-autumn','season-fourth-register'],['seasonOleg','seasonMarta','ilya','museumVera','anna','lada']);
add(range('midnight-error',4),['midnightMilena','midnightSemyon','midnightAda','midnightMaya','midnightYana','midnightYesenia']);
add(range('last-server',6),['serverLeon','serverNestor','serverAlbina','serverWanda','serverLaura','serverYuri']);
add(['false-alarm-first-notice','false-alarm-drill-log','false-alarm-cross-check','false-alarm-public-copy','false-alarm-correction'],['mark','packetSofia','anna','vera','mira','packetYana','alarmLina']);
add(range('prophetic-machine',6),['propheticFaina','propheticRosa','propheticTamir','propheticSabina','propheticKira','propheticPhilip','propheticArtur']);
add(['spell-live-glyph','spell-echo-map','spell-misaligned-seal','spell-repeated-signal','spell-silent-protocol'],['lada','packetSofia','vera','mark']);
add(range('radio-dead-city',5),['radioInga','radioZoya','radioRaf','radioArsen','radioLazar','radioValentin','radioEmma']);
P.zeroAlina=C('zero-floor-alina','Алина','Alina',['Алины','Алине','Алину','Алиной'],[],'f');
P.zeroStanislav=C('zero-floor-stanislav','Станислав','Stanislav',['Станислава','Станиславу','Станиславом','Станиславе'],[],'m');
add(['zero-floor-entry','zero-floor-echo','zero-floor-room','zero-floor-lift','zero-floor-register','zero-floor-return'],['zeroAlina','zeroStanislav','vera','lada','mark','packetSofia']);
P.ghostNadya=C('ghost-operator-nadya','Надя','Nadya',['Нади','Наде','Надю','Надей'],[],'f');
P.ghostRuslan=C('ghost-operator-ruslan','Руслан','Ruslan',['Руслана','Руслану','Русланом','Руслане'],[],'m');
P.ghostEmil=C('ghost-operator-emil','Эмиль','Emil',['Эмиля','Эмилю','Эмилем','Эмиле'],[],'m');
add(['ghost-operator-stale','ghost-operator-mask','ghost-operator-timeline','ghost-operator-duty','ghost-operator-report'],['ghostNadya','ghostRuslan','ghostEmil','mark','packetSofia']);
const forCase=id=>map.has(id)?map.get(id):base.forCase(id);
const resolved=(id,sources)=>map.has(id)?map.get(id):base.resolved(id,sources);
const name=(p,lang,sources)=>base.name(p,lang,sources);
window.GTScopedCast=Object.freeze({forCase,resolved,match:base.match,name,fullObserved:base.fullObserved});
})();
