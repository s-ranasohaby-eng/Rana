// snow2.js - snowballs that stack into snowmen, the dress-up panel, the snowplow, and Rana's snow tricks.
(function () {
  'use strict';
  const C = window.RanaCore, SA = window.SnowArt, S = window.RanaSnow, LN = window.RanaLines, { st, hooks, say, wait, rnd, pick, clamp, inR } = C;
  const SC = 2; let balls = [], mans = [], plow = null, on = false, uid = 0, drag = null, raf = 0, timer = 0, last = 0, nextBall = 0, nextPlow = 0, nextAct = 0, lastDodge = 0;
  const now = () => performance.now(), floorY = x => st.floor - S.heightAt(x);
  const mk = (cls, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = cls; c.style.cssText = `position:absolute;left:0;top:0;width:${w * SC}px;height:${h * SC}px;image-rendering:pixelated;will-change:transform;z-index:3`; document.body.appendChild(c); return c; };

  // ---------- snowballs ----------
  function addBall(x, y, r) { r = r || Math.round(rnd(10, 14)); if (balls.length >= 6) return null;
    const el = SA.ball(r); el.style.cssText = `position:absolute;left:0;top:0;image-rendering:pixelated;will-change:transform;z-index:3;width:${el.width * 1}px;height:${el.height * 1}px`; document.body.appendChild(el);
    const b = { id: ++uid, x, y, r, vx: 0, vy: 0, el, below: null, above: null, on: null }; balls.push(b); place(b); wakeLoop(); return b; }
  const place = b => { b.el.style.transform = `translate3d(${Math.round(b.x - b.r - 1)}px,${Math.round(b.y - b.r - 1)}px,0)`; };
  const top = b => { while (b.above) b = b.above; return b; };
  function release(b) { if (b.below) { b.below.above = null; b.below = null; } if (b.above) { b.above.below = null; const a = b.above; b.above = null; a.on = null; } b.on = null; }
  function removeBall(b) { release(b); b.el.remove(); balls.splice(balls.indexOf(b), 1); }
  function chainOf(b) { while (b.below) b = b.below; const c = [b]; while (b.above) { b = b.above; c.push(b); } return c; }
  function maybeSnowman(b) { const c = chainOf(b); if (c.length < 3) return; const base = c[0], x = base.x, y = base.y + base.r; c.forEach(removeBall); addMan(x, y); }

  // ---------- snowmen ----------
  function addMan(x, y) { const el = mk('man', 32, 54), m = { x, y, cfg: { hat: 'none', face: 'classic', body: 'sticks', cloth: 'none' }, el }; SA.snowman(el.getContext('2d'), m.cfg); mans.push(m); placeMan(m);
    C.emit('snowman'); say(pick(LN.snowmanNew), 1800); wakeLoop(); return m; }
  const placeMan = m => { m.y = floorY(m.x); m.el.style.transform = `translate3d(${Math.round(m.x - 32)}px,${Math.round(m.y - 108)}px,0)`; };
  function breakMan(m) { m.el.remove(); mans.splice(mans.indexOf(m), 1); [14, 11, 8].reduce((yy, r, i) => { const b = addBall(m.x + rnd(-6, 6), m.y - yy - r - 4, r); if (b) { b.vx = rnd(-3, 3); b.vy = -rnd(3, 6); } return yy + 2 * r; }, 0); S.spray(m.x, m.y - 30, 10, 0); }

  // ---------- physics ----------
  function supports(b) { const out = [{ y: floorY(b.x), on: 'floor' }];
    for (const [k, s] of S.shelves) { if (k === 'floor') continue; const seg = s.segs.find(([a, e]) => b.x >= a && b.x <= e); if (!seg) continue; const c = Math.floor((b.x - s.x) / 3); out.push({ y: s.y - Math.min(s.h[c] || 0, 14), on: k, shelf: s }); }
    for (const o of balls) { if (o === b) continue; const t = top(o); if (t === b || chainOf(b).includes(t)) continue; if (Math.abs(t.x - b.x) < (t.r + b.r) * .75) out.push({ y: t.y - t.r, on: t, ball: t }); }
    return out; }
  function stepBalls(dt) { let moving = false;
    for (const b of balls) {
      if (drag && drag.b === b) { moving = true; continue; }
      if (b.below) { b.x = b.below.x; b.y = b.below.y - b.below.r - b.r; place(b); continue; }                   // stacked: follows the ball under it
      if (b.on != null) {                                                                                         // resting on the floor pile or a window top
        let target = null;
        if (b.on === 'floor') target = floorY(b.x) - b.r;
        else { const sh = S.shelves.get(b.on), seg = sh && sh.segs.find(([a, e]) => b.x >= a && b.x <= e); if (seg) target = sh.y - Math.min(sh.h[Math.floor((b.x - sh.x) / 3)] || 0, 14) - b.r; else b.on = null; }
        if (b.on != null) { if (Math.abs(b.y - target) > .5) { b.y += clamp(target - b.y, -1, 2); place(b); moving = true; } if (Math.abs(b.vx) < .05) { b.vx = 0; continue; } } }
      moving = true; const pb = b.y + b.r; b.vy += 0.5 * dt; b.vx *= Math.pow(.97, dt); b.x = clamp(b.x + b.vx * dt, 14, innerWidth - 14); b.y += b.vy * dt; b.on = null; const nb = b.y + b.r;
      const cand = supports(b).filter(s => pb <= s.y + 3 && nb >= s.y).sort((a, c) => a.y - c.y)[0];
      if (cand) { b.y = cand.y - b.r; b.vy = 0; if (cand.ball) { if (cand.ball === b) continue; b.below = cand.ball; cand.ball.above = b; b.x = cand.ball.x; b.on = 'ball'; b.vx = 0; maybeSnowman(b); } else { b.on = cand.on; b.vx *= .3; } }
      else if (b.y > innerHeight + 40) { removeBall(b); continue; }
      place(b); }
    return moving; }

  // ---------- plow ----------
  function callPlow() { if (plow || !on) return; const el = mk('plow', 56, 34), mound = mk('mound', 40, 24); plow = { x: -70, f: 0, carry: 0, el, mound, ctx: el.getContext('2d'), mctx: mound.getContext('2d'), dodged: false, last: -70 }; SA.plow(plow.ctx, 0); wakeLoop(); }
  function stepPlow(dt) { const p = plow, f = S.shelves.get('floor'); p.last = p.x; p.x += 3.4 * dt; p.f = Math.floor(p.x / 14) % 2;
    if (f) { for (let c = Math.max(0, Math.floor(p.last / 3)); c <= Math.min(f.h.length - 1, Math.floor((p.x + 22) / 3)); c++) { p.carry += f.h[c]; f.h[c] = 0; } S.touch(); }
    if (Math.random() < .35) S.spray(p.x + 60, st.floor - 8, 2, 4);
    balls.forEach(b => { if (!b.below && Math.abs(b.x - (p.x + 70)) < 26 && b.y + b.r > st.floor - 50) { b.vx = 7; b.vy = -4; b.on = null; if (b.above) release(b); } });
    if (Math.abs(p.x + 20 - st.x) < 150 && !p.dodged && !['sleep'].includes(st.mode) && !st.inHouse) { p.dodged = true; C.cancelSeq(); if (st.mode !== 'game') { st.mode = 'idle'; st.trick = null; st.until = now() + 2000; st.vy = 11; say(pick(LN.plow), 1400); C.emit('plow'); st.key = ''; C.wake(); } }
    const mh = Math.min(24, Math.round(p.carry / 40)); p.mctx.clearRect(0, 0, 40, 24); for (let i = 0; i < 40; i++) { const h = Math.round(mh * Math.sin(Math.PI * (i + 1) / 41)); if (h > 0) { p.mctx.fillStyle = '#e8f0fc'; p.mctx.fillRect(i, 24 - h, 1, h); p.mctx.fillStyle = '#fff'; p.mctx.fillRect(i, 24 - h, 1, Math.min(2, h)); } }
    if (p.f !== p.fd) { p.fd = p.f; SA.plow(p.ctx, p.f); }
    p.el.style.transform = `translate3d(${Math.round(p.x - 20)}px,${st.floor - 60}px,0)`; p.mound.style.transform = `translate3d(${Math.round(p.x + 100)}px,${st.floor - 48}px,0)`;
    if (p.x > innerWidth + 120) { p.el.remove(); p.mound.remove(); plow = null; } }

  // ---------- Rana in the snow ----------
  async function buildSnowman() { if (!on || st.focus || ['sleep', 'game', 'visit', 'waitFood'].includes(st.mode) || st.inHouse) return; const my = C.newSeq(); say("Snowman time!", 1200);
    const tx = clamp(st.x > innerWidth / 2 ? st.x - 110 : st.x + 110, 200, innerWidth - 80); await C.walkTo(st.x > tx ? tx + 80 : tx - 80); if (!C.seqOk(my)) return;
    st.armsO = 'up'; st.key = ''; const before = mans.length;
    for (const r of [14, 11, 8]) { if (!C.seqOk(my)) return; addBall(tx, -20, r); await wait(1300); }
    for (let i = 0; i < 8 && mans.length === before && C.seqOk(my); i++) await wait(400); if (!C.seqOk(my)) return; st.armsO = null; st.key = ''; C.toIdle(); }
  async function kickMan() { if (!on || !mans.length || st.focus || ['sleep', 'game', 'visit', 'waitFood'].includes(st.mode) || st.inHouse) return; const my = C.newSeq(), m = pick(mans);
    await C.walkTo(m.x + (st.x > m.x ? 70 : -70)); if (!C.seqOk(my) || !mans.includes(m)) return; st.armsO = 'wave'; st.key = ''; say(pick(LN.snowKick), 900); await wait(700); if (!C.seqOk(my)) return;
    if (mans.includes(m)) breakMan(m); st.armsO = null; st.key = ''; await wait(600); if (C.seqOk(my)) C.toIdle(); }
  async function throwOne(n) { if (!on || ['sleep', 'game', 'visit', 'waitFood'].includes(st.mode) || st.inHouse) return; const my = C.newSeq(); st.mode = 'scene'; st.trick = null;
    for (let i = 0; i < (n || 1); i++) { if (!C.seqOk(my)) return; const cx = st.cursor ? st.cursor.x : rnd(100, innerWidth - 100), tx = Math.random() < .5 ? cx : rnd(100, innerWidth - 100);
      st.armsO = 'up'; st.key = ''; await wait(260); if (!C.seqOk(my)) return; st.armsO = null; st.key = '';
      const e = SA.ball(6); e.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated;z-index:11;pointer-events:none'; document.body.appendChild(e);
      const x0 = st.x + 30, y0 = st.floor - 90 - st.lift, y1 = st.floor - 8, kf = []; for (let k = 0; k <= 12; k++) { const u = k / 12; kf.push({ transform: `translate3d(${x0 + (tx - x0) * u}px,${y0 + (y1 - y0) * u - 90 * u * (1 - u) * 2}px,0)` }); }
      await new Promise(res => e.animate(kf, { duration: 750, easing: 'linear' }).onfinish = res); e.remove(); S.spray(tx, st.floor - 14, 8, 0);
      if (st.cursor && Math.abs(tx - st.cursor.x) < 70) say(pick(LN.snowHit), 900); await wait(500); }
    if (C.seqOk(my)) C.toIdle(); }

  // ---------- dress-up panel (click a snowman) ----------
  let dp = null;
  function openDress(m) { closeDress(); const tabs = ['Hat', 'Face', 'Body', 'Clothes'], keys = { Hat: 'hat', Face: 'face', Body: 'body', Clothes: 'cloth' }, opts = { Hat: SA.OPT.hat, Face: SA.OPT.face, Body: SA.OPT.body, Clothes: SA.OPT.cloth }; let tab = 'Hat';
    const el = document.createElement('div'); el.id = 'dress'; document.body.appendChild(el); dp = { el, m };
    const render = () => { el.replaceChildren(); const hd = document.createElement('div'); hd.className = 'dt'; hd.textContent = LN.dressup; const x = document.createElement('button'); x.textContent = 'X'; x.onclick = closeDress; hd.appendChild(x); el.appendChild(hd);
      const tr = document.createElement('div'); tr.className = 'dtabs'; tabs.forEach(t => { const b = document.createElement('button'); b.textContent = t; if (t === tab) b.className = 'on'; b.onclick = () => { tab = t; render(); }; tr.appendChild(b); }); el.appendChild(tr);
      const grid = document.createElement('div'); grid.className = 'dgrid'; opts[tab].forEach(o => { const c = document.createElement('canvas'); c.width = 32; c.height = 54; c.className = 'tile' + (m.cfg[keys[tab]] === o ? ' sel' : ''); c.title = o;
        SA.snowman(c.getContext('2d'), Object.assign({}, m.cfg, { [keys[tab]]: o })); c.onclick = () => { m.cfg[keys[tab]] = o; SA.snowman(m.el.getContext('2d'), m.cfg); render(); }; grid.appendChild(c); }); el.appendChild(grid);
      const sh = document.createElement('button'); sh.className = 'dshuf'; sh.textContent = 'SHUFFLE'; sh.onclick = () => { m.cfg = { hat: pick(SA.OPT.hat), face: pick(SA.OPT.face), body: pick(SA.OPT.body), cloth: pick(SA.OPT.cloth) }; SA.snowman(m.el.getContext('2d'), m.cfg); render(); }; el.appendChild(sh); };
    render(); el.style.left = clamp(m.x - 120, 8, innerWidth - 250) + 'px'; el.style.top = Math.max(40, m.y - 108 - el.offsetHeight - 10) + 'px'; }
  function closeDress() { if (dp) { dp.el.remove(); dp = null; } }

  // ---------- input ----------
  const ballAt = (x, y) => balls.slice().reverse().find(b => Math.hypot(x - b.x, y - b.y) <= b.r + 3), manAt = (x, y) => mans.find(m => x >= m.x - 24 && x <= m.x + 24 && y >= m.y - 104 && y <= m.y);
  hooks.over.push((x, y) => !!(on && (ballAt(x, y) || manAt(x, y) || (dp && inR(dp.el, x, y)))));
  addEventListener('mousedown', e => { if (!on) return; if (dp && !inR(dp.el, e.clientX, e.clientY)) closeDress(); const b = ballAt(e.clientX, e.clientY);
    if (b) { drag = { b, kind: 'ball', moved: false, sx: e.clientX, sy: e.clientY }; e.stopPropagation(); } else { const m = manAt(e.clientX, e.clientY); if (m) { drag = { m, kind: 'man', moved: false, sx: e.clientX, sy: e.clientY }; e.stopPropagation(); } } }, true);
  addEventListener('mousemove', e => { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) { drag.moved = true; if (drag.kind === 'ball') { const b = drag.b; if (b.above) { b.above.below = null; b.above = null; } if (b.below) { b.below.above = null; b.below = null; } b.on = null; b.vx = b.vy = 0; } }
    if (drag.moved && drag.kind === 'ball') { drag.b.x = e.clientX; drag.b.y = e.clientY; place(drag.b); wakeLoop(); } });
  addEventListener('mouseup', e => { if (!drag) return; const d = drag; drag = null; if (d.kind === 'ball') { if (d.moved) { d.b.vy = 0; wakeLoop(); } }
    else if (!d.moved) openDress(d.m); });

  // ---------- timers, lifecycle ----------
  function tick() { cancelAnimationFrame(raf); clearTimeout(timer); if (!on) return; const t = now(), dt = Math.min((t - last) / 16.67, 4); last = t; let moving = false;
    if (balls.length) moving = stepBalls(dt) || moving; if (plow) { stepPlow(dt); moving = true; }
    mans.forEach(m => { const y = floorY(m.x); if (Math.abs(y - m.y) > .4) placeMan(m); });
    if (st.set.snowBalls !== false && t > nextBall) { nextBall = t + rnd(90, 150) * 1000; if (balls.length < 6) addBall(rnd(160, innerWidth - 60), -20); }
    if (st.set.snowPlow !== false && t > nextPlow) { nextPlow = t + rnd(180, 300) * 1000; const f = S.shelves.get('floor'); if (f && f.h.reduce((a, v) => a + v, 0) / f.h.length > 5) callPlow(); }
    if (t > nextAct) nextAct = t + rnd(60, 120) * 1000;
    if (moving) raf = requestAnimationFrame(tick); else timer = setTimeout(tick, 250); }
  function wakeLoop() { if (on) { last = now(); tick(); } }
  function start() { if (on) return; on = true; nextBall = now() + rnd(30, 60) * 1000; nextPlow = now() + rnd(120, 200) * 1000; nextAct = now() + 60000; wakeLoop(); }
  function stop() { if (!on) return; on = false; closeDress(); [...balls].forEach(removeBall); mans.forEach(m => m.el.remove()); mans = []; if (plow) { plow.el.remove(); plow.mound.remove(); plow = null; } clearTimeout(timer); cancelAnimationFrame(raf); }
  setInterval(() => { if (S.isOn() && !on) start(); else if (!S.isOn() && on) stop(); }, 1000);

  // footprints, and occasional snowman / snowball habits
  let stepD = 0, lastX = st.x; hooks.update.push(() => { if (!on) return; if (st.mode === 'walk' || st.mode === 'goto') { stepD += Math.abs(st.x - lastX); if (stepD > 14) { stepD = 0; S.carve(st.x + (Math.random() < .5 ? -4 : 4)); } } lastX = st.x; });
  hooks.decide.push(() => { if (!on || Math.random() > .22) return false; const r = Math.random();
    if (r < .35) { buildSnowman(); return true; } if (r < .6 && mans.length) { kickMan(); return true; } if (r < .8) { throwOne(1); return true; }
    if (mans.length) { say(pick(LN.snowmanReact), 2200); return true; } return false; });
  C.ACT.snowman = () => buildSnowman(); C.ACT.fight = () => throwOne(3);
  window.RanaSnow2 = { addBall, callPlow, buildSnowman, kickMan, throwOne, clearAll: () => { [...balls].forEach(removeBall); mans.forEach(m => m.el.remove()); mans = []; closeDress(); S.clear(); },
    counts: () => ({ balls: balls.length, mans: mans.length, plow: !!plow }), mans: () => mans, balls: () => balls, openDress, isOn: () => on };
})();
