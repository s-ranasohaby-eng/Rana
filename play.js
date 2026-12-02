// play.js - feeding (the snack tray) and the Catch the coffee mini-game.
(function () {
  'use strict';
  const C = window.RanaCore, { st, hooks, say, wait, rnd, pick, clamp, inR } = C;
  const FOODS = ['🍕', '🌯', '🍲', '🍩', '☕', '🍉', '🧆'], tray = document.getElementById('tray'), foods = tray.querySelector('.foods'), hud = document.getElementById('hud');
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let trayOpen = false, closeT = 0, drag = null;

  // ---- eating
  const mouth = () => ({ x: st.x, y: C.floor() - 108 - st.air + 44 });
  function full() { const t = Date.now() - 30 * 60000, a = get('rana.snacks', []).filter(x => x > t); put('rana.snacks', a); return a.length >= 4; }
  function eat(emoji) { C.emit('feed'); const a = get('rana.snacks', []); a.push(Date.now()); put('rana.snacks', a);
    st.eatUntil = C.now() + 1400; st.key = ''; C.wake(); say(pick(window.RanaLines.eat), 900); setTimeout(() => { st.key = ''; }, 1500); }
  function toss(emoji, x0, y0, onDone) {
    const e = document.createElement('div'); e.className = 'fly'; e.textContent = emoji; document.body.appendChild(e);
    const m = mouth(), kf = [], n = 14;
    for (let i = 0; i <= n; i++) { const u = i / n; kf.push({ transform: `translate3d(${x0 + (m.x - 13 - x0) * u}px,${y0 + (m.y - 13 - y0) * u - 120 * u * (1 - u) * 2}px,0) rotate(${u * 360}deg) scale(${1 - u * .5})` }); }
    e.animate(kf, { duration: 650, easing: 'linear' }).onfinish = () => { e.remove(); onDone(); }; }
  function feed(emoji, x0, y0) {
    if (full()) { say(pick(window.RanaLines.full), 1400); const n = (+localStorage.getItem('rana.feedFull') || 0) + 1; localStorage.setItem('rana.feedFull', n); C.emit('feedFull'); return; }
    toss(emoji, x0, y0, () => eat(emoji)); }

  // ---- the tray
  FOODS.forEach(f => { const b = document.createElement('div'); b.className = 'f'; b.textContent = f; b.dataset.f = f; foods.appendChild(b); });
  function openTray() { if (trayOpen || st.inHouse || st.mode === 'sleep' || st.mode === 'game' || st.mode === 'visit') return;
    trayOpen = true; st.mode = 'waitFood'; st.trick = null; st.legs = 0; st.rise = 0; st.key = ''; document.getElementById('sign').style.display = 'none';
    tray.style.display = 'block'; const w = tray.offsetWidth, h = tray.offsetHeight, right = st.x + 60 + w < innerWidth - 8;
    tray.style.transform = `translate(${right ? st.x + 60 : st.x - 60 - w}px,${C.floor() - h - 8}px)`;
    say(pick(window.RanaLines.feedAsk), 6000); C.wake(); clearTimeout(closeT); closeT = setTimeout(closeTray, 25000); }
  function closeTray() { if (!trayOpen) return; trayOpen = false; tray.style.display = 'none'; clearTimeout(closeT); if (st.mode === 'waitFood') { st.key = ''; C.toIdle(); } C.wake(); }
  document.getElementById('trx').onclick = closeTray;
  tray.addEventListener('mousedown', e => { const f = e.target.closest('.f'); if (!f) return; drag = { f: f.dataset.f, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, r: f.getBoundingClientRect() }; e.stopPropagation(); });
  addEventListener('mousemove', e => { if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.moved = true; const g = document.createElement('div'); g.className = 'fly'; g.textContent = drag.f; document.body.appendChild(g); drag.ghost = g; }
    if (drag.ghost) drag.ghost.style.transform = `translate3d(${e.clientX - 13}px,${e.clientY - 13}px,0)`; });
  addEventListener('mouseup', e => { if (!drag) return; const d = drag; drag = null;
    if (!d.moved) return feed(d.f, d.r.left + 8, d.r.top + 4);
    d.ghost.remove(); const m = mouth(); if (Math.hypot(e.clientX - st.x, e.clientY - (C.floor() - 54 - st.air)) < 130) { if (full()) feed(d.f, e.clientX, e.clientY); else eat(d.f); } });
  addEventListener('mousedown', e => { if (trayOpen && !inR(tray, e.clientX, e.clientY) && !inR(document.getElementById('hero'), e.clientX, e.clientY)) closeTray(); }, true);
  hooks.over.push((x, y) => trayOpen && inR(tray, x, y));
  hooks.busy.push(() => C.now() < st.eatUntil || !!game);

  // delivery guy hands her food
  async function deliver(b, emoji) { const r = { x: b.x, y: C.floor() - 90 }; await new Promise(res => toss(emoji, r.x, r.y, () => { eat(emoji); res(); })); await wait(1600); }

  // ---- Catch the coffee: 30 seconds, cups fall, she follows the mouse
  let game = null;
  function startGame() { if (game || st.inHouse || st.mode === 'sleep' || st.mode === 'visit') return; closeTray();
    st.mode = 'game'; st.trick = null; st.rise = 0; st.legs = 0; st.key = ''; document.getElementById('sign').style.display = 'none';
    game = { t0: C.now(), end: C.now() + 30000, score: 0, miss: 0, cups: [], next: C.now() + 900 }; hud.style.display = 'block';
    say('Catch the coffee! Move your mouse.', 1800); C.wake(); }
  function splash(x) { const e = document.createElement('div'); e.className = 'fly'; e.textContent = '💦'; e.style.fontSize = '20px'; document.body.appendChild(e);
    e.animate([{ transform: `translate3d(${x - 10}px,${C.floor() - 24}px,0) scale(.5)`, opacity: 1 }, { transform: `translate3d(${x - 10}px,${C.floor() - 40}px,0) scale(1.4)`, opacity: 0 }], { duration: 600 }).onfinish = () => e.remove(); }
  function finish() { game.cups.forEach(c => c.el.remove()); const best = Math.max(get('rana.coffeeBest', 0), game.score); put('rana.coffeeBest', best);
    put('rana.coffeeCaught', get('rana.coffeeCaught', 0) + game.score); const s = game.score; C.emit('game', { score: s }); game = null; hud.style.display = 'none'; st.key = ''; C.toIdle();
    say(`Score ${s}! Best ${best}.`, 2400); }
  hooks.update.push((dt, t) => { if (!game) return;
    const cx = st.cursor ? st.cursor.x : st.x, d = cx - st.x, sp = 4.5 * dt;                  // follow the mouse
    if (Math.abs(d) > 4) { st.x += Math.sign(d) * Math.min(sp, Math.abs(d)); st.dist = (st.dist || 0) + sp; st.legs = (Math.floor(st.dist / 9) % 2) + 1; } else st.legs = 0;
    st.x = clamp(st.x, 60, innerWidth - 60);
    if (t > game.next) { game.next = t + rnd(650, 1050); const el = document.createElement('div'); el.className = 'fly'; el.textContent = '☕'; document.body.appendChild(el);
      game.cups.push({ el, x: rnd(60, innerWidth - 60), y: -30, v: rnd(3, 5.2) }); }
    const headY = C.floor() - 108 - st.air + 14;
    for (let i = game.cups.length - 1; i >= 0; i--) { const c = game.cups[i]; c.y += c.v * dt; c.el.style.transform = `translate3d(${c.x - 13}px,${c.y}px,0)`;
      if (c.y + 20 >= headY && c.y <= headY + 50 && Math.abs(c.x - st.x) < 44) { game.score++; c.el.remove(); game.cups.splice(i, 1); }
      else if (c.y >= C.floor() - 22) { game.miss++; splash(c.x); c.el.remove(); game.cups.splice(i, 1); } }
    hud.textContent = `COFFEE ${game.score}   ${Math.max(0, Math.ceil((game.end - t) / 1000))}s   BEST ${get('rana.coffeeBest', 0)}`;
    if (t > game.end) finish(); });
  window.RanaPlay = { openTray, closeTray, startGame, deliver, eat };
})();
