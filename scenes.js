// scenes.js - ONE function decides the current scene and switches each scene's module on or off.
// Scenes are separate from the character: they keep running when she is hidden.
(function () {
  'use strict';
  const C = window.RanaCore, { st, hooks } = C, mods = {}; let cur = 'off';
  function currentScene() {                                  // Auto: snow Dec-Feb, rain when it is really raining, beach on summer heatwaves
    const pref = st.set.scene || 'auto'; if (pref !== 'auto') return pref;
    const d = new Date(), m = d.getMonth();
    if (m === 11 || m <= 1) return 'snow';
    if (st.wx && st.wx.raining) return 'rain';
    if ((m === 6 || m === 7) && st.wx && st.wx.temp != null && st.wx.temp >= 36) return 'beach';
    return 'off'; }
  function apply() { let next = currentScene(); if (next !== 'off' && !mods[next]) next = 'off';      // modules that are not built yet stay off
    if (next === cur) return; if (mods[cur]) mods[cur].stop();
    cur = next; st.scene = cur; if (mods[cur]) mods[cur].start();
    C.cancelSeq(); st.lift = 0; st.walkMax = 0; if ((st.trick && !st.focus) || ['scene', 'goto'].includes(st.mode)) { st.trick = null; C.toIdle(); } st.key = ''; st.hkey = ''; C.refreshOutfit(true); C.wake(); }
  hooks.settings.push(s => { if ('scene' in s) apply(); });
  setInterval(apply, 60000);
  window.RanaScenes = { register: (n, m) => { mods[n] = m; }, apply, current: () => cur };
  setTimeout(apply, 800);
})();
