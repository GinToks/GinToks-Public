(()=>{'use strict';
/* Prose-only editorial add-on. Load after all v35 new case module scripts, before dossier player.
   Appends short narrative context to existing role prologues, never changes puzzles, source text,
   hints, answer logic, identifiers, save shape, summaries or endings. Stage beats are narrative,
   not additional evidence. No new facts or hypotheses are presented as verified observations. */
const L=(ru,en)=>({ru,en});
const roleBeats={
 'museum-shadowless-case':L('Лада не ждёт от тебя признания чуда. Для неё важнее, чтобы посетители могли смотреть на вещь без страха и без обмана.','Lada does not need you to believe in a miracle. She wants visitors to approach the object without fear or deception.'),
 'museum-living-catalog':L('Для хранительницы имя на карточке — обещание посетителю. Что бы ни происходило с буквами, это обещание нельзя превращать в догадку.','To a keeper, a name on a card is a promise to the visitor. Whatever the letters do, that promise cannot become a guess.'),
 'museum-handless-clock':L('Когда зал тих, особенно хочется найти красивое объяснение каждому пропуску. Тебе предстоит оставить место и для того, чего пока нельзя объяснить.','In the quiet hall, it is tempting to find an elegant explanation for every gap. Your task leaves room for what cannot yet be explained.'),
 'museum-viewing-portrait':L('Тимуру есть что терять: реставратор отвечает за рамку, но не за всё, что посетители рассказывают о портрете. Пусть его работу оценивают по предмету.','Timur has something at stake: a restorer answers for the frame, not every story visitors tell about the portrait. Let his work be judged by the object itself.'),
 'museum-hall-beyond-frame':L('Пять залов могут стать одной удивительной историей. Но Ладе нужен музей, в котором удивление не зависит от того, сколько легенд выдадут за истину.','Five halls can make one extraordinary story. But Lada wants a museum whose wonder does not depend on mistaking legends for truth.'),
 'under-city-register':L('Анне дорога даже неподписанная бумага: её нельзя назвать бесполезной, пока она не поняла, откуда та взялась.','To Anna, even an unsigned sheet matters: she cannot dismiss it before understanding where it came from.'),
 'under-city-street':L('Илья отвечает за доступный участок, не за чужие воспоминания о старой улице. Твоё заключение должно помочь ему сохранить её, не украшая прошлое.','Ilya is responsible for the accessible site, not other people’s memories of the old street. Your report should help preserve it without embellishing its past.'),
 'under-city-waterline':L('Утрата старых записей не даёт права заполнять пропуски красивой догадкой. Лада доверяет тебе именно потому, что ты можешь оставить вопрос открытым.','Lost records are no license to fill a gap with an elegant theory. Lada trusts you precisely because you can leave a question open.'),
 'under-city-square':L('Вера понимает, как посетителю хочется увидеть настоящий старый город. Ей предстоит исправить подпись, не лишая макет его исторического смысла.','Vera understands how much visitors want to see the real old city. She must correct the label without robbing the model of its historical meaning.'),
 'under-city-border':L('Граница притягивает воображение сильнее любой карты. Для Лады важнее сохранить возможность когда-нибудь вернуться к неизвестному, чем сегодня назвать его разгаданным.','A boundary pulls the imagination harder than any map. Lada would rather leave room to revisit the unknown than call it solved today.'),
 'city-offline-switchboard':L('Когда привычный экран молчит, люди начинают сомневаться и в работе тех, кто за ним стоит. Марк хочет не красивого доклада, а возможности объяснить им происходящее.','When a familiar screen goes silent, people begin doubting those behind it. Mark needs more than an impressive report: he needs to explain what happened.'),
 'city-offline-transport':L('Для Миры спор об экране — ещё и ответственность перед теми, кто ждёт коллекцию. Она не может позволить старой надписи заменить её собственные наблюдения.','For Mira, the disputed screen also means responsibility to those waiting for the collection. She cannot let an old display replace her own observations.'),
 'city-offline-council':L('Вера знает, что одно объявление способно изменить планы целой выставки. Ей нужно вернуться к документу, на который потом можно будет честно сослаться.','Vera knows a single notice can change an exhibition’s plans. She needs a document she can honestly cite later.'),
 'city-offline-archive':L('Для Анны тишина картотеки не пустота: в каждом листе есть чья-то работа. Тебе надо проверить, как отдельные записи сохранили свои границы.','To Anna, a quiet archive is not empty: each page holds someone’s work. Check how those independent records retain their boundaries.'),
 'city-offline-newsroom':L('Яна могла бы выиграть внимание красивым заголовком. Но потом ей пришлось бы смотреть в глаза людям, чью работу этот заголовок исказил.','Yana could win attention with a striking headline. Then she would have to face the people whose work it misrepresented.'),
 'city-offline-return':L('Все хотят вернуться к обычной жизни, и именно поэтому легко поторопиться с итогом. Марк ждёт от тебя ясности, которая выдержит первый неудобный вопрос.','Everyone wants normal life back, which makes it easy to rush the ending. Mark needs clarity that can withstand the first uncomfortable question.')
};
const stageBeats={
 'auction-disputed-owner':{'labels':L('Для Дарьи эта открытка — часть семейной памяти, а не только изображение лота. Отнесись к её рассказу бережно, не превращая память в доказательство права.','For Darya, the postcard is part of her family memory, not merely a lot image. Treat her account carefully without turning memory into proof of ownership.')},
 'closed-case-witness':{'witness-limits':L('Данила не попросили рассказать всё тогда, когда это могло изменить его жизнь. Теперь ему важно, чтобы даже его сомнения услышали без попытки сделать из них удобную версию.','Danil was not asked to tell his story when it might have changed his life. Now even his uncertainty deserves to be heard without shaping it into a convenient theory.')},
 'glass-institute-resonance':{'lab-1':L('Для Аси этот звук значит больше, чем график на экране. Именно поэтому ей нужно узнать, что можно подтвердить, а не что хочется услышать.','To Asya, the sound means more than a graph. That is exactly why she needs to establish what can be verified, rather than what she hopes to hear.')},
 'tram-last-terminal':{'chapter-1':L('На выставке люди хотят услышать историю последнего трамвая, а Элина не хочет вынести к ним красивую ошибку. Начни с немой строки в терминале.','Visitors want to hear the story of the last tram, but Elina does not want to greet them with an appealing mistake. Begin with the silent terminal entry.')}
};
function apply(){
for(const c of window.GTNewCaseModules||[]){
 const beat=roleBeats[c.id],scene=c.prologue?.[1];if(!beat||!scene||typeof scene.text?.ru!=='string'||typeof scene.text?.en!=='string')continue;
 // Preserve current factual text and require known generic opening, preventing duplicate append
 // if the author revises the role prose in a later release.
 if(!/^(Лада поручила|Марк ведёт)/u.test(scene.text.ru))continue;
 if(scene.text.ru.includes(beat.ru))continue;
 c.prologue=[...c.prologue];c.prologue[1]={...scene,text:{ru:scene.text.ru+'\n\n'+beat.ru,en:scene.text.en+'\n\n'+beat.en}};
}
const target={...(window.GTStageEditorial||{})};
for(const [id,beats]of Object.entries(stageBeats)){const c=(window.GTNewCaseModules||[]).find(x=>x.id===id);if(!c)continue;const existing={...(target[id]||{})};target[id]=existing;for(const [sid,v]of Object.entries(beats)){if(c.stages?.some(s=>s.id===sid)&&!existing[sid])existing[sid]=v}}
window.GTStageEditorial=target;
}
if(window.GTExpansionReady)Promise.resolve(window.GTExpansionReady).then(apply);else apply();
})();
