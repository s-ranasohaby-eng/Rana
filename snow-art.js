// snow-art.js - snow pixels: flake tiles for the falling layers, and the pile drawing.
window.SnowArt = {
  tile(size, count, alpha) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,' + alpha + ')';
    for (let i = 0; i < count; i++) g.fillRect(Math.floor(Math.random() * size / 2) * 2, Math.floor(Math.random() * size / 2) * 2, 2, 2);
    return c.toDataURL(); },
  // draw one run of columns (each COL wide) standing on y; hs are heights already snapped
  columns(g, x0, y, hs, COL) { for (let i = 0; i < hs.length; i++) { const h = hs[i]; if (h < 1) continue;
    g.fillStyle = '#e4eefb'; g.fillRect(x0 + i * COL, y - h, COL, h); g.fillStyle = '#ffffff'; g.fillRect(x0 + i * COL, y - h, COL, Math.min(2, h));
    g.fillStyle = '#c3d3ea'; g.fillRect(x0 + i * COL, y - Math.min(2, h), COL, Math.min(2, h)); } }
};
// ---- snowballs, snowmen (with every hat/face/body/clothes option) and the plow
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  SnowArt.ball = function (r) { const d = 2 * r + 2, c = document.createElement('canvas'); c.width = c.height = d; const g = c.getContext('2d');
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) { const l = (-x * .5 - y * .7) / r; g.fillStyle = l > .3 ? '#ffffff' : l > -.2 ? '#e4eefb' : '#b9c9e4'; g.fillRect(r + 1 + x, r + 1 + y, 1, 1); }
    return c; };
  function disc(g, cx, cy, r) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) { const l = (-x * .5 - y * .7) / r; g.fillStyle = l > .3 ? '#ffffff' : l > -.25 ? '#e8f0fc' : '#b9c9e4'; g.fillRect(cx + x, cy + y, 1, 1); } }
  SnowArt.OPT = { hat: ['none', 'tophat', 'bobble', 'crown', 'cowboy', 'party', 'earmuffs', 'viking', 'santa', 'elf', 'antlers', 'headphones', 'pirate'],
    face: ['classic', 'shades', 'rana', 'moustache', 'beard', 'monocle', 'shocked', 'wink'], body: ['sticks', 'waving', 'mittens', 'broom', 'gold', 'none'],
    cloth: ['none', 'redscarf', 'stripescarf', 'bowtie', 'tie', 'cape', 'chain'] };
  SnowArt.snowman = function (g, cfg) { cfg = Object.assign({ hat: 'none', face: 'classic', body: 'sticks', cloth: 'none' }, cfg || {}); g.clearRect(0, 0, 32, 54);
    const K = '#1c1c22', ORG = '#ff8a2b', BR = '#6b4423';
    if (cfg.cloth === 'cape') { R(g, 5, 28, 22, 24, '#7a3fb0'); R(g, 5, 28, 22, 2, '#9b5fd0'); }
    disc(g, 16, 43, 10); disc(g, 16, 29, 8); disc(g, 16, 18, 6);
    // arms
    const arm = (side, up) => { const x0 = side < 0 ? 8 : 24; for (let i = 0; i < 6; i++) R(g, side < 0 ? x0 - i : x0 + i, 28 - (up ? i : -i * 0 + (i > 3 ? 1 : 0)) + (up ? 0 : 0), 1, 1, BR); };
    if (cfg.body === 'sticks' || cfg.body === 'mittens' || cfg.body === 'broom' || cfg.body === 'gold' || cfg.body === 'waving') {
      for (let i = 0; i < 7; i++) R(g, 8 - i, 29 - (i > 4 ? 1 : 0), 1, 1, BR); R(g, 1, 27, 1, 2, BR); R(g, 2, 26, 1, 1, BR);
      if (cfg.body === 'waving') { for (let i = 0; i < 7; i++) R(g, 24 + i, 28 - i, 1, 1, BR); R(g, 31, 20, 1, 2, BR); } else for (let i = 0; i < 7; i++) R(g, 24 + i, 29 - (i > 4 ? 1 : 0), 1, 1, BR);
      if (cfg.body === 'mittens') { R(g, 0, 26, 3, 4, '#d62f3a'); R(g, 29, 26, 3, 4, '#d62f3a'); }
      if (cfg.body === 'broom') { R(g, 30, 14, 1, 20, BR); R(g, 28, 33, 5, 6, '#e0b34a'); R(g, 28, 33, 5, 1, '#b8872a'); } }
    // buttons
    const bc = cfg.body === 'gold' ? '#f2c230' : K; [27, 31, 35].forEach(y => R(g, 15, y, 2, 2, bc)); if (cfg.body === 'gold') [40, 44].forEach(y => R(g, 15, y, 2, 2, bc));
    // face
    const eye = (x, y) => R(g, x, y, 2, 2, K);
    switch (cfg.face) {
      case 'shades': R(g, 11, 16, 10, 2, K); R(g, 11, 16, 4, 3, K); R(g, 17, 16, 4, 3, K); R(g, 15, 21, 3, 1, ORG); R(g, 12, 22, 8, 1, K); break;
      case 'rana': R(g, 11, 15, 5, 4, '#59646e'); R(g, 17, 15, 5, 4, '#59646e'); R(g, 12, 16, 3, 2, '#d6eaf2'); R(g, 18, 16, 3, 2, '#d6eaf2'); eye(13, 16); eye(19, 16); R(g, 15, 20, 3, 1, ORG); R(g, 13, 22, 7, 1, K); R(g, 12, 21, 1, 1, K); R(g, 20, 21, 1, 1, K); break;
      case 'moustache': eye(12, 15); eye(18, 15); R(g, 15, 18, 3, 2, ORG); R(g, 11, 20, 11, 2, K); break;
      case 'beard': eye(12, 15); eye(18, 15); R(g, 15, 18, 3, 1, ORG); R(g, 11, 20, 11, 6, '#5a4a3a'); R(g, 14, 21, 5, 1, '#d99'); break;
      case 'monocle': eye(12, 15); eye(18, 15); R(g, 17, 14, 5, 1, '#d4af37'); R(g, 17, 18, 5, 1, '#d4af37'); R(g, 17, 14, 1, 5, '#d4af37'); R(g, 21, 14, 1, 5, '#d4af37'); R(g, 15, 18, 3, 1, ORG); R(g, 12, 21, 8, 1, K); break;
      case 'shocked': R(g, 11, 14, 3, 4, K); R(g, 19, 14, 3, 4, K); R(g, 12, 15, 1, 1, '#fff'); R(g, 20, 15, 1, 1, '#fff'); R(g, 15, 18, 3, 1, ORG); R(g, 14, 20, 5, 3, K); break;
      case 'wink': eye(12, 15); R(g, 18, 16, 3, 1, K); R(g, 15, 18, 3, 1, ORG); R(g, 12, 21, 1, 1, K); R(g, 13, 22, 7, 1, K); R(g, 20, 21, 1, 1, K); break;
      default: eye(12, 15); eye(18, 15); R(g, 15, 18, 3, 1, ORG); R(g, 16, 19, 3, 1, ORG); [12, 14, 16, 18, 20].forEach((x, i) => R(g, x, i === 0 || i === 4 ? 21 : 22, 1, 1, K)); }
    // clothes
    const RD = '#d62f3a';
    if (cfg.cloth === 'redscarf') { R(g, 9, 23, 14, 3, RD); R(g, 19, 26, 4, 8, RD); R(g, 19, 33, 4, 1, '#962d22'); }
    if (cfg.cloth === 'stripescarf') { for (let i = 0; i < 14; i++) R(g, 9 + i, 23, 1, 3, (i >> 1) % 2 ? '#fff' : RD); for (let j = 0; j < 8; j++) R(g, 19, 26 + j, 4, 1, (j >> 1) % 2 ? '#fff' : RD); }
    if (cfg.cloth === 'bowtie') { R(g, 11, 24, 4, 4, '#2f6fd6'); R(g, 17, 24, 4, 4, '#2f6fd6'); R(g, 15, 25, 2, 2, '#1f4a9a'); }
    if (cfg.cloth === 'tie') { R(g, 14, 24, 4, 2, RD); R(g, 15, 26, 2, 9, RD); R(g, 14, 33, 4, 2, RD); }
    if (cfg.cloth === 'cape') R(g, 10, 24, 12, 2, '#d4af37');
    if (cfg.cloth === 'chain') { R(g, 10, 25, 12, 1, '#f2c230'); R(g, 11, 26, 1, 1, '#f2c230'); R(g, 20, 26, 1, 1, '#f2c230'); R(g, 14, 27, 4, 3, '#f2c230'); R(g, 15, 28, 2, 1, '#b8872a'); }
    // hats (head top is y=12)
    switch (cfg.hat) {
      case 'tophat': R(g, 9, 11, 14, 2, K); R(g, 11, 2, 10, 9, K); R(g, 11, 8, 10, 2, RD); break;
      case 'bobble': R(g, 10, 8, 12, 5, '#2f6fd6'); R(g, 10, 10, 12, 1, '#fff'); R(g, 14, 4, 5, 4, '#fff'); break;
      case 'crown': R(g, 10, 8, 12, 4, '#f2c230'); R(g, 10, 5, 2, 3, '#f2c230'); R(g, 15, 4, 2, 4, '#f2c230'); R(g, 20, 5, 2, 3, '#f2c230'); R(g, 15, 9, 2, 2, RD); break;
      case 'cowboy': R(g, 6, 10, 20, 2, '#8a5a2a'); R(g, 11, 4, 10, 7, '#a06a32'); R(g, 11, 9, 10, 1, '#5a3a18'); R(g, 15, 4, 2, 2, '#8a5a2a'); break;
      case 'party': for (let i = 0; i < 10; i++) { const w = 10 - i; R(g, 16 - w / 2, 12 - i, w, 1, (i >> 1) % 2 ? '#ffd95c' : '#ff5b9a'); } R(g, 14, 1, 4, 2, '#5bd0ff'); break;
      case 'earmuffs': R(g, 10, 11, 12, 1, K); R(g, 9, 12, 1, 4, K); R(g, 22, 12, 1, 4, K); R(g, 7, 14, 4, 6, RD); R(g, 21, 14, 4, 6, RD); break;
      case 'viking': R(g, 10, 8, 12, 4, '#8a8f98'); R(g, 10, 11, 12, 1, '#5a5f68'); R(g, 7, 7, 3, 3, '#f4efe0'); R(g, 5, 4, 2, 4, '#f4efe0'); R(g, 22, 7, 3, 3, '#f4efe0'); R(g, 25, 4, 2, 4, '#f4efe0'); break;
      case 'santa': R(g, 10, 6, 12, 6, RD); R(g, 9, 11, 14, 2, '#fff'); R(g, 20, 3, 4, 4, RD); R(g, 22, 2, 3, 3, '#fff'); break;
      case 'elf': for (let i = 0; i < 9; i++) { const w = 12 - i; R(g, 16 - w / 2, 12 - i, w, 1, '#2f9a4a'); } R(g, 15, 2, 2, 2, '#f2c230'); R(g, 10, 11, 12, 1, RD); break;
      case 'antlers': R(g, 11, 6, 1, 6, BR); R(g, 9, 6, 2, 1, BR); R(g, 9, 3, 1, 3, BR); R(g, 20, 6, 1, 6, BR); R(g, 21, 6, 2, 1, BR); R(g, 22, 3, 1, 3, BR); R(g, 10, 9, 1, 1, BR); R(g, 21, 9, 1, 1, BR); break;
      case 'headphones': R(g, 10, 10, 12, 1, K); R(g, 9, 11, 1, 4, K); R(g, 22, 11, 1, 4, K); R(g, 7, 13, 4, 6, '#2f6fd6'); R(g, 21, 13, 4, 6, '#2f6fd6'); break;
      case 'pirate': R(g, 8, 7, 16, 5, K); R(g, 6, 10, 20, 2, K); R(g, 14, 8, 4, 3, '#fff'); R(g, 15, 9, 1, 1, K); R(g, 17, 9, 1, 1, K); break;
    } };
  SnowArt.plow = function (g, f) { g.clearRect(0, 0, 56, 34); const Y = '#f2c230', D = '#c99a18', K = '#1c1c22';
    R(g, 8, 12, 30, 12, Y); R(g, 8, 12, 30, 2, '#ffd95c'); R(g, 8, 22, 30, 2, D); R(g, 24, 4, 14, 9, Y); R(g, 28, 6, 8, 5, '#bfe6ff'); R(g, 24, 4, 14, 1, '#ffd95c');
    R(g, 14, 8, 2, 4, K); R(g, 13, 7, 4, 1, '#ff5b66');
    R(g, 38, 8, 3, 16, '#8a8f98'); R(g, 41, 4, 6, 24, '#aeb3bd'); R(g, 41, 4, 2, 24, '#d4d8de'); R(g, 45, 6, 2, 22, '#7c818c'); R(g, 38, 16, 4, 3, K);
    [14, 32].forEach(x => { R(g, x, 22, 8, 8, K); R(g, x + 3 + (f ? 1 : 0), 25, 2, 2, '#aaa'); }); };
})();
