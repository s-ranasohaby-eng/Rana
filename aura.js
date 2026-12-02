// aura.js - daily + all-time aura, levels (just for show), streak, and every badge. Pop-ups queue so two never overlap.
(function () {
  'use strict';
  const C = window.RanaCore, A = window.RanaArt, { st, hooks, say, pick } = C, KEY = 'rana.aura';
  const TITLES = ['NPC', 'Side quest', 'Rookie', 'Locked in', 'Main character', 'Aura farmer', 'Him', 'Lowkey legend', 'Final boss', 'Rana certified'];
  const need = n => 200 * n * (n - 1), levelOf = t => { let n = 1; while (need(n + 1) <= t) n++; return n; }, titleOf = n => TITLES[Math.min(n, TITLES.length) - 1];
  const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => ymd(new Date()), yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); };
  const blankDay = () => ({ aura: 0, active: 0, focus: 0, jokes: 0, buddies: 0, feeds: 0, coffee: 0, water: 0, early: 0, night: 0, badges: [] });
  const blankC = () => ({ clicks: 0, jokes: 0, snowmen: 0, plow: 0, puddles: 0, strikes: 0, castles: 0, coffee: 0, todo: 0, wake: 0, weekendMin: 0, hydStreak: 0, hydLast: '', tan: 0, frenzy: 0, kaiju: 0, rage: 0, grass: 0 });
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = Object.assign({ total: 0, days: {}, streak: 0, best: 0, lastStreak: '', c: blankC(), outfits: [], met: [], badges: {} }, S || {}); S.c = Object.assign(blankC(), S.c);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const D = () => S.days[today()] || (S.days[today()] = blankDay());
  const on = () => st.set.aura !== false;
  const total = () => S.total;

  // ---- badge definitions
  const DAILY = [
    ['lock1', 'Locked in 1 hour', 'Active for an hour today', d => d.active >= 3600], ['lock2', 'Locked in 2 hours', 'Active for two hours today', d => d.active >= 7200],
    ['focusW', 'Focus mode W', 'Finish a focus session', d => d.focus >= 1], ['triple', 'Triple lock-in', 'Finish 3 focus sessions in a day', d => d.focus >= 3],
    ['hydrated', 'Hydrated king', 'Say yes to 3 water breaks', d => d.water >= 3], ['early', 'Early bird', 'Be active before 7am', d => d.early >= 1],
    ['night', 'Night owl', 'Be active after midnight', d => d.night >= 1], ['social', 'Social butterfly', 'Meet 3 buddies in a day', d => d.buddies >= 3],
    ['bad5', 'Survived 5 bad jokes', 'Hear 5 jokes in a day', d => d.jokes >= 5], ['chef', 'Personal chef', 'Feed Rana 5 times in a day', d => d.feeds >= 5],
    ['coffee10', 'Coffee catcher', 'Catch 10 coffees in a day', d => d.coffee >= 10]];
  const ALLTIME = [
    ['streak3', '3 day streak', 'Be active 3 days in a row', 3, () => S.streak], ['streak7', '7 day streak', 'Be active 7 days in a row', 7, () => S.streak],
    ['streak30', '30 day streak', 'Be active 30 days in a row', 30, () => S.streak], ['todo5', 'To-do slayer', 'Clear 5 signs', 5, () => S.c.todo],
    ['clicks100', 'Rana whisperer', 'Click Rana 100 times', 100, () => S.c.clicks], ['fit', 'Fit check', 'Wear every outfit', A.OUTFIT_NAMES.length, () => S.outfits.length],
    ['squad', 'Full squad', 'Meet every buddy', A.BUDDY_KINDS.length, () => S.met.length], ['caf100', 'Caffeine addict', 'Catch 100 coffees', 100, () => S.c.coffee],
    ['joke25', 'Joke enjoyer', 'Hear 25 jokes', 25, () => S.c.jokes], ['weekend', 'Weekend warrior', 'An hour active on your weekend days', 60, () => Math.floor(S.c.weekendMin)],
    ['hydStreak', 'Hydration streak', 'Hydrated 5 days in a row', 5, () => S.c.hydStreak], ['grass', 'Touched grass', 'A 10 minute break after 2 hours locked in', 1, () => S.c.grass],
    ['snow3', 'Frosty architect', 'Build 3 snowmen', 3, () => S.c.snowmen], ['plow', 'Survived the plow', 'Dodge the snowplow', 1, () => S.c.plow],
    ['splash10', 'Splash zone', '10 puddle jumps', 10, () => S.c.puddles], ['storm5', 'Storm chaser', '5 lightning strikes', 5, () => S.c.strikes],
    ['castle3', 'Sand architect', 'Build 3 sandcastles', 3, () => S.c.castles], ['bum', 'Beach bum', 'Let Rana tan on the towel', 1, () => S.c.tan]];
  const SECRET = [
    ['rage', 'Rage clicker', 'Click Rana 10 times in 8 seconds', 1, () => S.c.rage], ['sleep20', 'Let her sleep', 'Wake her up 20 times', 20, () => S.c.wake],
    ['frenzy', 'Feeding frenzy', 'Feed her when she is full', 1, () => S.c.frenzy], ['kaiju', 'Kaiju', 'Wreck a sandcastle with the beach ball', 1, () => S.c.kaiju]];

  // ---- pop-ups (queued) + jingle
  const popEl = document.createElement('div'); popEl.id = 'pop'; document.body.appendChild(popEl); let queue = [], showing = false;
  function jingle() { if (st.set.voice === false) return; try { const ac = new AudioContext(); [523, 659, 784, 1047].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = f; g.gain.value = 0.04; g.gain.setValueAtTime(0.04, ac.currentTime + i * .1 + .08); g.gain.linearRampToValueAtTime(0, ac.currentTime + i * .1 + .16);
    o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + i * .1); o.stop(ac.currentTime + i * .1 + .18); }); } catch (e) {} }
  function pop(kind, title, sub) { queue.push({ kind, title, sub }); next(); }
  function next() { if (showing || !queue.length) return; showing = true; const p = queue.shift();
    popEl.innerHTML = ''; const a = document.createElement('div'); a.className = 'pk'; a.textContent = p.kind; const b = document.createElement('div'); b.className = 'pt'; b.textContent = p.title;
    const c = document.createElement('div'); c.className = 'ps'; c.textContent = p.sub || ''; popEl.append(a, b, c); popEl.style.display = 'block'; jingle();
    popEl.animate([{ transform: 'translate3d(0,-30px,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1, offset: .12 }, { transform: 'translate3d(0,0,0)', opacity: 1, offset: .88 }, { transform: 'translate3d(0,-30px,0)', opacity: 0 }], { duration: 3400 })
      .onfinish = () => { popEl.style.display = 'none'; showing = false; setTimeout(next, 250); }; }

  // ---- awarding
  let onChange = () => {}, newBadge = false;
  function award(kind, id, name, sub) { if (kind === 'day') D().badges.push(id); else S.badges[id] = today(); newBadge = true; pop(kind === 'day' ? 'DAILY BADGE' : kind === 'sec' ? 'SECRET BADGE' : 'BADGE UNLOCKED', name, sub); add(10, 'badge', true); }
  function check() { if (!on()) return; const d = D();
    DAILY.forEach(([id, n, s, f]) => { if (!d.badges.includes(id) && f(d)) award('day', id, n, s); });
    ALLTIME.forEach(([id, n, s, goal, val]) => { if (!S.badges[id] && val() >= goal) award('all', id, n, s); });
    SECRET.forEach(([id, n, s, goal, val]) => { if (!S.badges[id] && val() >= goal) award('sec', id, n, s); }); }
  function add(points, why, quiet) { if (!on()) return; const before = levelOf(S.total); S.total += points; D().aura += points; const after = levelOf(S.total);
    if (after > before) { pop('LEVEL UP', 'Level ' + after, titleOf(after)); if (!quiet || true) { setTimeout(() => { say('Level ' + after + ': ' + titleOf(after) + '!', 1800); C.startTrick('dance'); }, 600); } }
    if (!quiet) check(); save(); onChange(); }

  // ---- events from the rest of the app
  const clickTimes = [];
  hooks.event.push((name, data) => { if (!on()) return; const d = D();
    switch (name) {
      case 'joke': S.c.jokes++; d.jokes++; add(2); break;
      case 'answer': add(3); break;
      case 'click': { S.c.clicks++; const t = Date.now(); clickTimes.push(t); while (clickTimes.length && t - clickTimes[0] > 8000) clickTimes.shift(); if (clickTimes.length >= 10 && !S.c.rage) S.c.rage = 1; check(); save(); break; }
      case 'woke': S.c.wake++; check(); save(); break;
      case 'outfit': if (!S.outfits.includes(data)) S.outfits.push(data); check(); save(); break;
      case 'buddy': d.buddies++; if (!S.met.includes(data)) S.met.push(data); add(10); break;
      case 'feed': d.feeds++; add(5); break;
      case 'feedFull': S.c.frenzy = 1; check(); save(); break;
      case 'game': d.coffee += data.score; S.c.coffee += data.score; add(Math.round(data.score * 1.5)); break;
      case 'focus': d.focus++; add(50); break;
      case 'todo': S.c.todo++; add(10); break;
      case 'water': d.water++; if (d.water === 3) { S.c.hydStreak = S.c.hydLast === yesterday() ? S.c.hydStreak + 1 : 1; S.c.hydLast = today(); } add(5); break;
      case 'snowman': S.c.snowmen++; add(15); break; case 'plow': S.c.plow++; add(10); break; case 'puddle': S.c.puddles++; add(5); break;
      case 'strike': S.c.strikes++; add(3); break; case 'castle': S.c.castles++; add(10); break; case 'tan': S.c.tan++; add(10); break; case 'kaiju': S.c.kaiju++; add(10); break;
    } });

  // ---- active time: the main process reports system idle seconds every 10 s
  let run = 0, minute = 0;
  function tickIdle(idle) { if (!on()) return; const d = D(), now = new Date(), h = now.getHours(), dow = now.getDay();
    if (idle < 60) { d.active += 10; run += 10; minute += 10; if (h < 7) d.early = 1; if (h < 4) d.night = 1; if (dow === 5 || dow === 6) S.c.weekendMin += 10 / 60;
      if (minute >= 60) { minute = 0; add(2, 'active', true); }
      if (d.active >= 900 && S.lastStreak !== today()) { S.streak = S.lastStreak === yesterday() ? S.streak + 1 : 1; S.lastStreak = today(); S.best = Math.max(S.best, S.streak); } }
    else if (idle >= 600) { if (run >= 7200) S.c.grass = 1; run = 0; }
    check(); save(); onChange(); }
  if (window.rana) window.rana.on('rana:idle', tickIdle);

  const last7 = () => { const a = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = ymd(d); a.push({ key: k, label: 'SMTWTFS'[d.getDay()], aura: (S.days[k] || {}).aura || 0 }); } return a; };
  const streakNow = () => (S.lastStreak === today() || S.lastStreak === yesterday()) ? S.streak : 0;
  window.RanaAura = { S, DAILY, ALLTIME, SECRET, TITLES, add, check, tickIdle, need, levelOf, titleOf, total, today, last7, streak: streakNow, day: D, save,
    setOnChange: f => { onChange = f; }, hasNew: () => newBadge, clearNew: () => { newBadge = false; }, pop,
    info() { const n = levelOf(S.total), a = need(n), b = need(n + 1); return { level: n, title: titleOf(n), into: S.total - a, span: b - a, toNext: b - S.total, total: S.total, today: D().aura }; } };
  A.OUTFIT_NAMES.includes(st.base) && !S.outfits.includes(st.base) && S.outfits.push(st.base);
})();
