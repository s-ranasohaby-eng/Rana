// beach.js - beach scene: sand, sea, sun, clouds, a bouncing beach ball, visitors, and Rana's beach habits.
(function () {
  'use strict';
  const C = window.RanaCore, SAr = window.SceneArt, { st, hooks, say, wait, rnd, pick, clamp } = C, B = window.rana || { send() {}, on() {} };
  const SAND_H = 40, SEA_H = 110, SAND_LIFT = 12, HEAD = 108;
  let on = false, root, seaX = 0, ball = null, castles = [], towelX = 0, timer = 0, raf = 0, lastT = 0, gullT = 0, crabT = 0, headCool = 0, prevC = null, busyR = false, swimming = false;
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || root).appendChild(e); return e; };
  const seaLeft = y => seaX - (y - (st.floor - SEA_H)) * .2;
  const inSea = (x, y) => x > seaLeft(y) + 10 && y > st.floor - SEA_H;

  function drawScene() { const W = innerWidth, f = st.floor; seaX = Math.round(W * .75); towelX = Math.round(W * .42 + 60);
    const c = root.querySelector('#bScene'); c.width = W; c.height = innerHeight; const g = c.getContext('2d'); g.clearRect(0, 0, W, innerHeight);
    g.fillStyle = '#efd68a'; g.fillRect(0, f - SAND_H, W, SAND_H); g.fillStyle = '#f7e4a4'; g.fillRect(0, f - SAND_H, W, 3); g.fillStyle = '#d9bd70'; for (let x = 0; x < W; x += 11) g.fillRect(x + (x * 7 % 9), f - SAND_H + 8 + (x * 5 % 24), 2, 1);
    for (let i = 0; i < Math.round(W / 140); i++) { const x = (i * 211 + 60) % Math.max(W - 40, 60), y = f - SAND_H + 10 + (i * 37 % 22), col = ['#fff', '#f08ab0', '#f6c58a'][i % 3]; g.fillStyle = col; g.fillRect(x, y, 3, 2); g.fillRect(x + 1, y - 1, 1, 1); }   // little shells
    for (let y = f - SEA_H; y < f; y += 2) { const x0 = Math.round(seaLeft(y) / 2) * 2, t = (y - (f - SEA_H)) / SEA_H; g.fillStyle = t < .35 ? '#58b8e6' : t < .7 ? '#3a9ad6' : '#2b80c0'; g.fillRect(x0, y, W - x0, 2); }
    g.fillStyle = '#f4ecd0'; for (let y = f - SEA_H; y < f; y += 2) { const x0 = Math.round(seaLeft(y) / 2) * 2; g.fillRect(x0 - 6, y, 6, 2); } }
  function buildStatic() { root.replaceChildren(); const sc = mk('canvas'); sc.id = 'bScene'; sc.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none'; drawScene(); const f = st.floor;
    const sea = mk('div', 'bsea'); sea.style.cssText = `left:${seaX - 30}px;top:${f - SEA_H}px;width:${innerWidth - seaX + 30}px;height:${SEA_H}px;clip-path:polygon(30px 0,100% 0,100% 100%,8px 100%)`;
    const url = SAr.waveTile(); [14, 48, 84].forEach((y, i) => { const w = mk('div', 'bwave', sea); w.style.cssText = `top:${y}px;background-image:url(${url});animation-duration:${2.4 + i * .7}s;animation-delay:${-i}s;opacity:${1 - i * .2}`; });
    const fo = mk('div', 'bfoamw'); fo.style.cssText = `left:${seaX - 34}px;top:${f - SEA_H}px;height:${SEA_H}px`; mk('div', 'bfoam', fo);
    const sun = mk('div', 'bsun'); if (st.set.beachSun === false) sun.style.display = 'none'; const rays = SAr.rays(), disc = SAr.sun(); [rays, disc].forEach((cv, i) => { cv.style.cssText = `position:absolute;image-rendering:pixelated;${i ? 'left:30px;top:30px;width:60px;height:60px' : 'left:0;top:0;width:120px;height:120px;animation:bspin 24s linear infinite'}`; sun.appendChild(cv); });
    [[30, 120], [78, 170], [118, 210]].forEach(([y, d], i) => { const cl = SAr.cloud(); cl.className = 'bcloud'; cl.style.cssText = `top:${y}px;width:${88 + i * 20}px;height:${32 + i * 7}px;animation-duration:${d}s;animation-delay:${-d * (.2 + i * .3)}s`; root.appendChild(cl); });
    const um = SAr.umbrella(); um.style.cssText = `position:fixed;left:${Math.round(innerWidth * .42)}px;top:${f - 94}px;width:120px;height:88px;image-rendering:pixelated;pointer-events:none`; root.appendChild(um);
    if (ball) { ball.el.style.display = st.set.beachBall === false ? 'none' : 'block'; } }

  // ---- the beach ball (own tiny physics; every frame only while it moves)
  function makeBall() { const el = SAr.ball(); el.style.cssText = 'position:absolute;left:0;top:0;width:32px;height:32px;image-rendering:pixelated;will-change:transform;z-index:3'; document.body.appendChild(el);
    ball = { el, x: innerWidth * .55, y: st.floor - 80, vx: 3, vy: -2, bob: 0 }; placeBall(); }
  const placeBall = () => { ball.el.style.transform = `translate3d(${Math.round(ball.x - 16)}px,${Math.round(ball.y - 16)}px,0)`; };
  function kick(vx, vy) { if (!ball) return; ball.vx = clamp(vx, -13, 13); ball.vy = vy; loop(); }
  function stepBall(dt) { const b = ball, ground = st.floor - 10; b.x += b.vx * dt; b.y += b.vy * dt;
    if (inSea(b.x, b.y)) { b.vx *= Math.pow(.93, dt); b.vy += (st.floor - 44 + Math.sin(performance.now() / 520) * 4 - b.y) * .02 * dt; b.vy *= Math.pow(.9, dt); b.bob = 1; }
    else { b.bob = 0; b.vy += .55 * dt; b.vx *= Math.pow(.992, dt); if (b.y > ground) { b.y = ground; if (Math.abs(b.vy) > 1.2) b.vy *= -.74; else b.vy = 0; b.vx *= .96; } }
    if (b.x < 16) { b.x = 16; b.vx = Math.abs(b.vx); } if (b.x > innerWidth - 16) { b.x = innerWidth - 16; b.vx = -Math.abs(b.vx); }
    const t = performance.now(), hx = st.x, hy = st.floor - HEAD - st.air - st.lift;                                   // bounces off her head
    if (b.vy > 0 && Math.abs(b.x - hx) < 24 && b.y > hy && b.y < hy + 40 && !st.swim && st.mode !== 'sleep' && !st.lieO) { b.vy = -8; b.vx = (b.x - hx) * .25 + rnd(-2, 2); if (t > headCool) { headCool = t + 5000; say('OW. My head.', 1400); } }
    castles.slice().forEach(c => { if (Math.hypot(b.x - c.x, b.y - (st.floor - 30)) < 36 && Math.hypot(b.vx, b.vy) > 2.5) wreck(c); });   // Kaiju
    placeBall(); }
  function wreck(c) { castles.splice(castles.indexOf(c), 1); c.el.remove(); sand(c.x, st.floor - 20, 14); C.emit('kaiju'); }
  function sand(x, y, n) { for (let k = 0; k < n; k++) { const e = document.createElement('div'); e.className = 'fly'; e.style.cssText = 'width:4px;height:4px;background:#e8c878;font-size:0'; document.body.appendChild(e); const vx = rnd(-60, 60), up = rnd(20, 70);
      e.animate([{ transform: `translate3d(${x}px,${y}px,0)`, opacity: 1 }, { transform: `translate3d(${x + vx * .5}px,${y - up}px,0)`, offset: .4, opacity: 1 }, { transform: `translate3d(${x + vx}px,${y + 14}px,0)`, opacity: 0 }], { duration: 700 }).onfinish = () => e.remove(); } }
  hooks.cursor.push(p => { if (!on || !ball || st.set.beachBall === false) return; const t = performance.now(), vx = prevC ? (p.x - prevC.x) / Math.max(1, (t - prevC.t) / 16.7) : 0, vy = prevC ? (p.y - prevC.y) / Math.max(1, (t - prevC.t) / 16.7) : 0; prevC = { x: p.x, y: p.y, t };
    if (Math.hypot(p.x - ball.x, p.y - ball.y) < 24 && Math.hypot(vx, vy) > 3) kick(vx * .7, Math.min(-4, vy * .5 - 4)); });
  hooks.over.push((x, y) => on && !!ball && ball.el.style.display !== 'none' && Math.hypot(x - ball.x, y - ball.y) < 20);
  addEventListener('mousedown', e => { if (on && ball && ball.el.style.display !== 'none' && Math.hypot(e.clientX - ball.x, e.clientY - ball.y) < 20) { kick((ball.x - e.clientX) * .5 + rnd(-3, 3), -9); e.stopPropagation(); } }, true);

  // ---- visitors: a seagull every minute or two, a crab now and then
  function sheet(fn, w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h; const g = c.getContext('2d'); g.drawImage(fn(0), 0, 0); g.drawImage(fn(1), w, 0); return c.toDataURL(); }
  function gull() { if (!on) return; const e = mk('div', 'bgull'), y = rnd(30, 130); e.style.cssText = `background-image:url(${sheet(SAr.gull, 24, 12)});top:0`; const W = innerWidth;
    e.animate([{ transform: `translate3d(-60px,${y}px,0)` }, { transform: `translate3d(${W * .5}px,${y + 24}px,0)`, offset: .5 }, { transform: `translate3d(${W + 60}px,${y - 10}px,0)` }], { duration: 10000 }).onfinish = () => e.remove(); }
  function crab() { if (!on) return; const e = mk('div', 'bcrab'), x0 = rnd(200, seaX - 160), y = st.floor - 22; e.style.cssText = `background-image:url(${sheet(SAr.crab, 20, 12)});top:0`; const dist = seaX + 30 - x0;
    e.animate([{ transform: `translate3d(${x0}px,${y}px,0)`, opacity: 1 }, { transform: `translate3d(${seaX + 10}px,${y}px,0)`, opacity: 1, offset: .93 }, { transform: `translate3d(${seaX + 30}px,${y + 6}px,0)`, opacity: 0 }], { duration: dist / 25 * 1000 }).onfinish = () => e.remove(); }
  function schedVisitors() { clearTimeout(gullT); clearTimeout(crabT);
    gullT = setTimeout(() => { if (on && st.set.beachGulls !== false) gull(); schedVisitors2(); }, rnd(60, 120) * 1000); }
  function schedVisitors2() { clearTimeout(crabT); crabT = setTimeout(() => { if (on && st.set.beachGulls !== false) crab(); schedVisitors(); }, rnd(40, 90) * 1000); }

  // ---- Rana at the beach
  const free = () => on && !st.focus && !st.inHouse && !['sleep', 'game', 'visit', 'waitFood'].includes(st.mode) && !busyR;
  async function run(fn) { if (!free()) return; busyR = true; const my = C.newSeq(); try { await fn(my); } finally { busyR = false; if (C.seqOk(my)) { st.armsO = null; st.lieO = false; st.swim = false; st.key = ''; if (st.mode === 'scene') C.toIdle(); } } }
  const castle = () => run(async my => { const x = rnd(220, Math.max(260, seaX - 130)); say('Sandcastle time!', 1100); await C.walkTo(x - 70); if (!C.seqOk(my)) return;
    const c = { x, stage: 0, el: SAr.castle(1) }; c.el.style.cssText = 'position:absolute;left:0;top:0;width:80px;height:72px;image-rendering:pixelated;z-index:2;will-change:transform'; c.el.style.transform = `translate3d(${x - 40}px,${st.floor - 76}px,0)`;
    st.armsO = 'wave'; st.key = ''; document.body.appendChild(c.el); castles.push(c); if (castles.length > 4) wreck(castles[0]);
    for (const stg of [1, 2, 3]) { const n = SAr.castle(stg); c.el.getContext('2d').clearRect(0, 0, 40, 36); c.el.getContext('2d').drawImage(n, 0, 0); sand(x, st.floor - 18, 6); await wait(1700); if (!C.seqOk(my)) return; }
    say('Behold. My palace.', 1500); C.emit('castle'); });
  const kickBall = () => run(async my => { if (!ball) return; await C.walkTo(ball.x + (st.x > ball.x ? 60 : -60)); if (!C.seqOk(my)) return; st.armsO = 'wave'; st.key = ''; await wait(300); if (!C.seqOk(my)) return;
    kick(st.x > ball.x ? -9 : 9, -10); say('GOAL!', 1000); await wait(900); });
  const tan = () => run(async my => { await C.walkTo(towelX); if (!C.seqOk(my)) return; st.x = towelX; st.lieO = true; st.key = ''; st.lift = 6; say('Tanning. Do not disturb.', 1500); const towel = SAr.umbrella();
    await wait(rnd(12000, 16000)); if (!C.seqOk(my)) return; st.lieO = false; st.key = ''; C.emit('tan'); say('Crispy. Perfect.', 1400); await wait(1000); });
  const swim = () => run(async my => { say('Swim time!', 900); await C.walkTo(seaX + 70); if (!C.seqOk(my)) return; st.swim = true; swimming = true; st.swimClip = 54; st.key = ''; say('Splash!', 1000);
    await wait(rnd(10000, 14000)); if (!C.seqOk(my)) return; st.swim = false; swimming = false; await C.walkTo(seaX - 90); });
  hooks.update.push((dt, t) => { if (!on) return; st.walkMax = seaX - 70; if (st.swim) st.lift = -32 + Math.sin(t / 300) * 3; else if (st.lieO) st.lift = 6; else st.lift = SAND_LIFT; });
  hooks.decide.push(() => { if (!free() || Math.random() > .3) return false; pick([castle, kickBall, tan, swim, castle])(); return true; });
  C.ACT.castle = castle; C.ACT.swim = swim;

  function loop() { cancelAnimationFrame(raf); clearTimeout(timer); if (!on || !ball) return; const t = performance.now(), dt = Math.min((t - lastT) / 16.67, 4); lastT = t;
    const moving = ball.el.style.display !== 'none' && (Math.abs(ball.vx) > .15 || Math.abs(ball.vy) > .3 || ball.y < st.floor - 10.5 || ball.bob);
    if (moving) { stepBall(dt); raf = requestAnimationFrame(loop); } else timer = setTimeout(loop, 1000); }
  function start() { if (on) return; on = true; root = document.createElement('div'); root.id = 'beachRoot'; document.body.appendChild(root); seaX = Math.round(innerWidth * .75); makeBall(); buildStatic(); ball.el.style.display = st.set.beachBall === false ? 'none' : 'block';
    st.walkMax = seaX - 70; lastT = performance.now(); loop(); schedVisitors(); }
  function stop() { if (!on) return; on = false; clearTimeout(timer); clearTimeout(gullT); clearTimeout(crabT); cancelAnimationFrame(raf); root.remove(); if (ball) { ball.el.remove(); ball = null; } castles.forEach(c => c.el.remove()); castles = []; st.walkMax = 0; st.swim = false; st.lift = 0; busyR = false; }
  B.on('rana:display', () => { if (on) { buildStatic(); } });
  addEventListener('resize', () => { if (on) buildStatic(); });
  hooks.settings.push(s => { if (!on) return; if ('beachSun' in s) { const e = root.querySelector('.bsun'); if (e) e.style.display = s.beachSun === false ? 'none' : ''; } if ('beachBall' in s && ball) { ball.el.style.display = s.beachBall === false ? 'none' : 'block'; loop(); } });
  window.RanaScenes.register('beach', { start, stop });
  window.RanaBeach = { castle, kickBall, tan, swim, gull, crab, kick, isOn: () => on, ball: () => ball, castles: () => castles, sea: () => seaX, towel: () => towelX };
})();
