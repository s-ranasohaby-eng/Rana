// rain.js - rain scene. Decoration is CSS animation on transform/opacity (GPU); JavaScript wakes twice a second.
(function () {
  'use strict';
  const C = window.RanaCore, SAr = window.SceneArt, LN = window.RanaLines, { st, hooks, say, wait, rnd, pick, clamp } = C, B = window.rana || { send() {}, on() {} };
  const TILES = [200, 256, 320], DENS = [30, 36, 44], ALPHA = [.55, .7, .85], SPEED = [1.1, .85, .65];
  let on = false, root, fallBox, cloudBox, splashBox, pCv, pg, boltCv, bg, flashEl, tiles = [], puddles = [], windows = [], floorSplash = [], winSplash = [], timer = 0;
  let rainedMs = 0, startT = 0, nextBolt = 0, lastGrow = 0, lastMove = 0, lastWin = '', prevC = null, jumping = false, splashURL = '';
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || root).appendChild(e); return e; };
  const intensity = () => st.set.rainIntensity || 'medium', layerCount = () => Math.max(1, ({ light: 1, medium: 2, storm: 3 }[intensity()] || 2) - (st.onBat ? 1 : 0));

  function buildLayers() { fallBox.replaceChildren(); const n = layerCount();
    for (let i = 0; i < n; i++) { tiles[i] = tiles[i] || SAr.rainTile(TILES[i], DENS[i], ALPHA[i]); const sk = mk('div', 'rskew', fallBox), f = mk('div', 'rf', sk);
      f.style.cssText = `top:-${TILES[i]}px;height:calc(100% + ${TILES[i]}px);background-image:url(${tiles[i]});background-size:${TILES[i]}px ${TILES[i]}px;animation:rainfall${i} ${SPEED[i]}s linear infinite`; } }
  function buildClouds() { cloudBox.replaceChildren(); [0, 1].forEach(i => { const c = mk('div', 'rcloud', cloudBox); c.style.backgroundImage = `url(${SAr.clouds(640, 56)})`; c.style.top = i * 10 + 'px'; c.style.opacity = i ? .7 : 1; c.style.animationDuration = (70 + i * 40) + 's'; }); }

  // ---- splashes: elements that scale + fade on a loop (CSS); a few floor ones move to new spots every 2 s
  const subtract = (segs, a, b) => { const out = []; segs.forEach(([s, e]) => { if (b <= s || a >= e) out.push([s, e]); else { if (a > s) out.push([s, a]); if (b < e) out.push([b, e]); } }); return out; };
  function mkSplash(x, y) { const e = mk('div', 'rs', splashBox); e.style.cssText = `left:${x}px;top:${y}px;background-image:url(${splashURL});animation-duration:${rnd(.7, 1.3)}s;animation-delay:${-rnd(0, 1.3)}s`; return e; }
  function rebuildSplashes() { splashBox.replaceChildren(); floorSplash = []; winSplash = [];
    for (let i = 0; i < Math.round(innerWidth / 55); i++) floorSplash.push(mkSplash(rnd(0, innerWidth), st.floor - 4));
    if (st.set.rainWindows !== false) windows.forEach(([id, x, y, w, h], i) => { if (y < 24 || y > innerHeight - 60 || w < 80) return; let segs = [[x, x + w]];
      for (let j = 0; j < i; j++) { const [, fx, fy, fw, fh] = windows[j]; if (fy <= y && y < fy + fh) segs = subtract(segs, fx, fx + fw); }
      segs.forEach(([a, b]) => { for (let k = 0; k < Math.max(1, Math.round((b - a) / 80)); k++) winSplash.push(mkSplash(rnd(a, b), y - 4)); }); }); }
  function setWindows(list) { if (!on) return; const key = JSON.stringify(list); if (key === lastWin) return; lastWin = key; windows = list; rebuildSplashes(); }

  // ---- puddles: one thin canvas, redrawn only while they grow
  function drawPuddles() { pg.clearRect(0, 0, pCv.width, pCv.height); puddles.forEach(p => { for (let y = 0; y < 8; y++) { const k = 1 - Math.pow((y - 3.5) / 4.2, 2), w = Math.max(2, Math.round(p.w * Math.sqrt(Math.max(0, k)) / 2) * 2);
      pg.fillStyle = y < 3 ? '#9cc8f0' : '#5b97d8'; pg.fillRect(Math.round(p.x - w / 2), 4 + y, w, 1); } pg.fillStyle = 'rgba(255,255,255,.55)'; pg.fillRect(Math.round(p.x - p.w * .3), 6, Math.round(p.w * .25), 1); });
    document.querySelectorAll('.rrip').forEach(e => e.remove());
    puddles.forEach(p => { for (let k = 0; k < 2; k++) { const e = mk('div', 'rrip', splashBox); e.style.cssText = `left:${p.x - p.w * .3}px;top:${st.floor - 12 + 8}px;width:${p.w * .6}px;height:${Math.max(4, p.w * .12)}px;animation-delay:${-k * .9}s`; } }); }
  function newPuddles() { puddles = []; if (st.set.rainPuddles === false) { drawPuddles(); return; } for (let i = 0; i < 4; i++) puddles.push({ x: rnd(220, Math.max(300, innerWidth - 80)), w: rnd(18, 30), max: rnd(90, 150) }); drawPuddles(); }
  const drops = (x, y, n, big) => { for (let k = 0; k < n; k++) { const e = document.createElement('div'); e.className = 'fly'; e.style.cssText = `width:${big ? 4 : 3}px;height:${big ? 4 : 3}px;background:#9cc8f0;font-size:0`; document.body.appendChild(e);
      const vx = rnd(-1, 1) * (big ? 70 : 34), up = rnd(big ? 50 : 18, big ? 130 : 42);
      e.animate([{ transform: `translate3d(${x}px,${y}px,0)`, opacity: 1 }, { transform: `translate3d(${x + vx * .5}px,${y - up}px,0)`, opacity: 1, offset: .45 }, { transform: `translate3d(${x + vx}px,${y + 4}px,0)`, opacity: 0 }], { duration: 600 + rnd(0, 300), easing: 'ease-out' }).onfinish = () => e.remove(); } };
  hooks.cursor.push(p => { if (!on) return; const t = performance.now(), sp = prevC ? Math.hypot(p.x - prevC.x, p.y - prevC.y) / Math.max(1, (t - prevC.t) / 16.7) : 0; prevC = { x: p.x, y: p.y, t };
    if (sp > 6 && p.y > st.floor - 28 && p.y < st.floor + 6) { const q = puddles.find(q => Math.abs(p.x - q.x) < q.w / 2); if (q) drops(p.x, st.floor - 6, 6, false); } });

  // ---- lightning: flash, a random pixel bolt, and thunder a second later
  function thunder() { if (st.set.voice === false) return; try { const ac = new AudioContext(), n = ac.sampleRate * 2.6, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 * Math.pow(1 - i / n, 1.6); }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = .9; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); } catch (e) {} }
  function lightning(force) { if (!on || (!force && st.set.rainThunder === false)) return; SAr.bolt(bg, rnd(80, innerWidth - 80), st.floor - 6);
    boltCv.animate([{ opacity: 1 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 450 }); flashEl.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 380 });
    setTimeout(() => { thunder(); }, 1000); C.emit('strike');
    if (!C.busyMode() || force) { C.cancelSeq(); st.vy = 10; st.key = ''; C.wake(); say('AYO?!', 1200); } }
  function puddleJump() { if (!on || !puddles.length || jumping || C.busyMode() || st.inHouse) return; jumping = true; const my = C.newSeq(), p = puddles.slice().sort((a, b) => b.w - a.w)[0];
    C.walkTo(p.x - 24).then(async () => { if (!C.seqOk(my)) { jumping = false; return; } st.armsO = 'up'; st.vy = 12; st.key = ''; C.wake(); await wait(520); if (!C.seqOk(my)) { jumping = false; st.armsO = null; return; }
      drops(p.x, st.floor - 8, 26, true); say('SPLASH!', 1100); C.emit('puddle'); await wait(600); st.armsO = null; st.key = ''; jumping = false; if (C.seqOk(my)) C.toIdle(); }); }

  // ---- 2 wakes a second: window cache, puddle growth, lightning schedule, moving a few floor splashes
  function tick() { clearTimeout(timer); if (!on) return; const t = performance.now();
    if (t - lastMove > 2000) { lastMove = t; floorSplash.slice(0, 4).forEach(e => { e.style.left = rnd(0, innerWidth) + 'px'; }); floorSplash.push(floorSplash.shift()); }
    if (t - lastGrow > 4000 && puddles.length) { lastGrow = t; let g = false; puddles.forEach(p => { if (p.w < p.max) { p.w += .6; g = true; } }); if (g) drawPuddles(); }
    if (t > nextBolt) { nextBolt = t + (intensity() === 'storm' ? rnd(12, 28) : intensity() === 'medium' ? rnd(35, 80) : rnd(70, 150)) * 1000; if (t - startT > 15000) lightning(false); }
    if (st.mode === 'walk' || st.mode === 'goto') { const q = puddles.find(q => Math.abs(st.x - q.x) < q.w / 2); if (q && t - (tick.lastWalkSplash || 0) > 700) { tick.lastWalkSplash = t; drops(st.x, st.floor - 6, 5, false); } }
    timer = setTimeout(tick, 500); }

  function start() { if (on) return; on = true; startT = performance.now(); nextBolt = startT + rnd(25, 60) * 1000; splashURL = SAr.splash();
    root = document.createElement('div'); root.id = 'rainRoot'; document.body.appendChild(root); cloudBox = mk('div', 'rclouds'); fallBox = mk('div', 'rfall'); splashBox = mk('div', 'rsplash');
    pCv = mk('canvas', 'rpuddle'); pCv.width = innerWidth; pCv.height = 16; pCv.style.top = (st.floor - 12) + 'px'; pg = pCv.getContext('2d');
    boltCv = mk('canvas', 'rbolt'); boltCv.width = innerWidth; boltCv.height = innerHeight; boltCv.style.opacity = 0; bg = boltCv.getContext('2d'); flashEl = mk('div', 'rflash'); flashEl.style.opacity = 0;
    buildLayers(); buildClouds(); newPuddles(); rebuildSplashes(); if (st.set.rainWindows !== false) B.send('rana:windows-on', true); tick(); }
  function stop() { if (!on) return; on = false; clearTimeout(timer); const rained = performance.now() - startT; root.remove(); B.send('rana:windows-on', false); windows = []; lastWin = ''; jumping = false;
    if (rained > 45000) { const r = SAr.rainbow(); r.className = 'rainbow'; r.style.cssText = `position:fixed;left:50%;margin-left:-240px;top:${st.floor - 240}px;width:480px;height:240px;image-rendering:pixelated;pointer-events:none;z-index:1;opacity:0`;
      document.body.appendChild(r); r.animate([{ opacity: 0 }, { opacity: .8, offset: .3 }, { opacity: .8, offset: .75 }, { opacity: 0 }], { duration: 14000 }).onfinish = () => r.remove(); } }
  function refresh() { if (!on) return; buildLayers(); newPuddles(); rebuildSplashes(); B.send('rana:windows-on', st.set.rainWindows !== false); }
  B.on('rana:windows', setWindows);
  hooks.settings.push(s => { if (['rainIntensity', 'rainWindows', 'rainPuddles'].some(k => k in s)) refresh(); });
  hooks.decide.push(() => { if (on && Math.random() < .12) { puddleJump(); return true; } return false; });
  window.RanaScenes.register('rain', { start, stop });
  window.RanaRain = { start, stop, lightning: () => lightning(true), puddleJump, dry: () => { puddles = []; drawPuddles(); setTimeout(() => { if (on) newPuddles(); }, 180000); }, puddles: () => puddles, isOn: () => on, drops };
})();
