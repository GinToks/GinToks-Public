(()=>{'use strict';
const prose={
  "archive-lunar-map": {
    "ru": "В Портовой обсерватории уже расставили свет к выставке. На опоре для «Лунной гавани» M-27 ничего нет. Кто-то видел монтажника с коробкой, и этого оказалось достаточно, чтобы по залу пошли разговоры. Тебе передают повреждённый снимок и несколько записей, которые не складываются в одну историю. Прежде чем назвать имя, придётся понять, куда вообще разрешалось отправить карту.",
    "en": "The Port Observatory has set the lights for its exhibition. The mount reserved for Lunar Harbor M-27 is empty. Someone saw an installer carrying a box, and that was enough to start the gossip. You receive a damaged photograph and records that do not quite tell the same story. Before naming anyone, establish where the map was actually authorized to go."
  },
  "panorama-night-relief": {
    "ru": "В Музее тишины даже шаги по галерее звучат неуместно. На постаменте, готовом к утренней выставке, осталась пустота. Дежурный помнит рельеф на месте в начале смены. Он говорит уверенно; журнал пока закрыт. В твоём распоряжении комнаты, два ракурса камер и контрольные листы. Пройдись по залу, словно только что вошёл туда впервые.",
    "en": "Even footsteps feel intrusive in the Museum of Silence. The pedestal prepared for the morning exhibition stands empty. The attendant remembers the relief being there at the start of the shift. He sounds certain; the ledger is still closed. You have the rooms, two camera angles and the inspection sheets. Look around as if you had just arrived."
  },
  "deduction-borrowed-voice": {
    "ru": "До открытия «Резонанса» восемнадцать минут. В 19:42 на контрольном экране вместо аннотации проступает имя сотрудника, а звуковой отпечаток не совпадает с оригиналом. В зале уже шепчутся о краже. Хранитель же всё ещё держит журнал открытым: он не успел дочитать его. Три человека помнят этот вечер по-разному. На твоём столе шесть материалов; спешить с обвинением пока рано.",
    "en": "Eighteen minutes until Resonance opens. At 19:42 the control display replaces the recording's annotation with an employee's name, and its sound signature no longer matches the original. Someone in the gallery whispers that it was stolen. The custodian still has the ledger open; he hasn't finished reading it. Three people remember the evening differently. Six records lie on your desk. There is no need to accuse anyone yet."
  },
  "digital-museum-archive": {
    "ru": "В «Северном окне» до открытия выставки всё выглядело готовым. Теперь на экране зияют шесть пробелов, оставшиеся подписи стоят не на своих местах. Сотрудники ждут объяснения, которого пока нет. Тебя интересует не красивый экран, а то, что произошло с его содержимым. Для этого сохранились три архивные копии, карточки контроля и журнал событий. Это локальная вымышленная экспертиза.",
    "en": "The Northern Window exhibition looked ready to open. Now six cards are missing from the display and the remaining labels appear in the wrong places. Staff are waiting for an explanation nobody has yet. You are interested in what happened to the content, not merely restoring a pretty screen. Three archive copies, control records and an event log remain. This is a local fictional examination."
  },
  "living-watercolor": {
    "ru": "Перед вечерней проверкой в «Северном береге» обнаруживают, что на месте подлинника «Прилив» стоит учебная копия. Кто-то решил переставить картины, но неясно, о каком перемещении вообще идёт речь. Возьми телефон: люди, которые сегодня работали с акварелью, могут помнить то, чего нет в бумагах. Их уверенность ещё не означает, что они правы.",
    "en": "Before the evening inspection at North Shore, staff find a study copy in place of the original watercolor Tide. Someone moved a picture, though it's not clear which movement anybody means. Pick up the phone: the people who worked with the watercolor may remember details the records omit. Their confidence does not make them right."
  },
  "team-greenhouse": {
    "ru": "Стекло оранжереи запотело. Вечерняя смена смотрит на отчёт климатической станции: показания расходятся. Один человек не успеет внимательно разобрать всё сразу. Вы работаете парой: один изучает приборы, другой журнал. Передавайте устройство друг другу и сравните, что удалось установить независимо.",
    "en": "Condensation coats the greenhouse glass. The evening shift is staring at a climate report whose readings disagree. One person cannot examine everything carefully at once. Work as a pair: one studies the instruments, the other the log. Pass the device back and forth and compare your independently established findings."
  },
  "forensics-glass-mark": {
    "ru": "За стеклом витрины ничего нет. Вчера хранитель проверял факсимиле A-14; сегодня в журнале нет внятного ответа, где оно. Нить зацепилась за боковую ленту, одна строка ведомости зачёркнута. В этой лаборатории тебе дадут возможность посмотреть на незаметную деталь ближе, не испортив материал. Приборы здесь вымышленные, но к наблюдениям отнесись всерьёз.",
    "en": "There is nothing behind the display glass. Yesterday the custodian checked facsimile A-14; today the transfer ledger has no clear answer about its whereabouts. A thread caught on the side strip, and one line of the inventory was crossed out. In this lab you can examine small details without disturbing the material. The instruments are fictional; take your observations seriously."
  },
  "corrupt-double-shadow": {
    "ru": "В «Косом луче» посетители подняли головы к звёздному небу. Сначала исчезла музыка. Потом погас и купол. Дежурный связывает два происшествия; архивная копия его журнала повреждена. Если восстановить цифровые фрагменты, возможно, станет понятнее, чем именно закончился вечерний сеанс. Все записи вымышлены.",
    "en": "Visitors at the Oblique Ray planetarium looked up at the stars. First the music disappeared. Then the dome went dark. The attendant connects the incidents, but his archive copy is damaged. Reconstruct the digital fragments and see what they can establish about that evening. All records are fictional."
  },
  "choices-two-notices": {
    "ru": "В 18:07 у закрытой рамы «Северного окна» уже толпятся посетители. На объявлении: «N-17 снято с показа». Кто-то прочитал это как признание пропажи, и слух пошёл дальше. Нина, Роман, Олег и Саша по-разному относятся к предстоящей проверке. У тебя шесть кредитов; реши, какие разговоры и документы стоят этого времени. Твой выбор оставит свой след в деле, но не лишит возможности разобраться.",
    "en": "At 18:07 visitors are gathering around a closed frame at Northern Window. The notice reads: “N-17 withdrawn from display.” Someone takes it as an admission that the work is missing, and the rumor spreads. Nina, Roman, Oleg and Sasha have different feelings about the coming inquiry. You have six investigation credits. Decide which conversations and records deserve that time. Your choices will shape the case without making it unsolvable."
  },
  "city-silent-bell": {
    "ru": "В Северной пристани в 19:00 люди на площади ждут торжественного сигнала. Никакого звона. Странно слышать, как обыкновенный городской шум заполняет эту паузу. Комиссии нужен ответ, а не удобное имя для обвинения. Ты уже знаешь, чем закончился вечер; теперь пройди по его следам в обратную сторону.",
    "en": "At 19:00 people on North Quay's square wait for the ceremonial signal. No bell. It feels odd to hear ordinary city noise fill the silence. The commission needs an explanation, not a convenient name to blame. You know how the evening ended; now follow its traces backwards."
  },
  "city-empty-platform": {
    "ru": "На вокзале Северной пристани посетители «Городских эскизов» сверяются со старой афишей. 17:00, платформа №4 пуста. Неужели коллекция исчезла? Муниципальная комиссия вновь обращается к тебе после дела о городском сигнале. Пройдись по маршрутам и выясни, что на самом деле произошло с выставкой.",
    "en": "At North Quay station, visitors to City Sketches check an old poster. 17:00, platform four is empty. Has the collection vanished? The municipal commission calls you again after the city-signal inquiry. Follow the routes and find out what happened to the exhibition."
  },
  "practice-digital-mail": {
    "ru": "В монтажной радиоточки «Каскад» ведущий листает два сценария и обложку. Эфир вот-вот начнётся; выбрать не тот текст неприятно даже для опытного диктора. Письмо редактора должно расставить всё по местам.",
    "en": "The presenter at Cascade radio flips between two scripts and a cover sheet. The broadcast is about to begin; reading the wrong script would embarrass even an experienced host. The editor's email should settle it."
  },
  "practice-digital-doccompare": {
    "ru": "Посетитель пришёл слушать квартет, но в зале никого. Кассир смотрит то на часы, то на два почти одинаковых листа. Сверь изменения и выясни, какой документ действительно согласовали.",
    "en": "A visitor has arrived to hear the quartet, but the hall is empty. The cashier looks from the clock to two almost identical sheets. Compare the changes and see which document was actually approved."
  },
  "practice-digital-reconstruct": {
    "ru": "На книжной ярмарке заказы уже ждут читателей, а нужный ящик никак не находится. Путевая карточка рассыпалась на фрагменты. Собери её копию и проверь маршрут по описи.",
    "en": "Orders are waiting for readers at the book fair, but the right crate is nowhere to be found. Its route card has broken into fragments. Reassemble the copy and check the route against the inventory."
  },
  "practice-digital-logs": {
    "ru": "У тропической оранжереи загорается «Закрыто». Смотритель недоумённо смотрит на табло: он не менял режим. В локальном журнале можно проследить, откуда взялась надпись.",
    "en": "A CLOSED notice lights up outside the tropical greenhouse. The gardener stares at it in confusion; he did not change the setting. The local log may reveal where the message came from."
  },
  "practice-visual-panorama": {
    "ru": "У реставратора на столе два инвентарных листа. Он перестал доверять собственной памяти и просит тебя посмотреть на предмет в мастерской. Бирка никуда не делась.",
    "en": "Two inventory sheets lie on the restorer's desk. No longer trusting his memory, he asks you to look at the object in the workshop. Its tag is still there."
  },
  "practice-visual-sync": {
    "ru": "Прожектор вспыхнул во время технической проверки. Обе камеры видели этот момент, вот только их часы расходятся. Найди один и тот же кадр с двух ракурсов.",
    "en": "A spotlight flashed during a technical check. Both cameras saw it, but their clocks disagree. Find the same moment from the two viewpoints."
  },
  "practice-visual-photo": {
    "ru": "В каталоге ждут фотографию указателя, от которой остались четыре части. Пока изображение не собрано, непонятно, что именно было перед объективом.",
    "en": "The catalog needs a photograph of a sign, but only four pieces remain. Until the image is assembled, it is hard to tell what the camera actually saw."
  },
  "practice-visual-uv": {
    "ru": "На транспортном футляре обычным взглядом не удаётся прочитать метку. В учебной лаборатории есть условная лампа: проверь поверхность с её помощью.",
    "en": "The shipping case's marking cannot be read with the naked eye. The training lab has a simulated lamp; use it to inspect the surface."
  },
  "practice-visual-microscope": {
    "ru": "На рабочем столе обнаружилось едва заметное волокно. К какому образцу оно ближе? Здесь лучше один раз посмотреть под учебным прибором, чем дважды гадать.",
    "en": "A barely visible fiber has turned up in the workshop. Which sample resembles it most? Better to look once through the training instrument than guess twice."
  },
  "practice-visual-redaction": {
    "ru": "На копии складского журнала строку назначения перечеркнули. Оригинал не трогаем: посмотрим, что можно прочитать на условном приборе.",
    "en": "The destination line in a copy of the depot ledger has been crossed out. Leave the original alone and see what the simulated instrument can recover."
  },
  "practice-lab-workshop": {
    "ru": "В 21:18 мастерская декоративных витрин остановилась. Среди сотрудников уже спорят о питании, хотя на столе два независимых журнала. Разделитесь на специалистов и сравните записи, прежде чем делать вывод.",
    "en": "At 21:18 the decorative display workshop stopped. Staff are already arguing about the power supply, though two independent logs lie on the desk. Divide the work and compare your records before drawing a conclusion."
  },
  "practice-lab-samples": {
    "ru": "Номер на музейной карточке стёрся от времени. Куратор кладёт её рядом с каталогом и просит вернуть на своё место. Два признака на виртуальном приборе помогут сузить поиск.",
    "en": "The number on a museum card has worn away. The curator sets it beside the catalog and asks you to return it to its place. Two features on the virtual instrument will narrow the search."
  },
  "practice-lab-route": {
    "ru": "В архиве ждут папку, а курьеру нужно успеть отметиться на Часовой площади. Один переход закрыт. Разверни карту и проложи доступный маршрут.",
    "en": "The archive is waiting for a folder, and the courier must check in at Clock Square. One crossing is closed. Unfold the map and find an available route."
  },
  "practice-lab-alibi": {
    "ru": "В читальном зале обнаружили пустое место там, где лежала папка с эскизами. Пять записей перемешаны. Сначала выясни, когда её ещё видели, а когда уже нет.",
    "en": "A spot where a folder of exhibition sketches once lay is empty in the reading room. Five records are shuffled. First establish when it was still seen and when it was already gone."
  },
  "practice-dialogue-call": {
    "ru": "После закрытия «Тихой пристани» в читальном зале не нашли журнал выдачи. Есть две записи о доступе; по телефону сотрудники могут объяснить, что именно они видели.",
    "en": "After Quiet Harbor closes, the checkout ledger is missing from the reading room. Two access records remain; on the phone staff can explain what they actually saw."
  },
  "practice-dialogue-events": {
    "ru": "В «Параллели» ждут посылку M-8. Курьер помнит один шкафчик, но квитанция пока не пришла. Дай архиву время ответить и сопоставь сведения.",
    "en": "At Parallel Model Center, staff are waiting for package M-8. The courier remembers a locker, but the receipt has not arrived. Let the archive respond and compare the accounts."
  },
  "practice-dialogue-budget": {
    "ru": "В мастерской «Графит» ищут карточку W-5. Проверок хочется заказать много, но есть всего три жетона. Начни с доступных бумаг и реши, на какие вопросы нужны дополнительные ответы.",
    "en": "The Graphite workshop is searching for card W-5. There are plenty of checks you would like to order, but only three tokens. Start with the available papers and decide which questions need more answers."
  },
  "practice-dialogue-secret": {
    "ru": "В театре «Фонарь» спорят об оригинале афиши. Обе выглядят убедительно; на обороте тоже есть кое-что интересное. Проверь инвентарные отметки, а если останется любопытство — загляни дальше.",
    "en": "At Lantern Theater, staff disagree about which poster is original. Both look convincing, and there is something interesting on the reverse. Check the inventory markings and, if curiosity remains, look further."
  },
  "practice-deduction-receipts": {
    "ru": "Перед чтением «Летней тропы» организатор ищет конверт E-12. Кто-то машет возвратной квитанцией R-2: мол, всё ясно. На столе четыре записи. Проверь, про тот ли предмет вообще говорит квитанция.",
    "en": "Before the Summer Trail reading, the organizer is looking for envelope E-12. Someone waves return receipt R-2 as if it explains everything. Four records lie on the table. Check whether the receipt even refers to the same item."
  },
  "practice-deduction-broadcast": {
    "ru": "Перед эфиром на экране обнаружили неверный титр. Камера показывает 14:10, эталонная стойка с ней не согласна. Три сотрудника назвали своё местонахождение. Сначала сверим часы, потом чужие воспоминания.",
    "en": "Just before broadcast, the wrong caption appears on the screen. The camera reads 14:10; the reference clock disagrees. Three staff members have given their whereabouts. Check the clocks before checking anybody's memory."
  },
  "practice-deduction-mirror": {
    "ru": "В коридоре учебной выставки табличка светится холодным светом, а буквы словно смотрят из зеркала. Техник подготовил безопасную модель. Посмотри, какие настройки воспроизведут именно эту картину.",
    "en": "A sign in the training exhibition corridor glows cold and its letters seem to face a mirror. The technician has prepared a safe model. Find the settings that reproduce that specific appearance."
  },
  "practice-deduction-timetable": {
    "ru": "Посетитель фестиваля увидел отметку 16:20 и решил, что чтение сорвалось. В папке ведущего — программа, его отметка и черновики. Стоит прочитать их, прежде чем сообщать плохие новости.",
    "en": "A festival visitor sees 16:20 written down and assumes the reading was disrupted. The host's folder holds the program, a note and drafts. Read them before sharing bad news."
  },
  "flagship-zero-hour": {
    "ru": "21:00. В Музее света Северной пристани гости замолкают перед тем, как должен открыться зал. Но свет гаснет. Утром сюда собирались вести экскурсии, теперь же двери закрыты. К 21:10 руководство вызывает независимого детектива. В разговорах всё чаще звучит номер L-17; только никто пока не может объяснить, что с экспонатом.",
    "en": "21:00. Guests at North Quay’s Museum of Light fall silent as the gallery is due to open. Instead the lights go out. Tours were planned for the morning; now the doors are closed. By 21:10 management calls for an independent detective. L-17 is mentioned more and more often, yet nobody can explain what happened to the exhibit."
  },
  "universe-silent-pier": {
    "ru": "21:00, Латунная гавань. Дождь закончился, но на причале C-3 ещё блестят лужи. На служебном столе пустой поддон. Табло утверждает, что P-41 ожидает подписи; где сама бумага, никто не объясняет. Мира в архиве и Лев на причале готовы говорить с тобой. Северный Контур ждёт отчёт до закрытия смены — бумагу мало найти, нужно сохранить историю её перемещений.",
    "en": "21:00, Brass Harbor. The rain has stopped, but puddles still glisten on pier C-3. A tray on the duty desk is empty. The display says P-41 awaits a signature; nobody can explain where the paper is. Mira at the archive and Lev on the pier are available to talk. Northern Circuit wants a report by shift close. Finding the paper is only half the job: preserve the record of its movements."
  },
  "universe-glass-room": {
    "ru": "На другом берегу Латунной гавани готовятся к вечернему показу. Витрина №7 отражает свет соседних экспонатов, но сама пуста. В Северный Контур поступает вызов: нужно выяснить, что стало с предметом, и не перепутать его с похожим. После истории с причалом бюро особенно внимательно относится к документам о передаче.",
    "en": "Across Brass Harbor, a museum prepares for its evening showing. Gallery case seven reflects the light of nearby exhibits, but contains nothing. Northern Circuit receives a call to establish what happened to the object without confusing it with a lookalike. Since the pier inquiry the bureau has been especially careful about transfer records."
  },
  "universe-last-edition": {
    "ru": "17 ноября, Латунная гавань. Вечерняя газета уже на руках у читателей: часы Северного причала остановились по распоряжению смотрителя. Номера распоряжения нет. В редакции нашли гранку, на которой история выглядит иначе. Павел и Анна готовы помочь, но до следующего выпуска есть время на одну консультацию. Иногда нельзя вернуть сказанное назад, зато можно не повторить его на первой полосе.",
    "en": "17 November, Brass Harbor. The evening paper is already in readers' hands: the North Pier clock stopped on the keeper's orders. No order number appears. In the newsroom, a proof tells a different story. Pavel and Anna can help, but there is time for just one consultation before the next edition. You cannot unsay a printed claim, but you can choose not to repeat it on the front page."
  },
  "mystic-mist-bell": {
    "ru": "За мостом Латунной гавани туман держится иначе. У ворот Сумеречного квартала прохожие давно привыкли к колоколу; сегодня он замолчал. В камне заметили старую царапину. Лада не торопится связывать её с тишиной, лишь предлагает посмотреть на контур. Здешняя магия любит правила и плохо терпит догадки.",
    "en": "Beyond the Brass Harbor bridge, the mist lingers differently. People passing the Twilight Ward gates have grown accustomed to the bell; today it falls silent. An old scratch has been noticed in the stone. Lada does not rush to connect it with the silence and asks you to examine the ward instead. Magic here has rules, not much patience for guesses."
  },
  "mystic-mirror-ward": {
    "ru": "Лада держит двухнасечный ключ так, словно он не столько открывает дверь, сколько задаёт вопрос. Он относится к зеркальной галерее. Там исчез контур, а отражение комнаты больше не совпадает с самой комнатой. Подойти ближе легко; понять, на что смотришь, гораздо труднее.",
    "en": "Lada holds the two-notch key as though it poses a question rather than opens a door. It belongs to the mirror gallery. A ward has vanished there, and the room's reflection no longer matches the room itself. Getting closer is easy; knowing what you are looking at is much harder."
  },
  "mystic-missing-hour": {
    "ru": "На башне Сумеречного квартала из наблюдаемого времени выпало несколько минут. В сохранённых материалах есть след M-3 / 00:17 на двухнасечном ключе и световой такт 4 из реестра арки. Лада приготовила записи: если часы действительно потеряли часть ночи, должны остаться признаки того, что происходило в промежутке.",
    "en": "Several observed minutes have gone missing from the Twilight Ward tower. The preserved records include M-3 / 00:17 on the two-notch key and light beat 4 from the arch register. Lada has the records ready. If the clock truly lost part of the night, there should be traces of what happened during that interval."
  },
  "hidden-ward-night-shift": {
    "ru": "23:10. Ирина возвращается с Кленовой улицы. Сумка на плече, журнал при ней, а служебной тележки нет. За окном диспетчерской темно, и привычная схема квартала вдруг кажется неполной. У диспетчера две версии: ошибка учёта или дверь, которую никто не регистрировал. С какой бы ты ни начал, проверь обе.",
    "en": "23:10. Irina returns from Maple Street. Her bag is on her shoulder, her log is with her, but the service cart is gone. Outside dispatch it is dark, and the familiar district plan suddenly seems incomplete. Dispatch offers two theories: a recordkeeping error or an unregistered door. Whichever you begin with, check both."
  },
  "hidden-ward-impossible-route": {
    "ru": "Марк разворачивает карту маршрута №0. Обычные диспетчеры называют её черновиком, но после ночного обхода стена без зарегистрированной двери уже не кажется мелкой странностью. Улица на карте должна вести куда-то; попробуй проверить это не только глазами, но и шагами.",
    "en": "Mark unfolds route zero's map. Ordinary dispatchers call it a draft, but after the night round, a wall without a registered door no longer looks like a minor oddity. A street on a map ought to lead somewhere; try checking it with your feet as well as your eyes."
  },
  "hidden-ward-threshold": {
    "ru": "У стены снова лежит холодный фонарь. На этот раз диспетчерская разрешила осмотр до полуночи и отдельно предупредила: старые царапины не трогать. Марк остаётся на связи. В этом квартале некоторые линии существуют только на карте — сегодня нужно выяснить, к какой относится эта.",
    "en": "The cold lantern is at the wall again. Dispatch has authorized the inspection until midnight and made one request: don't disturb the old scratches. Mark is still on the line. In this district some boundaries exist only on maps. Tonight you need to establish what kind this one is."
  },
  "mystic-living-script": {
    "ru": "Когда восстановили пластину T0, в архиве Сумеречного квартала под ней нашлась карточка R-7. Буквы на ней словно не успели решить, чем им стать. Лада оставила тройную схему устройства и обратилась к Бюро: вместо того чтобы придумывать заклинание, попробуй понять, при каких условиях надпись меняется.",
    "en": "After the T0 plate was restored, card R-7 turned up beneath it in the Twilight Ward archive. Its letters look as if they have not decided what to become. Lada has left the device's three-part diagram and called the bureau. Rather than invent a spell, find out under what conditions the writing changes."
  },
  "mystic-loop-vial": {
    "ru": "00:17 — последняя отметка из архива R-7. В лаборатории Лады два устройства раз за разом возвращают наблюдателя к одному моменту. Зато память о поздних минутах остаётся. Не спеши действовать: сперва посмотри, что происходит, когда время идёт своим путём. Для опытов здесь только вымышленные карточки-реагенты.",
    "en": "00:17 is the last mark from the R-7 archive. In Lada's laboratory two devices repeatedly bring the observer back to the same moment. Memory of later minutes remains. Don't rush to act; first watch what happens when time runs its course. The experiments use fictional reagent cards only."
  },
  "crime-shadow-ledger": {
    "ru": "Городская библиотека закрылась, когда дежурный сообщил о гибели архивиста Ильи Ветрова. В описи не хватает приложения K-17. Люди уже пересказывают чужие версии как собственные воспоминания. Северному Контуру предстоит разобраться в документах и показаниях — не дать слухам решить судьбу человека.",
    "en": "The city library had closed when the attendant reported the death of archivist Ilya Vetrov. Appendix K-17 is missing from the inventory. People are already repeating other people's theories as if they remember them themselves. Northern Circuit must examine the records and accounts without letting rumor determine anyone's fate."
  },
  "crime-shadow-testimony": {
    "ru": "Гибель Ильи Ветрова и отсутствие приложения K-17 уже установлены. Но ни один человек не признан виновным. Теперь на столе спорное заявление о передаче архивной папки. В такой истории особенно легко перепутать то, что человек видел, с тем, что он услышал от другого. Предстоит разделить эти вещи.",
    "en": "Ilya Vetrov's death and the absence of appendix K-17 have been established. Nobody has been found guilty. Now a disputed statement about the transfer of an archive folder lies on your desk. In a case like this, it is easy to confuse what a person saw with what someone told them. The distinction matters."
  },
  "newyear": {
    "ru": "31 декабря, Северная пристань. На несколько зимних дней площадь у ратуши становится «Снежным городом». До полуночи меньше часа; гирлянды горят, но главный часовой круг погас, а серебряной звезды на месте нет. Город ещё не знает, что случилось. Из диспетчерской приходит срочный вызов: нужно вернуть празднику его символ.",
    "en": "31 December, North Quay. For a few winter days Town Hall Square becomes Snow Town. Less than an hour remains before midnight; the lights are glowing, but the ceremonial clock has gone dark and the silver star is missing. The city does not yet know what happened. Dispatch calls urgently: restore the celebration's emblem."
  },
  "lantern": {
    "ru": "До Фестиваля света одна ночь. В городском музее у витрины №03 волонтёры говорят вполголоса о краже: латунного фонаря на подставке нет, осталась лишь тёмная полоска. Куратор смотрит на пустое место и просит сначала открыть документы. Завтра сюда придут люди, а сегодня у него только вопросы.",
    "en": "One night remains before the Festival of Light. Volunteers whisper about a theft beside case 03 in the city museum: the brass lantern is gone, with only a dark streak left on the mount. The curator looks at the empty space and asks you to open the records first. Visitors will arrive tomorrow; today he has only questions."
  },
  "hotel": {
    "ru": "Утренняя смена ещё не началась. Управляющий в почтовой комнате отеля замечает пустую ячейку: нет опечатанного конверта без имени. У стойки осталась записка с числом 03:17. Два сотрудника рассказывают о ночи по-разному. Чужую корреспонденцию вскрывать нельзя; остаются карточки, часы и служебные маршруты.",
    "en": "The morning shift has not started yet. In the hotel's mail room the manager notices an empty compartment: a sealed, unnamed envelope is missing. A note at reception bears the number 03:17. Two employees tell different stories about the night. Opening private mail is out of the question; you have cards, clocks and service routes."
  },
  "atlas": {
    "ru": "В учебном центре космической связи светят экраны сеанса «Атлас», но архив повреждён. Правдоподобные значения смешались с тестовыми сообщениями и обрывками запроса о помощи. Тренажёр показывает только часть полей. Даже в учебном сеансе неприятно самому отправить сигнал по неверному маршруту. Сверь значения и единицы; здесь вымышленные каналы и управление.",
    "en": "Displays glow in the space communications training center, but the Atlas session archive is damaged. Plausible readings are mixed with test messages and fragments of a request for help. The simulator shows only part of the fields. Even in a training session, sending a signal in the wrong direction would be uncomfortable. Check the readings and units; all channels and controls here are fictional."
  },
  "blackarchive": {
    "ru": "В Чёрном архиве после ночного сбоя карточка редкой рукописи выглядит знакомо, но связи с каталогом больше нет. Дежурные спорят: вынос, ошибка учёта или обычная плановая работа? На экране восстановления пять похожих протоколов, один из них — №91. За дверью тихо гудит терминал, а ответ нужно собрать из допусков, серверных записей и следов кассеты.",
    "en": "After an overnight failure in the Black Archive, a rare manuscript's card looks familiar, but its catalog links have vanished. Duty staff disagree: removal, a recordkeeping error, or routine work? Five similar protocols appear on the recovery screen, including number 91. A terminal hums quietly behind the door, and the answer must come from access records, independent servers and traces of the cassette."
  },
  "postcard-case": {
    "ru": "У маленькой галереи пахнет морем и мокрым деревом. Через час вечерний показ, а на столе у Лены нет открытки «Маяк». Она не хочет закрывать выставку на основании слухов. На проходной сохранился журнал, рядом с пустым местом — талон и красная нитка. Каждый сотрудник мог оказаться здесь по своему делу.",
    "en": "The little gallery smells of sea air and damp wood. The evening showing is less than an hour away, and Lena's display is missing the Lighthouse postcard. She will not close the exhibition on rumor alone. The entrance log remains, as do a paper ticket and a red thread near the empty spot. Each employee could have had a perfectly ordinary reason to be here."
  },
  "night-fund": {
    "ru": "Посетители разошлись, но Лена всё ещё в фонде: витрина с табличкой P-12 пуста. Марк уверен, что досье не потеряли; Нина видела на фотографии другой номер полки. До утренней комиссии несколько часов. Ночная сверка постепенно превращается в расследование, и начинать придётся с разрешений, витрины и приёма.",
    "en": "The visitors have gone, but Lena is still in the collection rooms: the display marked P-12 is empty. Mark is certain the dossier has not been lost; Nina saw a different shelf number in a photograph. A few hours remain before the morning review. The overnight audit is becoming an investigation, beginning with permits, the display and receipt records."
  },
  "night-clock": {
    "ru": "После сверки P-12 команда поднимается на второй этаж. Дежурный показывает на часы: 19:25, значит письмо A-61 пришло после закрытия приёма в 19:20. Марк просит подождать с выводом, Нина приносит снимки. Усталым людям трудно спорить о пяти минутах, но эти минуты могут изменить всю историю письма.",
    "en": "After the P-12 audit, the team goes upstairs. The attendant points at the clock: 19:25, so letter A-61 arrived after the 19:20 cutoff. Mark asks everyone to hold that thought, and Nina brings photographs. Tired people do not enjoy arguing about five minutes, but those minutes could change the letter's entire story."
  },
  "night-letter": {
    "ru": "Письмо из P6 так и не вскрыли. На наружной стороне — «+», F-7 и рисунок пломбы. Утром комиссия ждёт седьмую витрину, но в одном реестре номер F-7 встречается дважды. После двух найденных ошибок очень хочется поверить знакомому правилу. На этот раз придется проверять его заново.",
    "en": "The letter from P6 remains sealed. On the outside are a plus sign, F-7 and a drawing of the seal. The morning commission is due to inspect the seventh display, but F-7 appears twice in one register. After finding two errors, trusting a familiar rule is tempting. This time it must be checked again."
  },
  "tram17": {
    "ru": "Мокрый снег у путей. Зимняя выставка закончилась, в ангаре A стоит трамвай №17. На борту четыре пустых винта вместо старинной латунной таблички. Утром придут школьники, и смотритель уже обвиняет ночную смену. В журнале контрольной стойки заметен промежуток. Прежде чем кто-то лишится работы из-за догадки, выясни судьбу таблички.",
    "en": "Wet snow lies beside the tracks. The winter exhibition is over; tram 17 stands in hangar A. Four empty screw holes are all that remains of its brass route plate. Schoolchildren arrive in the morning, and the caretaker is already blaming the night shift. There is a gap in the checkpoint log. Find the plate before anybody loses their job over a guess."
  },
  "cinema-signal": {
    "ru": "В 02:17 на панели закрытого на ремонт «Северного экрана» вспыхнуло FRAME-6. Утром через стекло фойе увидели пустой стенд, и слух о пропавшей плёнке разошёлся по городу. Вера говорит, что оригинал не выдавался; Борис вспоминает учебный тест. Стелла сохранила переписку, Олег — журнал. Жизнь киноархива не остановилась вместе с публичными сеансами.",
    "en": "At 02:17 FRAME-6 lit up on the panel of the Northern Screen film archive, closed for repairs. By morning people had spotted an empty display through the foyer glass, and talk of missing film spread through town. Vera says the original was not checked out; Boris remembers a training test. Stella kept the messages, and Oleg the log. Life at the archive did not end when public screenings stopped."
  },
  "field-academy": {
    "ru": "Наставница открывает учебный шкаф и кладёт перед тобой три папки. Здесь ошибиться не страшно: лучше сделать это сейчас, чем в настоящем деле. Пятнадцать практических этапов познакомят с документами, камерой, картами и другими инструментами. Можно учиться одному или передавать устройство команде; в строгом режиме каждую версию надо подтвердить карточками.",
    "en": "The mentor opens the training cabinet and sets three folders in front of you. Mistakes are welcome here; better now than in a real investigation. Fifteen practical stages introduce records, cameras, maps and other tools. Learn alone or pass the device among a team; strict mode requires supporting evidence for each theory."
  }
};
function apply(c){const p=prose[c.id];if(!p)return;if(c.intro)c.intro=p;else if(!c.prologue)c.intro=p;
if(Array.isArray(c.prologue)&&c.prologue[0]){const original=c.prologue[0].text;c.prologue[0]={...c.prologue[0],text:p};}
}
for(const c of window.GTCaseData24||[])apply(c);
for(const c of window.GTNewCaseModules||[])apply(c);
const cinema=window.GTCinematic?.intros;
if(cinema)for(const [id,p] of Object.entries(prose)){const scene=cinema[id];if(!scene||id==='newyear')continue;for(const lang of ['ru','en'])if(Array.isArray(scene[lang])&&scene[lang].length>1)scene[lang][1]=p[lang];}
})();
