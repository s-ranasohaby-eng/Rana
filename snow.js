// snow.js - falling snow (CSS-only layers), piles on the floor and on real window tops, kicked-up snow.
(function () {
  'use strict';
  const C = window.RanaCore, SA = window.SnowArt, { st, hooks } = C, B = window.rana || { send() {}, on() {} };
  const COL = 3, CAP_FLOOR = 26, CAP_WIN = 14, TILES = [256, 320, 384], SPEED = [7, 11, 16], DENS = [34, 46, 60], ALPHA = [1, .85, .7];
  let active = false, fallEl = null, pileCv = null, pg = null, fxCv = null, fg = null, tiles = [];
  const shelves = new Map(); let parts = [], dirty = false, lastDraw = 0, disturbed = 0, lastGrow = 0, lastT = 0, timer = 0, raf = 0, prev = null, speedUp = 1, fxDirty = false;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const taper = (c, n) => { const t = Math.min(1, Math.min(c + 1, n - c) / 7); return t * t * (3 - 2 * t); };        // rounded ends
  const effCap = (s, c) => s.cap * taper(c, s.h.length);
  function mkShelf(key, x, y, w, cap) { return { key, x, y, w, cap, h: new Float32Array(Math.max(1, Math.ceil(w / COL))), segs: [[x, x + w]] }; }
  function floorShelf() { let f = shelves.get('floor');
    if (!f || f.w !== innerWidth) { const nf = mkShelf('floor', 0, st.floor, innerWidth, CAP_FLOOR);
      if (f) for (let i = 0; i < nf.h.length; i++) nf.h[i] = f.h[Math.min(f.h.length - 1, Math.floor(i * f.h.length / nf.h.length))]; shelves.set('floor', nf); f = nf; }
    f.y = st.floor; return f; }
  const heightAt = x => { const f = shelves.get('floor'); if (!f) return 0; const c = Math.max(0, Math.min(f.h.length - 1, Math.floor((x - f.x) / COL))); return Math.min(f.h[c], effCap(f, c)); };

  // ---- falling layers: tiles of 2x2 flakes as repeating backgrounds, moved only with transform (GPU)
  const layerCount = () => Math.max(1, ({ light: 1, medium: 2, blizzard: 3 }[st.set.snowIntensity || 'medium'] || 2) - (st.onBat ? 1 : 0));
  function buildLayers() { if (!fallEl) return; fallEl.replaceChildren(); const n = layerCount();
    for (let i = 0; i < n; i++) { tiles[i] = tiles[i] || SA.tile(TILES[i], DENS[i], ALPHA[i]);
      const sw = document.createElement('div'); sw.className = 'sw'; sw.style.animationDuration = (6 + i * 3) + 's'; sw.style.animationDelay = (-i * 2) + 's';
      const f = document.createElement('div'); f.className = 'sf';
      f.style.cssText = `top:-${TILES[i]}px;height:calc(100% + ${TILES[i]}px);background-image:url(${tiles[i]});background-size:${TILES[i]}px ${TILES[i]}px;animation:fall${i} ${SPEED[i]}s linear infinite`;
      sw.appendChild(f); fallEl.appendChild(sw); } }

  // ---- windows: shelves on the visible top edges (front-to-back list from the main process)
  const subtract = (segs, a, b) => { const out = []; segs.forEach(([s, e]) => { if (b <= s || a >= e) out.push([s, e]); else { if (a > s) out.push([s, a]); if (b < e) out.push([b, e]); } }); return out; };
  function crumble(s) { for (let i = 0; i < s.h.length; i += 2) { const h = s.h[i]; if (h < 1.5 || parts.length > 160) continue; for (let k = 0; k < Math.min(3, Math.round(h / 4)); k++)
      parts.push({ x: s.x + i * COL, y: s.y - h * Math.random(), vx: rnd(-1.5, 1.5), vy: rnd(-2, 1) }); } dirty = true; disturbed = performance.now(); loop(); }
  function setWindows(list) { if (!active) return; if (st.set.snowWindows === false) list = []; const seen = new Set();
    list.forEach(([id, x, y, w, h], i) => { if (y < 24 || y > innerHeight - 60 || w < 80) return; seen.add(id); let s = shelves.get(id);
      if (s && (Math.abs(s.x - x) > 2 || Math.abs(s.y - y) > 2 || Math.abs(s.w - w) > 3)) { crumble(s); s = null; }       // moved or resized: its snow falls
      if (!s) { s = mkShelf(id, x, y, w, CAP_WIN); shelves.set(id, s); }
      let segs = [[x, x + w]]; for (let j = 0; j < i; j++) { const [, fx, fy, fw, fh] = list[j]; if (fy <= y && y < fy + fh) segs = subtract(segs, fx, fx + fw); }
      s.segs = segs; });
    for (const [id, s] of [...shelves]) if (id !== 'floor' && !seen.has(id)) { crumble(s); shelves.delete(id); }          // closed or minimized
    dirty = true; }

  // ---- growth on a timer (a few random deposits, smoothed), not flake by flake
  function grow() { let changed = false;
    for (const s of shelves.values()) { const cols = s.h.length, n = Math.max(1, Math.round(cols / 64 * speedUp));
      for (let k = 0; k < n; k++) { const seg = s.segs[Math.floor(Math.random() * s.segs.length)]; if (!seg) continue;
        const c = Math.floor((rnd(seg[0], seg[1]) - s.x) / COL); if (c < 0 || c >= cols) continue; const cap = effCap(s, c); if (s.h[c] >= cap) continue;
        s.h[c] = Math.min(cap, s.h[c] + 1); changed = true;
        for (let j = Math.max(1, c - 2); j <= Math.min(cols - 2, c + 2); j++) s.h[j] = (s.h[j - 1] + 2 * s.h[j] + s.h[j + 1]) / 4; } }
    if (changed) dirty = true; }

  // ---- the cursor only touches snow that has landed
  function onCursor(p) { if (!active) return; const t = performance.now(), vx = prev ? (p.x - prev.x) / Math.max(1, (t - prev.t) / 16.7) : 0; const sp = Math.abs(vx) + (prev ? Math.abs(p.y - prev.y) / Math.max(1, (t - prev.t) / 16.7) : 0); prev = { x: p.x, y: p.y, t };
    if (sp < 3) return;
    for (const s of shelves.values()) { const seg = s.segs.find(([a, b]) => p.x >= a && p.x <= b); if (!seg) continue; const c = Math.floor((p.x - s.x) / COL); if (c < 0 || c >= s.h.length) continue;
      if (p.y < s.y - Math.min(s.h[c], effCap(s, c)) - 8 || p.y > s.y + 6) continue; let took = 0;
      for (let j = Math.max(0, c - 3); j <= Math.min(s.h.length - 1, c + 3); j++) { const tk = Math.min(s.h[j], 1.6); s.h[j] -= tk; took += tk; }
      for (let k = 0; k < Math.min(8, Math.round(took * 1.2)) && parts.length < 160; k++) parts.push({ x: p.x + rnd(-8, 8), y: s.y - s.h[c] - 2, vx: Math.max(-6, Math.min(6, vx * .3)) + rnd(-1.5, 1.5), vy: -rnd(2, 5) });
      dirty = true; disturbed = t; loop(); } }
  hooks.cursor.push(onCursor);
  hooks.near.push(p => { if (!active) return false; for (const s of shelves.values()) if (Math.abs(p.y - s.y) < 45) return true; return false; });

  function stepParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.vy += 0.28 * dt; q.x += q.vx * dt; q.y += q.vy * dt; let gone = q.y > st.floor + 6 || q.x < -10 || q.x > innerWidth + 10;
      if (!gone && q.vy > 0) for (const s of shelves.values()) { const seg = s.segs.find(([a, b]) => q.x >= a && q.x <= b); if (!seg) continue; const c = Math.floor((q.x - s.x) / COL); if (c < 0 || c >= s.h.length) continue;
        if (q.y >= s.y - Math.min(s.h[c], effCap(s, c)) - 1 && q.y <= s.y + 12) { s.h[c] = Math.min(effCap(s, c), s.h[c] + 1); gone = true; dirty = true; break; } }
      if (gone) parts.splice(i, 1); }
    fxDirty = true; }

  function draw() { pg.clearRect(0, 0, pileCv.width, pileCv.height);
    for (const s of shelves.values()) for (const [a, b] of s.segs) { const c0 = Math.max(0, Math.floor((a - s.x) / COL)), c1 = Math.min(s.h.length, Math.ceil((b - s.x) / COL)), hs = [];
      for (let c = c0; c < c1; c++) hs.push(Math.round(Math.min(s.h[c], effCap(s, c)) / 2) * 2); SA.columns(pg, s.x + c0 * COL, s.y, hs, COL); } }
  function drawFx() { fg.clearRect(0, 0, fxCv.width, fxCv.height); fg.fillStyle = '#fff'; parts.forEach(q => fg.fillRect(Math.round(q.x), Math.round(q.y), 2, 2)); }

  // ---- loop: wakes 4x a second; every frame only while snow is flying or being disturbed
  function loop() { clearTimeout(timer); cancelAnimationFrame(raf); if (!active) return; const t = performance.now(), dt = Math.min((t - lastT) / 16.67, 4); lastT = t;
    if (t - lastGrow > 500) { lastGrow = t; floorShelf(); grow(); }
    if (parts.length) stepParts(dt); if (fxDirty) { drawFx(); fxDirty = !!parts.length; }
    if (dirty && t - lastDraw >= (t - disturbed < 1500 ? 250 : 2000)) { draw(); dirty = false; lastDraw = t; }
    st.lift = heightAt(st.x);
    if (parts.length || t - disturbed < 500) raf = requestAnimationFrame(loop); else timer = setTimeout(loop, 250); }

  function start() { if (active) return; active = true; shelves.clear(); parts = [];
    pileCv = document.createElement('canvas'); pileCv.id = 'snowPiles'; pileCv.width = innerWidth; pileCv.height = innerHeight; pg = pileCv.getContext('2d');
    fxCv = document.createElement('canvas'); fxCv.id = 'snowFx'; fxCv.width = innerWidth; fxCv.height = innerHeight; fg = fxCv.getContext('2d');
    fallEl = document.createElement('div'); fallEl.id = 'snowFall'; document.body.append(pileCv, fallEl, fxCv); buildLayers(); floorShelf();
    if (st.set.snowWindows !== false) B.send('rana:windows-on', true); lastT = performance.now(); dirty = true; loop(); }
  function stop() { if (!active) return; active = false; clearTimeout(timer); cancelAnimationFrame(raf); [pileCv, fallEl, fxCv].forEach(e => e && e.remove()); shelves.clear(); parts = []; st.lift = 0; B.send('rana:windows-on', false); }
  function refresh() { if (!active) return; buildLayers(); B.send('rana:windows-on', st.set.snowWindows !== false); if (st.set.snowWindows === false) setWindows([]); }
  function clear() { for (const s of shelves.values()) { crumble(s); s.h.fill(0); } dirty = true; loop(); }
  B.on('rana:windows', setWindows);
  hooks.settings.push(s => { if ('snowIntensity' in s || 'snowWindows' in s) refresh(); });
  addEventListener('resize', () => { if (active) { pileCv.width = fxCv.width = innerWidth; pileCv.height = fxCv.height = innerHeight; floorShelf(); dirty = true; } });
  B.on('rana:display', () => { if (active) { pileCv.width = fxCv.width = innerWidth; pileCv.height = fxCv.height = innerHeight; floorShelf(); dirty = true; } });
  window.RanaScenes.register('snow', { start, stop });
  const touch = () => { dirty = true; disturbed = performance.now(); loop(); };
  const spray = (x, y, n, vx) => { for (let k = 0; k < n && parts.length < 160; k++) parts.push({ x: x + rnd(-6, 6), y, vx: (vx || 0) + rnd(-2, 2), vy: -rnd(2, 6) }); touch(); };
  const carve = x => { const f = shelves.get('floor'); if (!f) return; const c = Math.floor(x / COL); for (let j = c - 1; j <= c + 1; j++) if (j > 0 && j < f.h.length) f.h[j] = Math.max(0, f.h[j] - 1.8); touch(); };
  window.RanaSnow = { touch, spray, carve, start, stop, refresh, clear, setWindows, heightAt, fast: f => { speedUp = f; }, shelves, partsCount: () => parts.length, isOn: () => active };
})();
