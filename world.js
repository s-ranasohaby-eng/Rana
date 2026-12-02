// world.js - what is going on around her: real weather (Open-Meteo), battery, and which app you are in.
(function () {
  'use strict';
  const C = window.RanaCore, LN = window.RanaLines, { st, say, pick } = C, B = window.rana || { send() {}, on() {} };
  st.wx = { temp: null, raining: false, snowing: false };
  let raw = null;

  // ---- weather, every 30 minutes, no key needed
  function applyWx(temp, code) { raw = { temp, code }; const was = st.wx;
    const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95, snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
    st.wx = st.set.wxReact === false ? { temp: null, raining: false, snowing: false } : { temp, raining: rain, snowing: snow, t: Date.now() };
    if (st.set.wxReact !== false) {
      if (rain && !was.raining) say(pick(LN.wx.rainStart)); else if (temp >= 33 && !(was.temp >= 33)) say(pick(LN.wx.hot).replace('{t}', Math.round(temp)));
      else if (temp <= 14 && !(was.temp <= 14 && was.temp != null)) say(pick(LN.wx.cold).replace('{t}', Math.round(temp))); }
    if (window.RanaScenes) RanaScenes.apply(); C.refreshOutfit(true); st.key = ''; C.wake(); }
  async function fetchWx() { const c = st.set.city || { lat: 30.04, lon: 31.24 };
    try { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code&timezone=auto`);
      const j = await r.json(); applyWx(j.current.temperature_2m, j.current.weather_code); } catch (e) { /* offline: keep the last reading */ } }
  setTimeout(fetchWx, 3000); setInterval(fetchWx, 30 * 60000);
  C.hooks.settings.push(s => { if ('wxReact' in s && raw) applyWx(raw.temp, raw.code); });

  // ---- battery: warn below 20%, panic below 10%, dance when plugged in
  if (navigator.getBattery) navigator.getBattery().then(b => { let warned = 0, was = b.charging;
    const upd = () => { if (st.set.battery === false) { st.panic = false; return; }
      if (b.charging) { if (!was) { say(pick(LN.batPlug), 1500); setTimeout(() => C.startTrick('dance'), 400); } st.panic = false; warned = 0; }
      else { const l = b.level * 100; if (l < 10 && warned < 2) { warned = 2; st.panic = true; say(pick(LN.batPanic), 2500); } else if (l < 20 && warned < 1) { warned = 1; say(pick(LN.batWarn), 2200); } if (l >= 10) st.panic = false; }
      was = b.charging; st.key = ''; };
    b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd); setTimeout(upd, 2000); }).catch(() => {});

  // ---- which app you are in (one hidden PowerShell in the main process prints the foreground app every 10 s)
  const APPS = { browser: ['chrome', 'msedge', 'firefox', 'brave', 'opera', 'vivaldi'], spotify: ['spotify'], editing: ['premiere', 'afterfx', 'resolve', 'capcut', 'vegas', 'audacity'],
    design: ['photoshop', 'illustrator', 'figma', 'canva', 'xd'], claude: ['claude'], chat: ['whatsapp', 'telegram', 'discord', 'slack', 'signal'], meeting: ['zoom', 'teams', 'ms-teams', 'webex'],
    excel: ['excel'], code: ['code', 'devenv', 'pycharm', 'idea64', 'sublime_text', 'notepad++', 'cursor'] };
  const category = n => { n = String(n).toLowerCase(); for (const k in APPS) if (APPS[k].some(a => n === a || n.startsWith(a))) return k; return null; };
  let cur = '', since = 0, lastC = 0, warned = false;
  function onApp(name) { if (st.set.notice === false || !name) return; const t = Date.now();
    if (name !== cur) { cur = name; since = t; warned = false; const k = category(name);
      if (k && t - lastC > 240000 && Math.random() < .35 && !C.busyMode()) { lastC = t; say(pick(LN.apps[k]), 2500); } }
    else if (!warned && t - since > 25 * 60000 && !C.busyMode()) { warned = true;
      window.__rana.ask({ q: 'Locked in or cooked?', labels: ['LOCKED', 'COOKED'], yes: ['Locked in. Respect.', 'none'], no: ['Cooked. Same, honestly.', 'none'] }); } }
  B.on('rana:app', onApp);
  window.RanaWorld = { fetch: fetchWx, set: applyWx, onApp, category, refresh: () => raw && applyWx(raw.temp, raw.code) };
})();
