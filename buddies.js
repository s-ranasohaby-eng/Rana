// buddies.js - the visitors: their scripted chats, and the code that walks them in and out.
// Script lines are [who, text]: 'b' = the buddy talks, 'r' = Rana answers. Edit freely.
window.RanaBuddies = {
  cousin: { name: 'Cousin', scripts: [
      [['b', 'Yo Rana! Still glued to the screen?'], ['r', 'Obviously. Aura farming.'], ['b', 'Respect. Family dinner is at 8.'], ['r', 'Save me koshari.']],
      [['b', 'Rana. Bro. Are you cooking or cooked?'], ['r', 'Both. Simultaneously.'], ['b', 'Valid. I brought vibes.'], ['r', 'Put them on the shelf.']]],
    quips: ['Yo!', 'Ana hena, ya Rana.', 'Cousin duty: active.', 'Got any snacks?'] },
  partner: { name: 'Partner', hearts: true, scripts: [
      [['b', 'Hey you. Drink some water.'], ['r', 'Yes, boss.'], ['b', 'And take a break soon, okay?'], ['r', 'Okay. Love you.']],
      [['b', 'I was just passing by and missed you.'], ['r', 'Stop it, you are making me blush.'], ['b', 'Good. Keep it up. You are doing great.'], ['r', 'Best buddy ever.']]],
    quips: ['Hi cutie.', 'Proud of you.', 'Water. Now.', 'Come here, you.'] },
  delivery: { name: 'Delivery', food: ['🍕', '🌯', '🍩', '🍉'], scripts: [
      [['b', 'Order for Rana!'], ['r', 'I did not order... oh wait, I did.'], ['b', 'Hot and fresh. Five stars?'], ['r', 'Six. Take my aura.']],
      [['b', 'Delivery! Sorry I am late, traffic.'], ['r', 'Traffic in a pixel world?'], ['b', 'Do not ask. Enjoy!'], ['r', 'Oh, I will.']]],
    quips: ['Five stars please!', 'Tip jar is empty.', 'Vroom vroom.', 'Next order, next order...'] },
  cat: { name: 'Cat', scripts: [
      [['b', 'Meow.'], ['r', 'Hello, fluffy boss.'], ['b', 'Meow meow.'], ['r', 'You want snacks, huh.']],
      [['b', 'Mrrp.'], ['r', 'I know. I know. You own the place.']]],
    quips: ['Meow.', 'Mrrrp?', 'Purrrr...', '*stares*'] },
  dog: { name: 'Dog', scripts: [
      [['b', 'Woof!'], ['r', 'Good dog! Who is a good dog?'], ['b', 'Woof woof!'], ['r', 'Yes you are!']],
      [['b', 'Arf arf!'], ['r', 'Zero chill. I love it.']]],
    quips: ['Woof!', 'Bark!', '*tail wag*', 'Ball? BALL?'] },
  pigeon: { name: 'Pigeon', scripts: [
      [['b', 'Coo coo.'], ['r', 'Any breadcrumbs? Sorry, none.'], ['b', 'Coo. COO.'], ['r', 'Rude, but fair.']],
      [['b', 'Coo?'], ['r', 'Yes, I am the main character here.']]],
    quips: ['Coo.', 'Coo coo!', '*head bob*', 'Cooo?'] },
  robot: { name: 'Robot', scripts: [
      [['b', 'BEEP. Scanning Rana... Aura: high.'], ['r', 'Accurate.'], ['b', 'BOOP. Recommending a snack.'], ['r', 'Best AI ever.']],
      [['b', 'System check: vibes at 98%.'], ['r', 'Where is the other 2%?'], ['b', 'Loading... Still loading...']]],
    quips: ['BEEP.', 'Boop boop.', 'Processing vibes...', 'Error 404: boredom not found.'] }
};

