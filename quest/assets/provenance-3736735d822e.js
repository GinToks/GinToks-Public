/* Source provenance is descriptive, never an indicator of guilt or an answer hint. */
(()=>{'use strict';const ru=document.documentElement.lang==='ru',tr=(r,e)=>ru?r:e;
const types=Object.freeze({
 interview:['Устные показания','Spoken testimony','Слова свидетеля: сверяй с независимыми материалами.','A witness account: compare it with independent material.'],
 chat:['Переписка','Correspondence','Сообщение фиксирует слова отправителя, не обязательно сами события.','A message records the sender’s words, not necessarily the events.'],
 memo:['Письменная записка','Written memo','Автор и обстоятельства записи важны.','The author and circumstances of the note matter.'],
 note:['Личная запись','Personal note','Записанное утверждение ещё не подтверждено другим источником.','A written claim is not yet independently corroborated.'],
 log:['Запись журнала','Log record','Учитывай назначение журнала и возможную разницу отметок времени.','Consider what the log records and possible timestamp differences.'],
 ledger:['Реестр / учёт','Register / ledger','Сопоставь запись с первичными материалами.','Compare the entry with primary evidence.'],
 camera:['Материалы наблюдения','Surveillance material','Кадр отражает только видимое в его пределах.','A frame shows only what is in view.'],
 map:['Карта / схема','Map / plan','Схема показывает указанное место и маршрут, а не факт перемещения.','The diagram shows the indicated place and route, not proof of movement.'],
 web:['Веб-материал','Web material','Проверь, откуда получена информация.','Consider where the information originated.'],
 object:['Предмет / осмотр','Object / inspection','Отделяй наблюдаемые признаки от их интерпретации.','Separate observed features from their interpretation.'],
 document:['Документ','Document','Содержание документа нужно сопоставить с другими материалами.','Compare the document’s contents with other sources.'],
 observation:['Наблюдение','Observation','Записано то, что было исследовано; вывод требует сопоставления.','Records what was examined; conclusions require comparison.'],
 rumor:['Слух / пересказ','Rumor / second-hand account','Это пересказ. Не принимай его за установленный факт.','This is a second-hand account, not an established fact.'],
 finding:['Зафиксированная находка','Recorded finding','Источник — открытый материал отмеченного этапа.','Source: opened material from the indicated stage.']
});
const kind=k=>Object.hasOwn(types,k)?k:'finding',label=k=>types[kind(k)][ru?0:1],explain=k=>types[kind(k)][ru?2:3];
function item(k){const d=document.createElement('details');d.className='q33-provenance';const s=document.createElement('summary');s.textContent=tr('Источник: ','Source: ')+label(k);const p=document.createElement('p');p.textContent=explain(k);d.append(s,p);return d}
window.GTProvenance=Object.freeze({kind,label,explain,item});
})();
