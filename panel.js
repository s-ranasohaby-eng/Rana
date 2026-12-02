// panel.js - the pixel tab at the top of the screen and the drop-down panel (Actions, Badges, Weather, Style, Settings).
(function () {
  'use strict';
  const C = window.RanaCore, A = window.RanaArt, AU = window.RanaAura, { st, hooks, inR } = C, B = window.rana || { send() {}, on() {} };
  const VERSION = '1.0.0';
  const h = (t, p, ...k) => { const e = document.createElement(t);
    for (const [a, v] of Object.entries(p || {})) { if (a === 'class') e.className = v; else if (a === 'style') e.style.cssText = v; else if (a.startsWith('on')) e.addEventListener(a.slice(2), v); else e.setAttribute(a, v); }
    k.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const set = (k, v) => { st.set[k] = v; B.send('rana:setting', { [k]: v }); C.applySettings({ [k]: v }); };
  const TABS = ['Actions', 'Badges', 'Weather', 'Style', 'Settings'];
  let open = false, tab = 'Actions', timer = 0, focusBtn = null;

  // ---- the tab that hangs from the top edge
  const face = h('canvas', { width: 16, height: 16, style: 'width:16px;height:16px;image-rendering:pixelated' });
  const dot = h('span', { class: 'rdot' });
  const ptab = h('div', { id: 'ptab', onclick: () => toggle() }, face, 'RANA ▾', dot);
  const catcher = h('div', { id: 'catcher', onmousedown: () => toggle(false) });
  const panel = h('div', { id: 'panel' });
  document.body.append(catcher, ptab, panel);
  const fctx = face.getContext('2d'), tmp = h('canvas', { width: 48, height: 54 }), tctx = tmp.getContext('2d');
  tctx.clearRect(0, 0, 48, 54); A.drawPerson(tctx, {}, 'usual', {}); fctx.imageSmoothingEnabled = false; fctx.drawImage(tmp, 10, 4, 28, 28, 0, 0, 16, 16);

  // ---- widgets
  const btn = (label, fn, cls) => h('button', { class: 'pb ' + (cls || ''), onclick: fn }, label);
  const OFF = ['localLang', 'startAtLogin'];
  const toggle2 = (key, label) => { const on = () => key in st.set ? !!st.set[key] : !OFF.includes(key);
    const t = h('div', { class: 'tg' + (on() ? ' on' : '') }, h('i'));
    return h('div', { class: 'row', onclick: () => { set(key, !on()); t.classList.toggle('on', on()); } }, h('span', {}, label), t); };
  const seg = (key, opts) => h('div', { class: 'seg' }, opts.map(([v, l]) => { const b = h('button', { class: (st.set[key] || opts[1][0]) === v ? 'on' : '', onclick: () => { set(key, v); [...b.parentNode.children].forEach(x => x.classList.remove('on')); b.classList.add('on'); } }, l); return b; }));
  const bar = (f) => h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.round(Math.max(0, Math.min(1, f)) * 100) + '%' }));
  const spriteCanvas = (draw, w, hh, scale) => { const c = h('canvas', { width: w, height: hh, style: `width:${w * scale}px;height:${hh * scale}px;image-rendering:pixelated` }); draw(c.getContext('2d')); return c; };

  // ---- header: live portrait, aura, level, chips
  const portrait = h('canvas', { width: 36, height: 36, style: 'width:90px;height:90px;image-rendering:pixelated;border:3px solid #000' });
  const hAura = h('div', { class: 'big' }), hLvl = h('div', { class: 'lvl' }), hBar = h('div'), hSub = h('div', { class: 'sub' }), chips = h('div', { class: 'chips' });
  const header = h('div', { class: 'hdr' }, portrait, h('div', { class: 'hr' }, h('div', { class: 'cap' }, 'AURA TODAY'), hAura, hLvl, hBar, hSub), chips);
  function drawPortrait() { const g = portrait.getContext('2d'), n = new Date().getHours(), night = n >= 19 || n < 6;
    g.fillStyle = night ? '#1b2447' : '#7fb0e0'; g.fillRect(0, 0, 36, 36); tctx.clearRect(0, 0, 48, 54);
    A.drawPerson(tctx, {}, st.mode === 'sleep' ? 'pajamas' : st.base, { blink: st.blink, talk: st.talking }); g.imageSmoothingEnabled = false; g.drawImage(tmp, 6, 0, 36, 36, 0, 0, 36, 36); }
  let update = null; B.on('rana:update', u => { update = u; ptab.classList.add('alert'); if (open) render(); if (u && u.version) window.RanaCore.say('Update ready: Rana v' + u.version + '!', 3000); else if (u === null) window.RanaCore.say('No new update. You are current.', 2000); });
  function refreshHeader() { const i = AU.info(); hAura.textContent = '+' + i.today; hLvl.textContent = 'LV ' + i.level + ' · ' + i.title.toUpperCase();
    hBar.replaceChildren(bar(i.into / i.span)); hSub.textContent = i.toNext + ' to next · ' + i.total + ' all-time';
    chips.replaceChildren(h('span', { class: 'chip' }, '🔥 ' + AU.streak() + 'd'), h('span', { class: 'chip' }, C.mood().n), h('span', { class: 'chip' }, st.mode === 'sleep' ? 'pajamas' : st.base));
    if (focusBtn) focusBtn.textContent = RanaFocus.active() ? 'STOP ' + fmt(RanaFocus.remaining()) : 'Focus 25m'; ptab.classList.toggle('alert', AU.hasNew()); }
  const fmt = ms => { const r = Math.ceil(ms / 1000); return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); };

  // ---- tabs
  function actions() { const go = f => () => { toggle(false); setTimeout(f, 150); };
    focusBtn = btn('Focus 25m', () => { RanaFocus.active() ? RanaFocus.stop() : (toggle(false), setTimeout(RanaFocus.start, 150)); }, 'wide');
    const tricks = ['dance', 'coffee', 'phone', 'typing', 'stretch', 'pushups', 'sign'];
    return h('div', {}, h('div', { class: 'grid' },
      btn('Talk', go(C.talkNow)), btn('Joke', go(C.joke)), btn('Trick', go(() => C.startTrick(C.pick(tricks)))), btn('Feed', go(() => RanaPlay.openTray())),
      btn('Coffee game', go(() => RanaPlay.startGame())), btn('Sleep', go(C.sleep)), focusBtn,
      btn('Hold a sign', () => B.send('rana:sign-open')), btn('Clear sign', () => RanaFocus.clearTask())),
      h('div', { class: 'cap' }, 'INVITE A BUDDY'),
      h('div', { class: 'buds' }, A.BUDDY_KINDS.map(k => h('div', { class: 'bud', title: k, onclick: go(() => RanaBuddiesAPI.invite(k)) }, spriteCanvas(g => A.drawBuddy(g, k, {}), 48, 54, 1), h('span', {}, k)))
        .concat(h('div', { class: 'bud', onclick: go(() => RanaBuddiesAPI.invite()) }, h('div', { class: 'qm' }, '?'), h('span', {}, 'surprise')))),
      toggle2('visible', 'Show Rana')); }
  function badgeRow(name, sub, frac, got, secret) { return h('div', { class: 'brow' + (got ? ' got' : '') }, h('div', { class: 'bn' }, secret && !got ? '???' : name), h('div', { class: 'bs' }, secret && !got ? 'Secret badge' : sub), frac != null && !got ? bar(frac) : null); }
  function badges() { const d7 = AU.last7(), mx = Math.max(10, ...d7.map(x => x.aura)), day = AU.day();
    return h('div', {}, h('div', { class: 'cap' }, 'AURA · LAST 7 DAYS'),
      h('div', { class: 'chart' }, d7.map(x => h('div', { class: 'col' }, h('div', { class: 'cb', style: `height:${Math.max(2, Math.round(x.aura / mx * 70))}px` }), h('span', {}, x.label)))),
      h('div', { class: 'cap' }, 'TODAY'), AU.DAILY.map(([id, n, s]) => badgeRow(n, s, null, day.badges.includes(id))),
      h('div', { class: 'cap' }, 'ALL-TIME'), AU.ALLTIME.map(([id, n, s, goal, val]) => badgeRow(n, s + ' (' + Math.min(val(), goal) + '/' + goal + ')', val() / goal, !!AU.S.badges[id])),
      h('div', { class: 'cap' }, 'SECRETS'), AU.SECRET.map(([id, n, s, goal, val]) => badgeRow(n, s, val() / goal, !!AU.S.badges[id], true))); }
  function weather() { const cur = st.set.scene || 'auto', now = st.scene || 'off', wx = st.wx || {};
    const wxText = wx.temp != null ? Math.round(wx.temp) + '°C' + (wx.raining ? ', raining' : wx.snowing ? ', snowing' : '') : 'no reading yet';
    const go = f => () => { toggle(false); setTimeout(f, 150); }, grid = (...b) => h('div', { class: 'grid' }, b), W = window;
    const sections = {
      snow: () => h('div', {}, h('div', { class: 'cap' }, 'SNOW'), seg('snowIntensity', [['light', 'Light'], ['medium', 'Medium'], ['blizzard', 'Blizzard']]),
        toggle2('snowWindows', 'Snow on windows'), toggle2('snowBalls', 'Random snowballs'), toggle2('snowPlow', 'Snowplow'),
        grid(btn('Drop a snowball', go(() => W.RanaSnow2.addBall(Math.random() * (innerWidth - 300) + 200, -20))), btn('Call the plow', go(() => W.RanaSnow2.callPlow())), btn('Build a snowman', go(() => W.RanaSnow2.buildSnowman())),
          btn('Throw one', go(() => W.RanaSnow2.throwOne(1))), btn('Clear all snow', () => W.RanaSnow2.clearAll()))),
      rain: () => h('div', {}, h('div', { class: 'cap' }, 'RAIN'), seg('rainIntensity', [['light', 'Light'], ['medium', 'Medium'], ['storm', 'Storm']]),
        toggle2('rainWindows', 'Rain on windows'), toggle2('rainThunder', 'Thunder and lightning'), toggle2('rainPuddles', 'Puddles'),
        grid(btn('Lightning now', go(() => W.RanaRain.lightning())), btn('Puddle jump', go(() => W.RanaRain.puddleJump())), btn('Dry puddles', () => W.RanaRain.dry()))),
      beach: () => h('div', {}, h('div', { class: 'cap' }, 'BEACH'), toggle2('beachBall', 'Beach ball'), toggle2('beachSun', 'Sun'), toggle2('beachGulls', 'Seagulls and crabs'),
        grid(btn('Sandcastle', go(() => W.RanaBeach.castle())), btn('Kick the ball', go(() => W.RanaBeach.kickBall())), btn('Tan', go(() => W.RanaBeach.tan())), btn('Swim', go(() => W.RanaBeach.swim())),
          btn('Call a seagull', () => W.RanaBeach.gull()), btn('Call a crab', () => W.RanaBeach.crab()))) };
    return h('div', {}, h('div', { class: 'cap' }, 'SCENE · SHOWING NOW: ' + now.toUpperCase()),
      h('div', { class: 'grid' }, [['auto', 'Auto'], ['snow', 'Snow'], ['rain', 'Rain'], ['beach', 'Beach'], ['off', 'Off']]
        .map(([v, l]) => h('button', { class: 'pb' + (cur === v ? ' sel' : ''), onclick: () => { set('scene', v); setTimeout(render, 50); } }, l))),
      h('div', { class: 'note' }, 'Auto = snow December to February, rain when it is really raining in your city, beach on summer heatwaves (36°C and up in July and August).'),
      sections[now] ? sections[now]() : null,
      h('div', { class: 'cap' }, 'REAL WEATHER · ' + wxText), toggle2('wxReact', 'Real-weather reactions')); }
  function style() { const cur = st.set.outfit || 'auto', hs = st.house;
    const o = (v, label) => h('div', { class: 'bud' + (cur === v ? ' sel' : ''), onclick: () => { set('outfit', v); C.setPref(v); render(); } },
      v === 'auto' ? h('div', { class: 'qm' }, 'A') : spriteCanvas(g => A.drawPerson(g, {}, v, {}), 48, 54, 1), h('span', {}, label));
    const sw = (key, cols) => h('div', { class: 'sws' }, cols.map(c => h('div', { class: 'swt' + (hs[key] === c ? ' sel' : ''), style: 'background:' + c, onclick: () => { set('house', { ...hs, [key]: c }); render(); } })));
    const hoT = (key, label) => h('div', { class: 'row', onclick: () => { set('house', { ...hs, [key]: !hs[key] }); render(); } }, h('span', {}, label), h('div', { class: 'tg' + (hs[key] ? ' on' : '') }, h('i')));
    return h('div', {}, h('div', { class: 'cap' }, 'OUTFIT · WORN ' + AU.S.outfits.length + '/' + A.OUTFIT_NAMES.length),
      h('div', { class: 'buds' }, [o('auto', 'auto')].concat(A.OUTFIT_NAMES.map(n => o(n, n)))),
      h('div', { class: 'cap' }, 'HOUSE'), toggle2('showHouse', 'Show house'),
      h('div', { class: 'cap2' }, 'Roof'), sw('roof', ['#b8432f', '#2f6fb8', '#3f8f5a', '#8a4fb8', '#d8932f']),
      h('div', { class: 'cap2' }, 'Walls'), sw('wall', ['#e9d9b8', '#f2e6e0', '#cfe3f0', '#d9f0d0', '#f0d9e6']),
      hoT('plant', 'Plant'), hoT('lights', 'String lights'), hoT('flag', 'Flag')); }
  function settings() { return h('div', {}, h('div', { class: 'cap' }, 'HOW CHATTY'), seg('chatty', [['quiet', 'Quiet'], ['normal', 'Normal'], ['chatty', 'Chatty']]),
    toggle2('voice', 'Sounds'), toggle2('localLang', 'Local-language lines'), toggle2('notice', 'Notice my apps'), toggle2('breaks', 'Break reminders'), toggle2('buddies', 'Buddies'),
    toggle2('followCursor', 'Follow my cursor'), toggle2('battery', 'Battery reactions'), toggle2('aura', 'Aura & badges'), toggle2('startAtLogin', 'Start at login'),
    h('div', { class: 'row' }, h('span', {}, 'Version ' + VERSION), btn('Check updates', () => B.send('rana:update-check'))), btn('Quit Rana', () => B.send('rana:quit'), 'wide red')); }
  const BUILD = { Actions: actions, Badges: badges, Weather: weather, Style: style, Settings: settings };
  function render() { focusBtn = null; const body = h('div', { class: 'pbody' }, BUILD[tab]());
    const upd = update ? btn('Update Rana to v' + update.version, () => { B.send('rana:update-apply'); }, 'wide red') : null;
    panel.replaceChildren(...[header, upd, h('div', { class: 'tabs' }, TABS.map(t => h('button', { class: t === tab ? 'on' : '', onclick: () => { tab = t; render(); } }, t))), body].filter(Boolean)); refreshHeader(); drawPortrait(); }

  function toggle(force) { open = force === undefined ? !open : force; if (open) { AU.clearNew(); render(); }
    panel.style.display = catcher.style.display = open ? 'block' : 'none'; ptab.classList.toggle('open', open);
    if (open) { st.clickable = true; B.send('rana:clickable', true); timer = setInterval(() => { refreshHeader(); drawPortrait(); }, 500); }
    else { clearInterval(timer); const c = st.cursor; st.clickable = !!(c && (inR(document.getElementById('hero'), c.x, c.y) || inR(ptab, c.x, c.y))); B.send('rana:clickable', st.clickable); } }
  hooks.over.push((x, y) => open || inR(ptab, x, y));
  AU.setOnChange(() => { ptab.classList.toggle('alert', AU.hasNew()); if (open) { refreshHeader(); if (tab === 'Badges') render(); } });
  B.on('rana:panel', () => toggle());
  window.RanaPanel = { toggle, render, select: t => { tab = t; if (open) render(); } };
})();
