// focus.js - 25 minute focus mode, hourly break reminders, and the to-do sign.
(function () {
  'use strict';
  const C = window.RanaCore, LN = window.RanaLines, { st, hooks, say, pick, rnd } = C, B = window.rana || { send() {}, on() {} };
  const MIN = 60000;

  // ---- focus mode: she types under a sign with a live countdown, says nothing, and no buddy visits
  function startFocus() {
    if (st.focus || st.inHouse || st.mode === 'sleep' || st.mode === 'visit' || st.mode === 'game' || st.drag) return false;
    if (window.RanaPlay) RanaPlay.closeTray();
    st.focus = { end: C.now() + 25 * MIN }; st.mode = 'trick'; st.trick = { name: 'typing', t0: C.now(), end: Infinity, n: 0 }; st.key = ''; st.legs = 0; st.rise = 0;
    C.hideBubble(); C.wake(); return true; }
  function stopFocus(done) { if (!st.focus) return; st.focus = null; st.trick = null; st.key = ''; C.toIdle(); C.wake();
    if (done) { C.emit('focus'); say('Focus done! Take a break.', 2200); setTimeout(() => C.startTrick('dance'), 300); } else say('Focus stopped. No shame.', 1400); }
  hooks.update.push((dt, t) => { if (st.focus && t > st.focus.end) stopFocus(true); });
  const remaining = () => st.focus ? Math.max(0, st.focus.end - C.now()) : 0;

  // ---- hourly breaks: water, stretch or look-away (retries in 5 minutes if she is busy)
  function breakTime() {
    const busy = st.focus || st.inHouse || ['sleep', 'visit', 'game', 'waitFood'].includes(st.mode);
    if (st.set.breaks === false) return; if (busy) return void setTimeout(breakTime, 5 * MIN);
    const k = pick(['water', 'water', 'stretch', 'look']);
    if (k === 'water') window.__rana.ask({ q: LN.breaks.water, yes: ['Hydration king.', 'water'], no: ['Dehydrated queen it is.', 'none'] });
    else { say(LN.breaks[k], 3500); setTimeout(() => C.startTrick('stretch'), 1500); } }
  setInterval(breakTime, 60 * MIN);

  // ---- the to-do sign: typed in sign.html, held up above her; click her to mark it done
  const saveTask = () => { try { localStorage.setItem('rana.task', st.task || ''); } catch (e) {} };
  function setTask(text) { text = String(text || '').trim(); if (!text) return; st.task = text; saveTask(); C.wake(); say('On it: ' + (text.length > 40 ? text.slice(0, 39) + '...' : text), 2200); scheduleRemind(); }
  function clearTask() { st.task = ''; saveTask(); st.key = ''; C.wake(); }
  hooks.click.push(() => { if (!st.task) return false; const t = st.task; clearTask(); C.emit('todo'); st.vy = 6; say('Task crushed! +aura', 1800); return true; });
  let rem = 0; function scheduleRemind() { clearTimeout(rem); if (!st.task) return; rem = setTimeout(() => { if (st.task && !st.focus && !['sleep', 'game', 'visit'].includes(st.mode)) say('Reminder: ' + st.task, 3000); scheduleRemind(); }, rnd(8, 14) * MIN); }
  try { st.task = localStorage.getItem('rana.task') || ''; } catch (e) { st.task = ''; } scheduleRemind();
  B.on('rana:task', setTask);
  window.RanaFocus = { start: startFocus, stop: () => stopFocus(false), remaining, setTask, clearTask, active: () => !!st.focus, finishNow: () => stopFocus(true) };
})();
