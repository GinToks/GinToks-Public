(()=>{'use strict';
/* Scoped fictional identity aliases. A name match is not a guilt claim or proof of identity.
   No biography, unrevealed facts or solution data are encoded here. */
const C=(id,ru,en,ruForms=[],enForms=[],gender='',fullRu='',fullEn='',fullForms=[],portraitKey='')=>({id,ru,en,forms:[...new Set([ru,en,...ruForms,...enForms,...fullForms,fullRu,fullEn].filter(Boolean))],fullRu,fullEn,fullForms:[...new Set([fullRu,fullEn,...fullForms].filter(Boolean))],gender,portraitKey:portraitKey||id});
const Person={
 foundingSofia:C('founding-sofia','Софья','Sofia',['Софьи','Софье','Софью','Софьей'],[],'f','Софья Русанова','Sofia Rusanova',['Софьи Русановой','Софье Русановой','Софью Русанову']),
 foundingMikhail:C('founding-mikhail','Михаил','Mikhail',['Михаила','Михаилу','Михаилом','Михаиле','Михалыч','Михалыча'],[],'m'),
 foundingMarya:C('founding-marya','Марья','Marya',['Марьи','Марье','Марью','Марьей'],[],'f'),
 foundingTamara:C('founding-tamara','Тамара','Tamara',['Тамары','Тамаре','Тамару','Тамарой'],[],'f'),
 foundingAglaya:C('founding-aglaya','Аглая','Aglaya',['Аглаи','Аглае','Аглаю','Аглаей'],[],'f'),
 foundingKirill:C('founding-kirill','Кирилл','Kirill',['Кирилла','Кириллу','Кириллом','Кирилле'],[],'m'),
 mark:C('bureau-mark','Марк','Mark',['Марка','Марку','Марком','Марке'],[],'m'),
 anna:C('bureau-anna','Анна','Anna',['Анны','Анне','Анну','Анной'],[],'f'),
 vera:C('city-exhibit-vera','Вера','Vera',['Веры','Вере','Веру','Верой'],[],'f'),
 ilya:C('under-city-ilya','Илья','Ilya',['Ильи','Илье','Илью','Ильёй','Ильей'],['Ilia'],'m'),
 lada:C('ward-lada','Лада','Lada',['Лады','Ладе','Ладу','Ладой'],[],'f'),
 tramElina:C('last-tram-elina','Элина','Elina',['Элины','Элине','Элину','Элиной'],[],'f'),
 tramRenata:C('last-tram-renata','Рената','Renata',['Ренаты','Ренате','Ренату','Ренатой'],[],'f'),
 tramDaniil:C('last-tram-daniil','Даниил','Daniil',['Даниила','Даниилу','Даниилом','Данииле'],[],'m'),
 tramNora:C('last-tram-nora','Нора','Nora',['Норы','Норе','Нору','Норой'],[],'f'),
 museumVera:C('museum-ordinary-vera','Вера','Vera',['Веры','Вере','Веру','Верой'],[],'f'),
 closedIrina:C('closed-case-irina-koval','Ирина','Irina',['Ирины','Ирине','Ирину','Ириной'],[],'f','Ирина Коваль','Irina Koval',['Ирины Коваль','Ирине Коваль','Ирину Коваль']),
 closedDanil:C('closed-case-danil-moroz','Данил','Danil',['Данила','Данилу','Данилом','Даниле'],[],'m','Данил Мороз','Danil Moroz',['Данила Мороза','Данилу Морозу','Данилом Морозом']),
 closedMarfa:C('closed-case-marfa','Марфа','Marfa',['Марфы','Марфе','Марфу','Марфой'],[],'f'),
 closedYegor:C('closed-case-yegor','Егор','Yegor',['Егора','Егору','Егором','Егоре'],['Egor'],'m'),
 closedVera:C('closed-case-vera','Вера','Vera',['Веры','Вере','Веру','Верой'],[],'f'),
 packetSofia:C('packet-operator-sofia','Софья','Sofia',['Софьи','Софье','Софью','Софьей','София','Софии','Софию','Софией'],['Sophia'],'f'),
 packetTimur:C('packet-custodian-timur','Тимур','Timur',['Тимура','Тимуру','Тимуром','Тимуре'],[],'m'),
 packetRoman:C('packet-editor-roman','Роман','Roman',['Романа','Роману','Романом','Романе'],[],'m'),
 packetYana:C('packet-editor-yana','Яна','Yana',['Яны','Яне','Яну','Яной'],[],'f'),
 offlineMira:C('offline-station-mira','Мира','Mira',['Миры','Мире','Миру','Мирой'],[],'f'),
 glassNelly:C('glass-institute-nelly','Нелли','Nelly',['Нелли'],['Nelli'],'f'),
 glassGleb:C('glass-institute-gleb','Глеб','Gleb',['Глеба','Глебу','Глебом','Глебе'],[],'m'),
 glassAsya:C('glass-institute-asya','Ася','Asya',['Аси','Асе','Асю','Асьей'],[],'f'),
 glassMarat:C('glass-institute-marat','Марат','Marat',['Марата','Марату','Маратом','Марате'],[],'m'),
 glassLidia:C('glass-institute-lidia','Лидия','Lidia',['Лидии','Лидию','Лидией'],['Lydia'],'f'),
 auctionMaya:C('auction-maya-orlova','Майя','Maya',['Майи','Майе','Майю','Майей'],[],'f','Майя Орлова','Maya Orlova',['Майи Орловой','Майе Орловой','Майю Орлову']),
 auctionAlina:C('auction-alina-weiss','Алина','Alina',['Алины','Алине','Алину','Алиной'],[],'f','Алина Вейс','Alina Weiss',['Алины Вейс','Алине Вейс','Алину Вейс']),
 auctionRoman:C('auction-roman-pletnev','Роман','Roman',['Романа','Роману','Романом'],[],'m','Роман Плетнёв','Roman Pletnev',['Романа Плетнёва','Роману Плетнёву','Роман Плетнев']),
 auctionDaria:C('auction-daria-sokolova','Дарья','Daria',['Дарьи','Дарье','Дарью','Дарьей'],['Darya'],'f','Дарья Соколова','Daria Sokolova',['Дарьи Соколовой','Дарье Соколовой','Дарью Соколову']),
 auctionElena:C('auction-elena-drozd','Елена','Elena',['Елены','Елене','Елену','Еленой'],[],'f','Елена Дрозд','Elena Drozd',['Елены Дрозд','Елене Дрозд']),
 auctionLev:C('auction-lev-korin','Лев','Lev',['Льва','Льву','Львом'],[],'m','Лев Корин','Lev Korin',['Льва Корина','Льву Корину']),
 auctionNina:C('auction-nina-listova','Нина','Nina',['Нины','Нине','Нину','Ниной'],[],'f','Нина Листова','Nina Listova',['Нины Листовой','Нине Листовой','Нину Листову']),
 dpRaisa:C('double-raisa-gorina','Раиса','Raisa',['Раисы','Раисе','Раису','Раисой'],[],'f','Раиса Горина','Raisa Gorina',['Раисы Гориной','Раисе Гориной','Раису Горину']),
 dpSedov:C('double-viktor-sedov','Седов','Sedov',['Седова','Седову','Седовым'],[],'m','Виктор Седов','Viktor Sedov',['Виктора Седова','Виктору Седову','Виктором Седовым']),
 dpSerov:C('double-viktor-serov','Серов','Serov',['Серова','Серову','Серовым'],[],'m','Виктор Серов','Viktor Serov',['Виктора Серова','Виктору Серову','Виктором Серовым']),
 dpLia:C('double-lia-martynova','Лия','Lia',['Лии','Лие','Лию','Лией'],[],'f','Лия Мартынова','Lia Martynova',['Лии Мартыновой','Лие Мартыновой','Лию Мартынову']),
 dpPen:C('double-lia-maya','Лиа Мая','Lia Maya',[],[],'f'),
 dpBoris:C('double-boris-lanin','Борис','Boris',['Бориса','Борису','Борисом'],[],'m','Борис Ланин','Boris Lanin',['Бориса Ланина','Борису Ланину']),
 dpDmitry:C('double-dmitry-levchenko','Дмитрий','Dmitry',['Дмитрия','Дмитрию','Дмитрием'],['Dmitri'],'m','Дмитрий Левченко','Dmitry Levchenko',['Дмитрия Левченко','Дмитрию Левченко']),
 dpSvetlana:C('double-svetlana-rozhina','Светлана','Svetlana',['Светланы','Светлане','Светлану','Светланой'],[],'f','Светлана Рожина','Svetlana Rozhina',['Светланы Рожиной','Светлане Рожиной','Светлану Рожину']),
 feSofia:C('edition-sofia-klenova','Софья','Sofia',['Софьи','Софье','Софью','Софьей'],[],'f','Софья Кленова','Sofia Klenova',['Софьи Кленовой','Софье Кленовой','Софью Кленову']),
 feMaria:C('edition-maria-snegireva','Мария','Maria',['Марии','Марие','Марию','Марией'],[],'f','Мария Снегирёва','Maria Snegireva',['Марии Снегирёвой','Марии Снегиревой','Марию Снегирёву','Мария Снегирева']),
 feYakov:C('edition-yakov-berest','Яков','Yakov',['Якова','Якову','Яковом'],[],'m','Яков Берест','Yakov Berest',['Якова Береста','Якову Бересту']),
 feAnton:C('edition-anton-reznik','Антон','Anton',['Антона','Антону','Антоном'],[],'m','Антон Резник','Anton Reznik',['Антона Резника','Антону Резнику']),
 feNikita:C('edition-nikita-varlamov','Никита','Nikita',['Никиты','Никите','Никиту','Никитой'],[],'m','Никита Варламов','Nikita Varlamov',['Никиты Варламова','Никите Варламову','Никиту Варламова'])
};
// Two distinct Viktors: a bare first name cannot identify either person.
for(const p of [Person.dpSedov,Person.dpSerov])p.forms=p.forms.filter(x=>x!=='Виктор'&&x!=='Viktor');
// A public pen name and confidential identity must not be joined without the explicit authorization source.
// Profiles remain independent entries in the player's reference; no hidden alias link is inferred.
const groups=[
 {ids:['founding-quay','founding-crossing','founding-market','founding-archive','founding-charter'],names:['foundingSofia','foundingMikhail','foundingMarya','foundingTamara','foundingAglaya','foundingKirill']},
 {ids:['under-city-register','under-city-street','under-city-waterline','under-city-square','under-city-border'],names:['mark','anna','vera','ilya','lada']},
 {ids:['tram-last-terminal','tram-glass-ticket','tram-midnight-record','tram-last-line'],names:['tramElina','tramRenata','tramDaniil','tramNora']},
 {ids:['museum-shadowless-case','museum-living-catalog','museum-handless-clock','museum-viewing-portrait','museum-hall-beyond-frame'],names:['lada','museumVera']},
 {ids:['auction-black-preview','auction-double-label','auction-empty-vault','auction-disputed-owner','auction-final-hearing'],names:['auctionMaya','auctionAlina','auctionRoman','auctionDaria','auctionElena','auctionLev','auctionNina']},
 {ids:['closed-case-file','closed-case-trace','closed-case-witness','closed-case-review'],names:['closedIrina','closedDanil','closedMarfa','closedYegor','closedVera']},
 {ids:['zero-packet-missing-card','zero-packet-blind-log','zero-packet-extra-signature','zero-packet-future-letter','zero-packet-quiet-publication'],names:['mark','packetSofia','packetTimur','packetRoman','packetYana']},
 {ids:['city-offline-switchboard','city-offline-transport','city-offline-council','city-offline-archive','city-offline-newsroom','city-offline-return'],names:['mark','anna','vera','offlineMira','packetSofia','packetTimur','packetYana']},
 {ids:['glass-institute-prism','glass-institute-clock','glass-institute-resonance','glass-institute-map','glass-institute-review'],names:['glassNelly','glassGleb','glassAsya','glassMarat','glassLidia']},
 {ids:['double-profile-notice','double-profile-split','double-profile-shift','double-profile-consent','double-profile-review'],names:['dpRaisa','dpSedov','dpSerov','dpLia','dpPen','dpBoris','dpDmitry','dpSvetlana']},
 {ids:['foreign-edition-proof','foreign-edition-draft','foreign-edition-quote','foreign-edition-route','foreign-edition-correction'],names:['feSofia','feMaria','feYakov','feAnton','feNikita']}
];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),match=(text,forms)=>{if(typeof text!=='string'||!forms?.length)return false;return new RegExp('(^|[^\\p{L}\\p{N}_])(?:'+forms.map(esc).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\p{N}_])','u').test(text)};
const forCase=id=>{const g=groups.find(a=>a.ids.includes(id));return g?g.names.map(k=>Person[k]):null};
const fullObserved=(p,sources)=>p.fullForms.length&&sources.some(s=>match(s.title,p.fullForms)||match(s.text,p.fullForms)||match(s.body,p.fullForms)||match(s.bodies?.ru,p.fullForms)||match(s.bodies?.en,p.fullForms));
const permission=(sources)=>sources.some(s=>(s.key==='finding:0:labels-consent'||s.sourceId==='0:labels-consent'||/Разрешение автора|author permission/iu.test(s.title||''))&&match(s.text||s.body||s.bodies?.ru||s.bodies?.en||'',Person.dpLia.fullForms)&&match(s.text||s.body||s.bodies?.ru||s.bodies?.en||'',Person.dpPen.forms));
const resolved=(id,sources)=>{const all=forCase(id);if(!all||!id.startsWith('double-profile-')||!permission(sources))return all;return all.filter(p=>p.id!==Person.dpPen.id).map(p=>p.id===Person.dpLia.id?{...p,forms:[...new Set([...p.forms,...Person.dpPen.forms])],displayPen:true}:p)};
const name=(p,lang,sources)=>p.displayPen?Person.dpPen[lang]:fullObserved(p,sources)?(lang==='ru'?p.fullRu:p.fullEn):p[lang];
window.GTScopedCast=Object.freeze({forCase,resolved,match,name,fullObserved});
})();
