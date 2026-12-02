// brain.js - Rana's state machine, speech, tricks, house, input and the adaptive frame loop.
(function () {
  'use strict';
  const A = window.RanaArt, LN = window.RanaLines, B = window.rana || { send() {}, on() {} };
  const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hero = $('hero'), cv = $('cv'), g = cv.getContext('2d'), bub = $('bubble'), typed = $('typed'), hid = $('hid'), zz = $('zz'),
        btns = $('btns'), sign = $('sign'), houseEl = $('house'), hg = houseEl.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = 48; tmp.height = 54; const tg = tmp.getContext('2d');
  const SC = 2, W = 48, H = 54, HOUSE_L = 24, DOOR_X = HOUSE_L + 60, now = () => performance.now();

  // ---- shuffled decks: every item once before reshuffling, never repeat the last first, saved in localStorage
  class Deck {
    constructor(key, items) { this.key = 'rana.deck.' + key; this.items = items; let s = null;
      try { s = JSON.parse(localStorage.getItem(this.key)); } catch (e) {}
      if (s && s.n === items.length && Array.isArray(s.o)) { this.order = s.o; this.i = s.i; } else this.shuffle(-1); }
    shuffle(last) { const o = [...this.items.keys()];
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      if (o.length > 1 && o[0] === last) [o[0], o[1]] = [o[1], o[0]]; this.order = o; this.i = 0; }
    next() { if (this.i >= this.order.length) this.shuffle(this.order[this.order.length - 1]);
      const k = this.order[this.i++]; try { localStorage.setItem(this.key, JSON.stringify({ n: this.items.length, o: this.order, i: this.i })); } catch (e) {}
      return this.items[k]; }
  }
  const D = { slang: new Deck('slang', LN.slang), jokes: new Deck('jokes', LN.jokes), day: new Deck('day', LN.day), q: new Deck('q', LN.questions), ar: new Deck('ar', LN.ar || ['...']) };
  Object.keys(LN.mood).forEach(k => D['m_' + k] = new Deck('m_' + k, LN.mood[k]));

  const st = { mode: 'idle', x: 400, air: 0, vy: 0, tx: 0, until: 0, legs: 0, dist: 0, blink: false, nextBlink: 0, blinkEnd: 0,
    talking: false, typing: false, drag: false, press: null, floor: innerHeight - 40, wa: { x: 0, y: 0, w: innerWidth, h: innerHeight },
    set: { chatty: 'normal', voice: true, visible: true }, onBat: false, key: '', clickable: false, rate: 125,
    trick: null, lift: 0, armsO: null, lieO: false, swim: false, swimClip: 50, walkMax: 0, gotoRes: null, scene: 'off', wx: {}, panic: false, eatUntil: 0, d: 0, tt: 0, rise: 0, inHouse: false, nap: false, open: false, lit: false, hkey: '', pref: 'auto', base: 'usual',
    matchUntil: 0, nextFit: 0, house: { roof: '#b8432f', wall: '#e9d9b8', plant: true, lights: true, flag: true }, signOn: false };

  // ---- mood by time of day
  function mood() { const h = new Date().getHours();
    if (h >= 23 || h < 6) return { n: 'tired', sp: .8, nap: .35 };
    if (h < 12) return { n: 'sleepy', sp: .85, nap: .15 };
    if (h < 16) return { n: 'hungry', sp: 1, nap: .05 };
    return { n: 'hyped', sp: 1.3, nap: .02 }; }

  // ---- 8-bit blips
  let ac = null;
  function blip() { if (!st.set.voice) return;
    try { ac = ac || new AudioContext(); const o = ac.createOscillator(), v = ac.createGain();
      o.type = 'square'; o.frequency.value = rnd(380, 620); v.gain.value = 0.025; o.connect(v); v.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.04); } catch (e) {} }

  // ---- speech bubble: types out letter by letter; a newer say() cancels an older one
  let tok = 0, spk = null;
  const hooks = { update: [], busy: [], over: [], event: [], click: [], cursor: [], near: [], settings: [], decide: [] };
  const emit = (n, d) => hooks.event.forEach(f => f(n, d));
  // scripted routines (build a snowman, swim, tan...) check seqOk() after every wait; any click, drag or scene change cancels them cleanly
  let seq = 0; const newSeq = () => ++seq, seqOk = n => n === seq;
  const cancelSeq = () => { seq++; st.gotoRes = null; st.armsO = null; st.swim = false; st.lieO = false; };
  function walkTo(x, force) { return new Promise(res => { st.mode = 'goto'; st.tx = clamp(x, 40, st.wa.w - 40); st.dist = 0; st.gotoRes = res; wake(); }); }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function say(text, hold, onTyped, who) {
    const id = ++tok; btns.style.display = 'none'; if (spk && spk !== who) spk.talking = false; spk = who || null;
    const setT = v => { if (who) who.talking = v; else st.talking = v; };
    return new Promise(res => {
      bub.style.display = 'block'; typed.textContent = ''; hid.textContent = text; st.typing = true; wake(); placeBubble();
      let i = 0;
      (function step() {
        if (id !== tok) return res();
        i++; typed.textContent = text.slice(0, i); hid.textContent = text.slice(i);
        setT(i % 4 < 2); if (i % 2 === 0) blip();
        if (i < text.length) return setTimeout(step, 32);
        setT(false); st.typing = false; schedule(); if (onTyped) onTyped(id);
        setTimeout(() => { if (id === tok) hideBubble(); res(); }, hold || 1400 + text.length * 45);
      })();
    });
  }
  function hideBubble() { bub.style.display = 'none'; btns.style.display = 'none'; st.talking = false; if (spk) spk.talking = false; st.typing = false; }
  function timeLine() { const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'), dow = d.getDay();
    if (h < 5) return pick(LN.late).replace('{time}', h + ':' + m);
    if (dow === 5 || dow === 6) return pick(LN.weekend);
    if (h >= 12 && h < 14) return pick(LN.lunch); return D.day.next(); }
  async function joke() {
    const [s, p] = D.jokes.next(); emit('joke'); const a = say(s, 700); const id = tok; await a; if (id !== tok) return;
    await wait(900); if (id !== tok) return; const b = say(p, 1200); const id2 = tok; await b;
    if (id2 === tok && Math.random() < .4) { await wait(500); if (id2 === tok) say(pick(LN.badum), 900); } }

  // ---- yes/no questions
  const ACT = { joke: () => joke(), nap: () => goHome(true), dance: () => startTrick('dance'), pushups: () => startTrick('pushups'), coffee: () => startTrick('coffee'),
    sign: () => startTrick('sign'), phone: () => startTrick('phone'), typing: () => startTrick('typing'), stretch: () => startTrick('stretch'),
    jersey: () => { st.matchUntil = now() + 3 * 3600e3; refreshOutfit(true); }, fit: () => { st.base = pick(A.OUTFIT_NAMES.filter(n => n !== st.base && n !== 'pajamas')); st.nextFit = now() + 180e3; announceFit(); }, feed: () => window.RanaPlay && RanaPlay.openTray(), game: () => window.RanaPlay && RanaPlay.startGame(), water: () => { emit('water'); startTrick('stretch'); }, none: () => {} };
  function ask(q) {
    if (st.mode === 'sleep' || st.inHouse) return; if (!q) { for (let i = 0; i < 12; i++) { q = D.q.next(); if (!q.needs || q.needs === st.scene) break; } }
    say(q.q, 16000, id => {
      btns.innerHTML = ''; btns.style.display = 'flex';
      [[(q.labels || ['YES', 'NO'])[0], q.yes], [(q.labels || ['YES', 'NO'])[1], q.no]].forEach(([label, r]) => { const b = document.createElement('button'); b.textContent = label;
        b.onclick = () => { emit('answer'); say(r[0], 900, () => setTimeout(() => ACT[r[1]] && ACT[r[1]](), 300)); }; btns.appendChild(b); });
      setTimeout(() => { if (id === tok && btns.style.display === 'flex') say(pick(LN.askTimeout)); }, 15000); }); }
  function talkNow() { if (busyMode()) return; const r = Math.random(), m = mood();
    if (st.scene === 'snow' && LN.snow && Math.random() < .2) return say(pick(LN.snow));
    if (st.set.localLang && LN.ar && Math.random() < .25) return say(D.ar.next());
    if (r < .3) say(D.slang.next()); else if (r < .5) { if (Math.random() < .3) ask({ q: pick(LN.jokeAsk), yes: ['Here goes.', 'joke'], no: ['Your loss.', 'none'] }); else joke(); } else if (r < .68) ask(); else if (r < .82) say(D['m_' + m.n].next()); else say(timeLine()); }
  const busyMode = () => st.focus || st.mode === 'scene' || st.mode === 'goto' || st.mode === 'sleep' || st.inHouse || st.mode === 'visit' || st.mode === 'game' || st.mode === 'waitFood';
  function chatLoop() {
    const [a, b] = { quiet: [120, 240], normal: [40, 90], chatty: [15, 30] }[st.set.chatty] || [40, 90];
    setTimeout(() => { if (st.set.visible && !st.drag && bub.style.display === 'none') talkNow(); chatLoop(); }, rnd(a, b) * 1000); }

  // ---- outfits: Auto picks by time/day; a fixed one can be set from the panel (later stage)
  function autoOutfit() { const d = new Date(), h = d.getHours(), dow = d.getDay(), day = h >= 7 && h < 19;
    if (now() < st.matchUntil) return 'jersey'; if (h >= 23 || h < 6) return 'pajamas';
    if (st.scene === 'snow') return 'winter'; if (st.scene === 'rain') return 'rain'; if (st.scene === 'beach') return 'beach';
    if (st.wx.raining) return 'rain'; if (st.wx.snowing || (st.wx.temp != null && st.wx.temp <= 14)) return 'winter';
    if (day && LN.autoDays.galabeya.includes(dow)) return 'galabeya'; if (day && LN.autoDays.suit.includes(dow)) return 'suit'; return 'usual'; }
  function sparkle() { const r = hero.getBoundingClientRect();
    for (let i = 0; i < 5; i++) { const e = document.createElement('div'); e.className = 'sp'; e.textContent = '✦'; document.body.appendChild(e);
      e.style.left = (r.left + rnd(10, r.width - 20)) + 'px'; e.style.top = (r.top + rnd(10, r.height - 30)) + 'px';
      e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2) translateY(-8px)', opacity: 1, offset: .4 }, { transform: 'scale(.6) translateY(-24px)', opacity: 0 }],
        { duration: 700 + i * 90, easing: 'ease-out' }).onfinish = () => e.remove(); } }
  function announceFit() { sparkle(); if (st.mode !== 'sleep' && !st.inHouse) say(pick(LN.fit)); st.key = ''; wake(); }
  function refreshOutfit(announce) { const want = st.pref === 'auto' ? autoOutfit() : st.pref;
    if (want !== st.base && !(st.pref === 'auto' && now() < st.nextFit)) { st.base = want; emit('outfit', want); if (announce) announceFit(); else st.key = ''; } }
  const outfit = () => st.mode === 'sleep' ? 'pajamas' : (st.trick && st.trick.name === 'pushups') ? 'gym' : st.base;

  // ---- tricks
  const TRICKS = { dance: 7000, pushups: 10200, sign: 7000, coffee: 6000, phone: 6500, typing: 7000, stretch: 3000 };
  function startTrick(name) { if (st.mode === 'sleep' || st.inHouse || st.drag) return;
    st.mode = 'trick'; st.legs = 0; st.trick = { name, t0: now(), end: now() + TRICKS[name], n: 0 }; st.key = ''; st.rise = 0;
    if (name === 'sign') { sign.textContent = pick(LN.signs); sign.style.display = 'block'; }
    if (name === 'dance') say(pick(LN.danceStart), 900);
    if (name === 'phone') setTimeout(() => st.trick && st.trick.name === 'phone' && say(pick(LN.phone), 1500), 1500);
    if (name === 'coffee') setTimeout(() => st.trick && st.trick.name === 'coffee' && say(pick(LN.coffee), 1200), 1200);
    if (name === 'typing') setTimeout(() => st.trick && st.trick.name === 'typing' && say(pick(LN.typing), 1500), 1000);
    wake(); }
  function endTrick() { const n = st.trick && st.trick.name; st.trick = null; sign.style.display = 'none'; st.rise = 0; st.key = ''; toIdle();
    if (n === 'pushups') say(pick(LN.pushupsDone)); }
  function updateTrick(t) { const tr = st.trick, el = t - tr.t0;
    if (tr.name === 'dance') st.d = Math.floor(el / 220) % 2;
    else if (tr.name === 'pushups') { const n = Math.floor(el / 1900); st.rise = (Math.floor(el / 950) % 2) ? 0 : 6;
      if (n > tr.n && n <= 5) { tr.n = n; say(String(n), 800); } }
    else st.tt = Math.floor(el / 400) % 2;
    if (t > tr.end) endTrick(); }

  // ---- her house
  function goHome(nap) { if (st.inHouse) return; st.mode = 'goingHome'; st.nap = !!nap; st.tx = DOOR_X; st.dist = 0; st.trick = null; sign.style.display = 'none'; wake(); }
  function enterHouse() { st.mode = 'house'; st.inHouse = true; st.open = true; hero.style.visibility = 'hidden'; hideBubble();
    st.until = now() + rnd(15000, 30000); setTimeout(() => { st.open = false; }, 700); wake(); }
  function exitHouse(knocked) { if (!st.inHouse) return; st.inHouse = false; st.open = true; st.x = DOOR_X; hero.style.visibility = 'visible'; zz.style.display = 'none';
    setTimeout(() => { st.open = false; }, 800); st.mode = 'idle'; startTrick('stretch'); say(pick(knocked ? LN.knock : LN.wake)); }
  const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
  function paintHouse(t) { const smoke = st.inHouse && st.nap ? 1 + (Math.floor(t / 700) % 3) : 0, tw = isNight() ? Math.floor(t / 900) % 2 : 0, lit = st.inHouse || isNight();
    const hs = st.house, key = [st.open, lit, smoke, tw, hs.roof, hs.wall, hs.plant, hs.lights, hs.flag, isNight(), st.scene].join('|'); if (key === st.hkey) return; st.hkey = key;
    A.drawHouse(hg, { snow: st.scene === 'snow', icicles: st.scene === 'snow', open: st.open, lit, smoke, tw, night: isNight(), roof: hs.roof, wall: hs.wall, plant: hs.plant, lights: hs.lights, flag: hs.flag }); }

  // ---- behaviour
  const toIdle = () => { st.mode = 'idle'; st.legs = 0; st.until = now() + rnd(1500, 4000); };
  function decide(m) { if (hooks.decide.some(f => f(m))) return; const r = Math.random(), hy = m.n === 'hyped';
    if (r < m.nap * .5) { st.mode = 'sleep'; st.until = now() + rnd(25000, 45000); zz.style.display = 'block'; st.key = ''; }
    else if (r < m.nap + .06) goHome(Math.random() < .6);
    else if (r < .6) { st.mode = 'walk'; st.tx = rnd(190, Math.min(st.wa.w - 60, st.walkMax || 1e9)); st.dist = 0; }
    else if (r < .78) startTrick(pick(hy ? ['dance', 'dance', 'coffee', 'phone', 'typing', 'stretch'] : ['coffee', 'phone', 'typing', 'stretch', 'sign', 'pushups']));
    else toIdle(); }
  function wakeUp(grumpy) { if (grumpy) emit('woke'); st.mode = 'idle'; zz.style.display = 'none'; st.key = ''; st.until = now() + 1500; say(pick(grumpy ? LN.grumpy : LN.wake)); wake(); }
  let lastFit = 0;
  function update(dt, t) {
    if (t > st.nextBlink) { st.blink = true; st.blinkEnd = t + 140; st.nextBlink = t + rnd(2500, 6000); }
    if (st.blink && t > st.blinkEnd) st.blink = false;
    hooks.update.forEach(f => f(dt, t));
    if (t - lastFit > 1000) { lastFit = t; refreshOutfit(true); }
    if (st.drag) { st.vy = 0; return; }
    if (st.air > 0 || st.vy !== 0) { st.air += st.vy * dt; st.vy -= 0.7 * dt; if (st.air <= 0) { st.air = 0; st.vy = 0; } }
    const m = mood();
    if (st.mode === 'idle') { if (t > st.until && st.air === 0) decide(m); }
    else if (st.mode === 'walk' || st.mode === 'goingHome' || st.mode === 'goto') { const sp = 2.2 * m.sp * dt, d = st.tx - st.x;
      if (Math.abs(d) <= sp) { st.x = st.tx; if (st.mode === 'goingHome') enterHouse(); else if (st.mode === 'goto') { st.mode = 'scene'; st.legs = 0; const r = st.gotoRes; st.gotoRes = null; if (r) r(); } else toIdle(); }
      else { st.x += Math.sign(d) * sp; st.dist += sp; st.legs = (Math.floor(st.dist / 10) % 2) + 1; } }
    else if (st.mode === 'sleep' && t > st.until) wakeUp(false);
    else if (st.mode === 'house' && t > st.until) exitHouse(false);
    else if (st.mode === 'trick') updateTrick(t);
  }

  // ---- drawing (repaint only when the key changes)
  function curPose() { const tr = st.trick, p = { legs: st.mode === 'walk' || st.mode === 'goingHome' || st.mode === 'goto' ? st.legs : 0, bob: false, talk: st.talking, blink: st.blink, arms: 'down', t: st.tt | 0 };
    p.bob = p.legs === 1; if (st.air > 0) p.arms = 'up'; if (st.mode === 'waitFood') p.arms = 'up';
    if (st.mode === 'game') { p.arms = 'up'; p.legs = st.legs; p.bob = p.legs === 1; }
    if ((st.scene === 'rain' || st.wx.raining) && !tr && ['idle', 'walk', 'goingHome', 'visit'].includes(st.mode)) p.arms = 'umbrella';
    if ((st.wx.temp != null && st.wx.temp >= 33) || st.panic) p.sweat = true;
    if (st.armsO) p.arms = st.armsO;
    if (st.eatUntil > now()) p.talk = Math.floor(now() / 150) % 2 === 0;
    if (tr) switch (tr.name) { case 'dance': p.arms = st.d ? 'up' : 'wave'; p.legs = st.d ? 1 : 2; p.bob = !!st.d; break; case 'coffee': p.arms = 'mug'; break;
      case 'phone': p.arms = 'phone'; break; case 'typing': p.arms = 'type'; break; case 'sign': p.arms = 'up'; break; case 'stretch': p.arms = st.tt ? 'up' : 'shrug'; break; }
    return p; }
  function paint() {
    const sl = st.mode === 'sleep', lying = sl || st.lieO || (st.trick && st.trick.name === 'pushups'), p = curPose(), o = outfit();
    const key = [lying, sl, o, JSON.stringify(p)].join('|'); if (key === st.key) return; st.key = key;
    const w = lying ? 54 : W, h = lying ? 48 : H;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w * SC + 'px'; cv.style.height = h * SC + 'px'; }
    g.clearRect(0, 0, w, h);
    if (!lying) return A.drawPerson(g, {}, o, p);
    tg.clearRect(0, 0, 48, 54); A.drawPerson(tg, {}, o, { blink: sl, talk: !sl && st.talking });
    if (sl) { g.fillStyle = '#f4f4f4'; g.fillRect(34, 5, 20, 38); g.fillStyle = '#d4d4d4'; g.fillRect(34, 41, 20, 2); g.fillRect(52, 5, 2, 38); }
    g.save(); g.translate(54, 0); g.rotate(Math.PI / 2); g.drawImage(tmp, 0, 0); g.restore();
    if (sl) { g.fillStyle = '#c9514f'; g.fillRect(0, 10, 33, 31); g.fillStyle = '#e2706c'; g.fillRect(0, 10, 33, 3); g.fillStyle = '#a63f3d'; g.fillRect(0, 22, 33, 2); g.fillRect(0, 32, 33, 2); }
  }
  let pl = '', hl = '', lcp = '';
  function place() {
    const lying = st.mode === 'sleep' || st.lieO || (st.trick && st.trick.name === 'pushups'), w = (lying ? 54 : W) * SC, h = (lying ? 48 : H) * SC;
    const t = `translate(${Math.round(st.x - w / 2)}px,${Math.round(st.floor - h - st.air - st.rise - st.lift)}px)`; if (t !== pl) { pl = t; hero.style.transform = t; }
    const ht = `translate(0,${st.floor - 112}px)`; if (ht !== hl) { hl = ht; houseEl.style.transform = ht; }
    const cp = st.swim ? 'inset(0 0 ' + st.swimClip + 'px 0)' : ''; if (cp !== lcp) { lcp = cp; hero.style.clipPath = cp; }
    const zd = st.mode === 'sleep' ? 'block' : 'none'; if (zz.style.display !== zd) zz.style.display = zd;
    signLogic(); if (bub.style.display !== 'none') placeBubble(h); }
  function signLogic() { let show = false, text = null;
    if (st.focus) { const r = Math.max(0, Math.ceil((st.focus.end - now()) / 1000)); show = true; text = 'FOCUS ' + String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); }
    else if (st.trick && st.trick.name === 'sign') show = true;
    else if (st.task && ['idle', 'walk', 'visit'].includes(st.mode)) { show = true; text = 'TO DO: ' + (st.task.length > 26 ? st.task.slice(0, 25) + '...' : st.task); }
    const want = show ? 'block' : 'none'; if (sign.style.display !== want) sign.style.display = want; if (text !== null && sign.textContent !== text) sign.textContent = text; }
  function placeBubble(h) { const bw = bub.offsetWidth, bh = bub.offsetHeight;
    const sx = spk ? spk.x : st.x, hh = spk ? 108 : (h || (st.mode === 'sleep' ? 96 : H * SC)), air = spk ? 0 : st.air + st.rise + st.lift;
    const l = clamp(sx - bw / 2, 8, innerWidth - bw - 8), up = !spk && sign.style.display === 'block' ? 44 : 0; bub.style.left = l + 'px';
    bub.style.top = Math.max(6, st.floor - hh - air - up - bh - 16) + 'px'; bub.style.setProperty('--tx', clamp(sx - l, 18, bw - 18) + 'px'); }

  // ---- adaptive frame rate: full while moving/typing/dragging/dancing/push-ups, 30 walking, 10 idle, 3 asleep; x1.5 slower on battery
  let timer = 0, raf = 0, last = performance.now();
  function fps() { const tn = st.trick && st.trick.name;
    let f = (st.drag || st.air > 0 || st.typing || tn === 'dance' || tn === 'pushups' || hooks.busy.some(f => f())) ? 60 : (st.mode === 'walk' || st.mode === 'goingHome' || st.mode === 'goto') ? 30 : (st.mode === 'sleep' || st.mode === 'house') ? 3 : 10;
    if (st.onBat && f < 60) f /= 1.5; return f; }
  function schedule() { clearTimeout(timer); cancelAnimationFrame(raf);
    if (!st.set.visible) { timer = setTimeout(schedule, 1000); return; }
    const f = fps(); if (f >= 60) raf = requestAnimationFrame(frame); else timer = setTimeout(() => { raf = requestAnimationFrame(frame); }, 1000 / f); }
  const wake = schedule;
  function frame(t) { const dt = Math.min((t - last) / 16.67, 4); last = t; update(dt, t); paint(); paintHouse(t); place(); schedule(); }

  // ---- input: the main process feeds cursor positions; click-through is off only over her, a bubble or the house
  const inR = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  const overAny = (x, y) => inR(hero, x, y) || inR(houseEl, x, y) || (bub.style.display !== 'none' && inR(bub, x, y)) || hooks.over.some(f => f(x, y));
  B.on('rana:cursor', p => {
    st.cursor = p; hooks.cursor.forEach(f => f(p)); const o = overAny(p.x, p.y); if (o !== st.clickable) { st.clickable = o; B.send('rana:clickable', o); }
    const r = hero.getBoundingClientRect(), near = o || st.drag || Math.hypot(p.x - (r.left + r.width / 2), p.y - (r.top + r.height / 2)) < 180 || hooks.near.some(f => f(p));
    const rate = near ? 16 : 125; if (rate !== st.rate) { st.rate = rate; B.send('rana:rate', rate); } });
  addEventListener('mousedown', e => { if (!st.inHouse && st.mode !== 'game' && !st.focus && inR(hero, e.clientX, e.clientY) && !(bub.style.display !== 'none' && inR(bub, e.clientX, e.clientY)))
    st.press = { x: e.clientX, y: e.clientY, moved: false, dx: st.x - e.clientX }; });
  addEventListener('mousemove', e => { const p = st.press; if (!p) return;
    if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5) { p.moved = true; st.drag = true; st.vy = 0; zz.style.display = 'none';
      cancelSeq(); st.trick = null; sign.style.display = 'none'; st.rise = 0; st.mode = 'idle'; st.legs = 0; st.key = ''; say(pick(LN.putDown)); wake(); }
    if (st.drag) { st.x = clamp(e.clientX + p.dx, 40, innerWidth - 40); st.air = Math.max(0, st.floor - e.clientY - H); } });
  addEventListener('mouseup', e => { const p = st.press; st.press = null; if (!p) return;
    if (st.drag) { st.drag = false; st.until = now() + 2500; wake(); return; }
    if (st.mode === 'sleep') return wakeUp(true);
    if (st.mode === 'visit' || st.mode === 'waitFood' || st.mode === 'game' || st.focus) return;
    if (st.mode === 'goto') { cancelSeq(); st.mode = 'idle'; }
    cancelSeq(); emit('click'); if (hooks.click.some(f => f())) return;
    st.trick = null; sign.style.display = 'none'; st.rise = 0; st.vy = 9; st.mode = 'idle'; st.legs = 0; st.until = now() + 3000; st.key = ''; wake();   // jump, say hi, then talk
    say(pick(LN.hi), 500).then(() => { if (st.mode !== 'sleep') (Math.random() < .5 ? ask() : Math.random() < .6 ? joke() : ask({ q: 'Wanna play Catch the coffee?', yes: ['30 seconds. Go!', 'game'], no: ['Chicken.', 'none'] })); }); });
  addEventListener('click', e => { if (inR(houseEl, e.clientX, e.clientY) && !inR(hero, e.clientX, e.clientY)) { if (st.inHouse) exitHouse(true); else { st.open = true; setTimeout(() => { st.open = false; }, 500); } } });

  // ---- messages from the main process
  const applySettings = s => { Object.assign(st.set, s); if (s.outfit) { st.pref = s.outfit; refreshOutfit(false); } if (s.house) Object.assign(st.house, s.house); houseEl.style.display = s.showHouse === false || s.visible === false ? 'none' : 'block'; st.hkey = ''; hero.style.display = s.visible === false ? 'none' : 'block';
    if (s.visible === false) hideBubble(); hooks.settings.forEach(f => f(s)); schedule(); };
  B.on('rana:settings', applySettings);
  B.on('rana:power', b => { st.onBat = !!b; schedule(); });
  B.on('rana:display', d => { st.wa = d.workArea; st.floor = d.workArea.y + d.workArea.h; st.x = clamp(st.x, 190, st.wa.w - 60); place(); });

  st.base = autoOutfit(); st.nextBlink = now() + 2000; toIdle(); paint(); paintHouse(now()); place(); schedule(); chatLoop();
  setTimeout(() => say(pick(LN.greet)), 1500);
  window.RanaCore = { st, hooks, emit, ACT, walkTo, newSeq, seqOk, cancelSeq, applySettings, busyMode, hideBubble, refreshOutfit, sleep: () => { if (!st.inHouse) { st.mode = 'sleep'; st.trick = null; st.until = now() + rnd(25000, 45000); zz.style.display = 'block'; st.key = ''; wake(); } }, setPref: n => { st.pref = n; refreshOutfit(true); }, joke, talkNow, mood, D, say, wait, rnd, pick, clamp, inR, Deck, toIdle, wake, now, startTrick, floor: () => st.floor, width: () => innerWidth };
  window.__rana = { st, say, joke, ask, talkNow, startTrick, goHome, exitHouse, wake, setOutfit: n => { st.pref = n; st.base = n; st.key = ''; wake(); },
    mode: m => { st.mode = m; st.until = now() + 60000; zz.style.display = m === 'sleep' ? 'block' : 'none'; st.key = ''; wake(); } };
})();
