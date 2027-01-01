(() => {
  'use strict';
  const storageKey = 'gintoks-academy-v1';
  const ru = document.documentElement.lang === 'ru';
  const words = (a,b) => ru ? a : b;
  const lessons = [...document.querySelectorAll('[data-lesson]')];
  const validIds = new Set(lessons.map(lesson => lesson.dataset.lesson));
  const status = document.querySelector('#academy-status');
  const reset = document.querySelector('#academy-reset');
  const bar = document.querySelector('#academy-progress');
  if (!lessons.length || !reset || !status || !bar) return;
  let storageAvailable = true;
  const parse = raw => {
    try {
      const val = JSON.parse(raw);
      if (!val || val.version !== 1 || !Array.isArray(val.completed)) return new Set();
      return new Set(val.completed.filter(id => typeof id === 'string' && validIds.has(id)));
    } catch { return new Set(); }
  };
  const fromStorage = () => {
    try { return parse(localStorage.getItem(storageKey)); }
    catch { storageAvailable = false; return new Set(); }
  };
  let completed = fromStorage();
  const save = () => {
    try {
      localStorage.setItem(storageKey,JSON.stringify({version:1,completed:[...completed]}));
      storageAvailable = true;
    } catch { storageAvailable = false; }
  };
  const unavailable = () => words('Хранилище браузера недоступно: прогресс сохраняется только пока открыта страница.','Browser storage is unavailable: progress lasts only while this page stays open.');
  const announce = msg => {status.textContent = storageAvailable ? msg : `${msg ? msg+' ' : ''}${unavailable()}`;};
  const feedback = (lesson,msg,tone) => {const node=lesson.querySelector('[data-feedback]');node.textContent=msg;node.dataset.tone=tone;};
  const refresh = (lesson, clear = false) => {
    const done = completed.has(lesson.dataset.lesson);
    lesson.dataset.complete = String(done);
    lesson.querySelector('[data-state]').textContent = done ? words('Готово','Done') : words('Начать','Start');
    const applied=lesson.querySelector('[data-applied]');
    applied.disabled=done;
    if (done || clear) applied.checked=done;
    lesson.querySelectorAll('input[type="radio"]').forEach(radio=>{
      radio.disabled=done;
      if(done) radio.checked=Number(radio.value)===Number(lesson.dataset.correct);
      else if(clear) radio.checked=false;
    });
    const check=lesson.querySelector('[data-check]');
    const repeat=lesson.querySelector('[data-reopen]');
    check.disabled=done;
    check.hidden=done;
    repeat.hidden=!done;
    lesson.querySelector('[data-explain]').hidden=!done;
    if (done) feedback(lesson,words('Практика подтверждена, ответ правильный. Урок завершён.','Practice confirmed and answer correct. Lesson complete.'),'success');
    else if(clear) feedback(lesson,'','neutral');
  };
  const render = () => {
    document.querySelector('[data-academy-total]').textContent=`${completed.size} / ${lessons.length}`;
    bar.max=lessons.length;bar.value=completed.size;
    document.querySelectorAll('[data-course-count]').forEach(node=>{
      const courseLessons=lessons.filter(lesson=>lesson.dataset.course===node.dataset.courseCount);
      const courseDone=courseLessons.filter(lesson=>completed.has(lesson.dataset.lesson)).length;
      node.textContent=`${courseDone} / ${courseLessons.length}`;
    });
    reset.disabled=completed.size===0;
  };
  lessons.forEach(lesson => {
    refresh(lesson,true);
    const check=lesson.querySelector('[data-check]');
    const applied=lesson.querySelector('[data-applied]');
    check.addEventListener('click',()=>{
      const selected=lesson.querySelector('input[type="radio"]:checked');
      if(!selected){feedback(lesson,words('Выбери один ответ.','Choose one answer.'),'error');return;}
      if(Number(selected.value)!==Number(lesson.dataset.correct)){
        feedback(lesson,words('Не совсем. Перечитай пример и попробуй ещё раз. Прогресс не изменился.','Not quite. Review the example and try again. Progress has not changed.'),'error');return;
      }
      lesson.querySelector('[data-explain]').hidden=false;
      if(!applied.checked){feedback(lesson,words('Ответ правильный. Выполни практику и отметь флажок, чтобы завершить урок.','Correct. Apply the exercise and check the box to complete the lesson.'),'success');return;}
      completed.add(lesson.dataset.lesson);save();refresh(lesson);render();
      announce(completed.size===lessons.length?words('Все девять уроков завершены. Теперь применяй их в своих проектах.','All nine lessons are complete. Apply the ideas in your own projects.'):words('Прогресс сохранён.','Progress saved.'));
    });
    lesson.querySelector('[data-reopen]').addEventListener('click',()=>{
      completed.delete(lesson.dataset.lesson);save();refresh(lesson,true);render();
      announce(words('Урок открыт для повторения.','Lesson reopened for practice.'));
      check.focus();
    });
    // Remove stale guidance when a learner chooses another option.
    lesson.querySelectorAll('input[type="radio"]').forEach(input=>input.addEventListener('change',()=>{
      if(!completed.has(lesson.dataset.lesson)){feedback(lesson,'','neutral');lesson.querySelector('[data-explain]').hidden=true;}
    }));
  });
  reset.addEventListener('click',()=>{
    if(!window.confirm(words('Сбросить прогресс всех девяти уроков в этом браузере?','Reset the progress of all nine lessons in this browser?'))) return;
    completed.clear();save();lessons.forEach(lesson=>refresh(lesson,true));render();announce(words('Прогресс сброшен.','Progress reset.'));
  });
  window.addEventListener('storage',event=>{
    if(event.key!==storageKey && event.key!==null)return;
    const before=completed;completed=parse(event.newValue);
    lessons.forEach(lesson=>{const id=lesson.dataset.lesson;if(before.has(id)!==completed.has(id))refresh(lesson,true);});
    render();announce(words('Прогресс обновлён.','Progress updated.'));
  });
  const openHash = () => {
    const id=window.location.hash.slice(1);
    if(validIds.has(id)){const lesson=document.getElementById(id);if(lesson)lesson.open=true;}
  };
  window.addEventListener('hashchange',openHash);
  render();openHash();if(!storageAvailable)announce('');
})();