(function () {
  'use strict';
  const C = window.RanaCore, A = window.RanaArt, DATA = window.RanaBuddies, { st, hooks, say, wait, rnd, pick, clamp, inR, Deck } = C;
  const list = [], decks = {}; let busy = false;
  const deck = k => decks[k] || (decks[k] = new Deck('buddy_' + k, DATA[k].scripts));

  function make(kind, x) {
    const el = document.createElement('div'); el.className = 'buddy'; el.style.cssText = 'position:absolute;left:0;top:0;will-change:transform';
    const cv = document.createElement('canvas'); cv.width = 48; cv.height = 54; cv.style.cssText = 'width:96px;height:108px;display:block;image-rendering:pixelated';
    el.appendChild(cv); document.body.appendChild(el);
    const b = { kind, x, tx: x, dir: 1, frame: 0, dist: 0, talking: false, blink: false, nb: 0, be: 0, g: cv.getContext('2d'), el, key: '', resolve: null, mode: 'idle', speed: kind === 'pigeon' ? 3 : 2.3 };
    list.push(b); return b;
  }
  function goto(b, x) { return new Promise(res => { if (Math.abs(b.tx - b.x) < 1 && Math.abs(x - b.x) < 1) return res(); b.tx = x; b.resolve = res; }); }
  function remove(b) { b.el.remove(); list.splice(list.indexOf(b), 1); }

  hooks.update.push((dt, t) => {
    for (const b of list) {
      if (t > b.nb) { b.blink = true; b.be = t + 140; b.nb = t + rnd(2500, 6000); } if (b.blink && t > b.be) b.blink = false;
      if (b.mode === 'dance') b.frame = Math.floor(t / 220) % 2;
      else if (Math.abs(b.tx - b.x) > .5) { const sp = b.speed * dt, d = b.tx - b.x; b.dir = Math.sign(d);
        if (Math.abs(d) <= sp) b.x = b.tx; else { b.x += Math.sign(d) * sp; b.dist += sp; }
        b.frame = Math.floor(b.dist / 10) % 2; if (Math.abs(b.tx - b.x) <= .5 && b.resolve) { const r = b.resolve; b.resolve = null; b.frame = 0; r(); } }
      const key = [b.frame, b.talking, b.blink].join('|'); if (key !== b.key) { b.key = key; b.g.clearRect(0, 0, 48, 54); A.drawBuddy(b.g, b.kind, { frame: b.frame, talk: b.talking, blink: b.blink }); }
      b.el.style.transform = `translate(${Math.round(b.x - 48)}px,${Math.round(C.floor() - 108 - (b.mode === 'dance' && b.frame ? 6 : 0))}px) scaleX(${b.dir})`;
    }
  });
  hooks.busy.push(() => list.length > 0);
  hooks.over.push((x, y) => list.some(b => inR(b.el, x, y)));

  function hearts(x) { for (let i = 0; i < 6; i++) { const e = document.createElement('div'); e.className = 'sp'; e.textContent = '♥'; e.style.color = '#ff5b8a';
    e.style.left = (x + rnd(-40, 40)) + 'px'; e.style.top = (C.floor() - 130 + rnd(-10, 10)) + 'px'; document.body.appendChild(e);
    e.animate([{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translateY(${-50 - rnd(0, 30)}px) scale(1.3)`, opacity: 0 }], { duration: 1500 + i * 150 }).onfinish = () => e.remove(); } }

  async function visit(kind) {
    if (busy || st.focus || st.inHouse || st.drag || st.mode === 'sleep' || st.mode === 'game' || st.mode === 'waitFood' || st.mode === 'visit') return false;
    if (st.set.buddies === false) return false;
    kind = kind || pick(A.BUDDY_KINDS); busy = true; const d = DATA[kind];
    st.mode = 'visit'; st.trick = null; st.legs = 0; st.rise = 0; document.getElementById('sign').style.display = 'none'; st.key = ''; C.wake();
    const fromRight = st.x < innerWidth / 2, tx = clamp(st.x + (fromRight ? 110 : -110), 70, innerWidth - 70);
    const b = make(kind, fromRight ? innerWidth + 70 : -70);
    await goto(b, tx); await wait(300);
    if (d.hearts) hearts((b.x + st.x) / 2);
    for (const [who, text] of deck(kind).next()) { if (st.drag) break; await say(text, 700, null, who === 'b' ? b : null); await wait(250); }
    if (d.food && window.RanaPlay) { await wait(200); await window.RanaPlay.deliver(b, pick(d.food)); st.mode = 'visit'; }
    if (Math.random() < .35 && ['cousin', 'partner', 'robot', 'dog'].includes(kind)) {          // dance together
      b.mode = 'dance'; st.mode = 'idle'; C.startTrick('dance'); await wait(6500); b.mode = 'idle'; b.frame = 0; st.mode = 'visit'; }
    await goto(b, fromRight ? innerWidth + 80 : -80); remove(b); C.emit('buddy', kind);
    const met = JSON.parse(localStorage.getItem('rana.met') || '[]'); if (!met.includes(kind)) { met.push(kind); localStorage.setItem('rana.met', JSON.stringify(met)); }
    busy = false; if (st.mode === 'visit') C.toIdle(); return true;
  }
  addEventListener('click', e => { for (const b of list) if (inR(b.el, e.clientX, e.clientY)) say(pick(DATA[b.kind].quips), 1200, null, b); });

  (function timer() { setTimeout(async () => { const ok = await visit(); if (!ok) setTimeout(timer, 60000); else timer(); }, rnd(10, 20) * 60000); })();
  window.RanaBuddiesAPI = { invite: k => visit(k), kinds: A.BUDDY_KINDS, met: () => JSON.parse(localStorage.getItem('rana.met') || '[]') };
})();
