/* No services or network requests: preview, quote, export in the browser. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./studio-builder-price.js'));
  } else {
    const api = factory(root.GinToksBuilderPricing);
    root.GinToksVaultSample = api;
    api.mount(root.document, root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Pricing) {
  'use strict';
  const STORAGE_KEY = 'gintoks-builder-v1';
  const MODULES = {
    projects: { folder: '01 - Projects', ru: ['Проекты и задачи', 'Создай заметку для одного текущего проекта: цель, ближайший шаг и срок. Раздели проект и список текущих действий.'], en: ['Projects and tasks', 'Write a note for one active project: goal, next step and deadline. Keep project context separate from your current actions.'] },
    knowledge: { folder: '02 - Knowledge', ru: ['Личная база знаний', 'Добавь ссылку на один источник. Перескажи одну мысль своими словами, затем свяжи её с темой, в которой она полезна.'], en: ['Personal knowledge', 'Add a link to one source. Explain one insight in your own words, then connect it to a topic where it will be useful.'] },
    learning: { folder: '03 - Learning', ru: ['Учёба и повторение', 'Запиши тему, сформулируй вопрос для самопроверки и выбери дату, когда вернёшься к ней.'], en: ['Study and review', 'Write down a topic, create a question for self-testing, and pick a date for your next review.'] },
    focus: { folder: '04 - Focus', ru: ['Фокус и привычки', 'Выбери одно небольшое действие на сегодня. После сессии отметь, что помогло сохранить внимание.'], en: ['Focus and habits', 'Choose one small action for today. After the session, note what helped you stay focused.'] },
    freelance: { folder: '05 - Freelance', ru: ['Фриланс и клиенты', 'Для примера без личных данных создай заметку о проекте: ожидаемый результат, срок и следующий контакт. Храни конфиденциальные данные только в защищённом месте.'], en: ['Freelance and clients', 'Using a fictional example, create a project note: expected deliverable, deadline and next contact. Keep confidential information in a secure place.'] },
    creator: { folder: '06 - Creator', ru: ['Контент и идеи', 'Выбери одну идею. Запиши, кому она полезна, какой вопрос она решает и как можно проверить результат публикации.'], en: ['Content and ideas', 'Pick one idea. Write who it helps, the question it answers, and how you can review the published result.'] }
  };
  function language(value) { return value === 'ru' ? 'ru' : 'en'; }
  function sanitizeName(input, lang) {
    const fallback = language(lang) === 'ru' ? 'Моё хранилище' : 'My vault';
    if (typeof input !== 'string') return fallback;
    let name = input.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '-').replace(/\s+/gu, ' ').replace(/-+/g, '-').trim().replace(/^[-_ ]+|[-_ ]+$/g, '');
    name = Array.from(name).slice(0, 48).join('').replace(/[-_ ]+$/g, '');
    if (!name || !/[\p{L}\p{N}]/u.test(name)) return fallback;
    if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(name)) name = 'Vault-' + name;
    return name;
  }
  function configuration(input) { return { version: 1, modules: Pricing.validateSelection(input) }; }
  function parseConfiguration(raw) {
    if (typeof raw !== 'string' || raw.length > 8192) throw new TypeError('Invalid configuration');
    const value = JSON.parse(raw);
    if (!value || Array.isArray(value) || typeof value !== 'object' || Object.keys(value).length !== 2 || value.version !== 1 || !Object.prototype.hasOwnProperty.call(value, 'modules')) throw new TypeError('Invalid configuration');
    return configuration(value.modules);
  }
  function sampleFiles(inputName, inputSelection, inputLanguage) {
    const lang = language(inputLanguage), ru = lang === 'ru';
    const name = sanitizeName(inputName, lang);
    const selection = Pricing.validateSelection(inputSelection);
    const file = (path, text) => ({ path: name + '/' + path, text });
    const modulesIndex = selection.length ? selection.map(id => '- [[' + 'Modules/' + MODULES[id].folder + '/README|' + MODULES[id][lang][0] + ']]').join('\n') : (ru ? '- Пока без дополнительных модулей.' : '- No optional modules selected yet.');
    const files = [
      file('00 - Start.md', ru ? `# ${name}\n\n> GinToks Space · бесплатный демонстрационный каркас. Это не полный платный набор.\n\n## Начни здесь\n\n- [[01 - Inbox]] — быстрый сбор мыслей.\n- [[02 - Today]] — одна страница на день.\n\n## Выбранные модули\n\n${modulesIndex}\n\nОткрой папку как хранилище Obsidian; плагины не требуются. Создавай собственные заметки внутри выбранных разделов.\n` : `# ${name}\n\n> GinToks Space · free sample outline. Not the complete paid pack.\n\n## Start here\n\n- [[01 - Inbox]] — quick capture.\n- [[02 - Today]] — a page for today.\n\n## Selected modules\n\n${modulesIndex}\n\nOpen this folder as an Obsidian vault; no plugins are required. Create your own notes inside the selected sections.\n`),
      file('01 - Inbox.md', ru ? '# Входящие\n\n- [ ] Запиши одну мысль и позднее выбери для неё следующий шаг.\n' : '# Inbox\n\n- [ ] Capture one thought and choose its next action later.\n'),
      file('02 - Today.md', ru ? '# Сегодня\n\n- [ ] Одно важное действие\n\n## Что полезно запомнить\n\n' : '# Today\n\n- [ ] One important action\n\n## What is worth remembering\n\n')
    ];
    for (const id of selection) {
      const module = MODULES[id];
      files.push(file('Modules/' + module.folder + '/README.md', ru ? `# ${module[lang][0]}\n\n> Бесплатное введение. Полное содержимое модуля планируется отдельно.\n\n${module[lang][1]}\n\n[[00 - Start|Назад к старту]]\n` : `# ${module[lang][0]}\n\n> Free introduction. Full module content is planned separately.\n\n${module[lang][1]}\n\n[[00 - Start|Back to start]]\n`));
    }
    return { name, files };
  }
  function treeText(sample) {
    const nodes = new Map();
    for (const file of sample.files) {
      let children = nodes;
      for (const segment of file.path.split('/').slice(1)) {
        if (!children.has(segment)) children.set(segment, new Map());
        children = children.get(segment);
      }
    }
    const lines = [sample.name + '/'];
    function walk(children, indent) {
      const entries = Array.from(children.entries());
      entries.forEach(([label, sub], idx) => {
        const last = idx === entries.length - 1;
        lines.push(indent + (last ? '└─ ' : '├─ ') + label + (sub.size ? '/' : ''));
        if (sub.size) walk(sub, indent + (last ? '   ' : '│  '));
      });
    }
    walk(nodes, '');
    return lines.join('\n');
  }
  // Minimal ZIP32 store writer: UTF-8 names, CRC32 and central directory.
  // The downloaded samples contain only small text files produced above.
  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    CRC_TABLE[n] = c >>> 0;
  }
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const b of bytes) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ b) & 255];
    return (crc ^ 0xffffffff) >>> 0;
  }
  function zipStore(files, date = new Date()) {
    if (!Array.isArray(files) || files.length === 0 || files.length > 65535) throw new TypeError('Invalid ZIP entries');
    const encoder = new TextEncoder(), chunks = [], centrals = [], seen = new Set();
    const year = Math.min(2107, Math.max(1980, date.getFullYear()));
    const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    let localLength = 0, centralLength = 0;
    const u16 = (view, offset, number) => view.setUint16(offset, number, true);
    const u32 = (view, offset, number) => view.setUint32(offset, number, true);
    for (const entry of files) {
      if (!entry || typeof entry.path !== 'string' || typeof entry.text !== 'string' || /[\\\u0000-\u001f:]/.test(entry.path) || entry.path.split('/').some(part => !part || part === '.' || part === '..') || seen.has(entry.path)) throw new TypeError('Invalid ZIP path');
      seen.add(entry.path);
      const name = encoder.encode(entry.path), content = encoder.encode(entry.text), crc = crc32(content);
      if (name.length > 65535) throw new TypeError('ZIP path too long');
      const local = new Uint8Array(30 + name.length), lv = new DataView(local.buffer);
      u32(lv, 0, 0x04034b50); u16(lv, 4, 20); u16(lv, 6, 0x800); u16(lv, 8, 0);
      u16(lv, 10, dosTime); u16(lv, 12, dosDate); u32(lv, 14, crc); u32(lv, 18, content.length); u32(lv, 22, content.length); u16(lv, 26, name.length); u16(lv, 28, 0); local.set(name, 30);
      const central = new Uint8Array(46 + name.length), cv = new DataView(central.buffer);
      u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x800); u16(cv, 10, 0); u16(cv, 12, dosTime); u16(cv, 14, dosDate); u32(cv, 16, crc); u32(cv, 20, content.length); u32(cv, 24, content.length); u16(cv, 28, name.length); u16(cv, 30, 0); u16(cv, 32, 0); u16(cv, 34, 0); u16(cv, 36, 0); u32(cv, 38, 0); u32(cv, 42, localLength); central.set(name, 46);
      chunks.push(local, content); centrals.push(central); localLength += local.length + content.length; centralLength += central.length;
      if (localLength + centralLength > 0xffffffff - 22) throw new TypeError('ZIP too large');
    }
    const end = new Uint8Array(22), ev = new DataView(end.buffer);
    u32(ev, 0, 0x06054b50); u16(ev, 4, 0); u16(ev, 6, 0); u16(ev, 8, files.length); u16(ev, 10, files.length); u32(ev, 12, centralLength); u32(ev, 16, localLength); u16(ev, 20, 0);
    const output = new Uint8Array(localLength + centralLength + end.length);
    let off = 0;
    for (const part of [...chunks, ...centrals, end]) { output.set(part, off); off += part.length; }
    return output;
  }
  function mount(document, win) {
    const el = id => document.getElementById(id);
    const root = el('vault-builder');
    if (!root || !Pricing) return;
    const lang = language(document.documentElement.lang), ru = lang === 'ru';
    const tr = (r, e) => ru ? r : e;
    const boxes = Array.from(root.querySelectorAll('input[name="module"]'));
    const validBoxes = new Map(boxes.map(box => [box.value, box]));
    const nameInput = el('vb-name'), ioStatus = el('vb-io-status'), exportStatus = el('vb-export-status');
    const rub = amount => new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US', { maximumFractionDigits: 0 }).format(amount) + ' ₽';
    const usd = cents => '$' + (cents / 100).toFixed(2);
    const both = (r, u) => ru ? rub(r) + ' / ' + usd(u) : usd(u) + ' / ' + rub(r);
    let selected = [];
    try { const saved = win.localStorage.getItem(STORAGE_KEY); if (saved) selected = parseConfiguration(saved).modules; } catch (_) { /* storage unavailable or old invalid data */ }
    function persist() {
      try { win.localStorage.setItem(STORAGE_KEY, JSON.stringify(configuration(selected))); return true; }
      catch (_) { return false; }
    }
    function renderTree() {
      const sample = sampleFiles(nameInput.value, selected, lang);
      el('vb-tree').textContent = treeText(sample);
    }
    function render() {
      const q = Pricing.quote(selected);
      for (const id of Pricing.MODULE_IDS) {
        const box = validBoxes.get(id);
        if (!box) continue;
        box.checked = q.modules.includes(id);
        box.closest('.vb-module').classList.toggle('is-selected', box.checked);
      }
      el('vb-count').textContent = q.count + ' / ' + Pricing.MODULE_IDS.length;
      el('vb-primary').textContent = q.count ? (ru ? rub(q.rub.total) : usd(q.usd.totalCents)) : tr('Бесплатно', 'Free');
      el('vb-mini-total').textContent = el('vb-primary').textContent;
      el('vb-secondary').textContent = q.count ? (ru ? usd(q.usd.totalCents) : rub(q.rub.total)) : both(0, 0);
      el('vb-subtotal').textContent = both(q.rub.subtotal, q.usd.subtotalCents);
      el('vb-discount').textContent = q.discountPercent + '%';
      el('vb-savings').textContent = both(q.rub.savings, q.usd.savingsCents);
      el('vb-floor-row').hidden = !q.usd.floorAdjustmentCents;
      el('vb-floor').textContent = '+' + usd(q.usd.floorAdjustmentCents);
      el('vb-tier').textContent = q.count === 0 ? tr('Бесплатный старт · без модулей', 'Free starter · no modules') : q.count < 3 ? tr('10% скидки при выборе 3 модулей', '10% bundle discount starts at 3 modules') : q.count < 5 ? tr('Скидка 10% · 15% при выборе 5 модулей', '10% off · reach 15% with 5 modules') : tr('Скидка 15% · максимальная выгода комплекта', '15% off · highest bundle discount');
      el('vb-select-none').disabled = q.count === 0;
      el('vb-select-all').disabled = q.count === Pricing.MODULE_IDS.length;
      renderTree();
    }
    function update(input, shouldPersist = true) {
      selected = Pricing.validateSelection(input);
      const stored = !shouldPersist || persist();
      if (!stored) ioStatus.textContent = tr('Браузер блокирует сохранение; экспортируй конфигурацию в JSON.', 'Browser storage is blocked; export your configuration as JSON.');
      else ioStatus.textContent = '';
      render();
      exportStatus.textContent = '';
      return stored;
    }
    function download(bytes, type, filename) {
      const blob = new win.Blob([bytes], { type });
      const url = win.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = filename; anchor.hidden = true;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      win.setTimeout(() => win.URL.revokeObjectURL(url), 30000);
    }
    boxes.forEach(box => box.addEventListener('change', () => update(boxes.filter(b => b.checked).map(b => b.value))));
    el('vb-select-all').addEventListener('click', () => update(Pricing.MODULE_IDS));
    el('vb-select-none').addEventListener('click', () => update([]));
    nameInput.addEventListener('input', () => { renderTree(); exportStatus.textContent = ''; });
    el('vb-export-config').addEventListener('click', () => {
      try {
        download(JSON.stringify(configuration(selected), null, 2) + '\n', 'application/json', 'GinToks-Vault-Config.json');
        ioStatus.textContent = tr('JSON готов к скачиванию.', 'JSON download prepared.');
      } catch (_) { ioStatus.textContent = tr('Не удалось создать JSON. Попробуй ещё раз.', 'Could not create the JSON file. Try again.'); }
    });
    const picker = el('vb-import-file');
    el('vb-import-config').addEventListener('click', () => picker.click());
    picker.addEventListener('change', async () => {
      if (!picker.files || !picker.files[0]) return;
      const file = picker.files[0];
      try {
        if (file.size > 8192) throw new TypeError('Too large');
        const config = parseConfiguration(await file.text());
        const persisted = update(config.modules);
        ioStatus.textContent = persisted ? tr('Конфигурация восстановлена.', 'Configuration restored.') : tr('Конфигурация восстановлена на этой странице, но браузер блокирует сохранение.', 'Configuration restored on this page, but browser storage is blocked.');
      } catch (_) { ioStatus.textContent = tr('Неверный файл конфигурации. Выбор не изменён.', 'Invalid configuration file. Your selection is unchanged.'); }
      finally { picker.value = ''; }
    });
    el('vb-download').addEventListener('click', () => {
      try {
        const sample = sampleFiles(nameInput.value, selected, lang);
        download(zipStore(sample.files), 'application/zip', sample.name + '-GinToks-Sample.zip');
        exportStatus.textContent = tr('Бесплатный архив подготовлен. Распакуй его и открой папку в Obsidian.', 'Your free archive is ready. Extract it and open the folder in Obsidian.');
      } catch (_) { exportStatus.textContent = tr('Не удалось создать архив. Попробуй ещё раз.', 'Could not create the archive. Try again.'); }
    });
    render();
  }
  return Object.freeze({ STORAGE_KEY, sanitizeName, configuration, parseConfiguration, sampleFiles, treeText, crc32, zipStore, mount });
});
