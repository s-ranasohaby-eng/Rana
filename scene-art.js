// scene-art.js - pixel art for the rain and beach scenes (everything drawn in code).
window.SceneArt = (function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const A = {};
  A.rainTile = (size, count, alpha) => { const c = cv(size, size), g = c.getContext('2d'); g.fillStyle = `rgba(190,215,255,${alpha})`;
    for (let i = 0; i < count; i++) g.fillRect(Math.floor(Math.random() * size / 2) * 2, Math.floor(Math.random() * (size - 8)), 1, 5 + Math.floor(Math.random() * 3)); return c.toDataURL(); };
  A.clouds = (w, h) => { const c = cv(w, h), g = c.getContext('2d');
    for (let x = -20; x < w; x += 70) { const y = 4 + Math.random() * 18, r = 14 + Math.random() * 12;
      for (let k = 0; k < 4; k++) { const cx = x + k * 14, rr = r - Math.abs(k - 1.5) * 3; for (let yy = -rr; yy <= rr; yy += 2) { const hw = Math.floor(Math.sqrt(Math.max(0, rr * rr - yy * yy))); g.fillStyle = yy < 0 ? 'rgba(70,78,98,.62)' : 'rgba(48,54,72,.62)'; g.fillRect(cx - hw, y + 12 + yy, hw * 2, 2); } } } return c.toDataURL(); };
  A.splash = () => { const c = cv(10, 5), g = c.getContext('2d'); g.fillStyle = '#cfe6ff'; g.fillRect(0, 3, 10, 1); g.fillRect(1, 2, 2, 1); g.fillRect(7, 2, 2, 1); g.fillRect(4, 0, 2, 2); g.fillStyle = '#8fbbee'; g.fillRect(2, 4, 6, 1); return c.toDataURL(); };
  A.bolt = (g, x0, y1) => { g.clearRect(0, 0, g.canvas.width, g.canvas.height); let x = x0, y = 0; const seg = []; while (y < y1) { const nx = x + Math.round((Math.random() - .5) * 28), ny = y + 14 + Math.random() * 18; seg.push([x, y, nx, Math.min(ny, y1)]); if (Math.random() < .18) seg.push([nx, ny, nx + (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 24), Math.min(ny + 40, y1)]); x = nx; y = ny; }
    seg.forEach(([a, b, c, d]) => { for (let t = 0; t <= 1; t += .04) { const px = Math.round(a + (c - a) * t), py = Math.round(b + (d - b) * t); g.fillStyle = '#fffbd0'; g.fillRect(px - 2, py, 5, 2); g.fillStyle = '#fff'; g.fillRect(px - 1, py, 3, 2); } }); };
  A.rainbow = () => { const w = 160, h = 80, c = cv(w, h), g = c.getContext('2d'), cols = ['#e8424e', '#f2873a', '#f2d23a', '#5ec26a', '#4aa6e8', '#5a5fd6', '#9a5fc8'];
    cols.forEach((col, i) => { const r = 76 - i * 4; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const dx = x - 80, dy = y - 79, d = Math.sqrt(dx * dx + dy * dy); if (d <= r && d > r - 4 && dy <= 0) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } }); return c; };
  // ---- beach
  A.sun = () => { const c = cv(20, 20), g = c.getContext('2d'); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 49) { g.fillStyle = x * x + y * y > 36 ? '#ffb82e' : '#ffd84a'; g.fillRect(10 + x, 10 + y, 1, 1); } R(g, 8, 8, 1, 1, '#fff6b0'); return c; };
  A.rays = () => { const c = cv(40, 40), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let r = 12; r < 19; r++) R(g, Math.round(20 + Math.cos(a) * r) - 1, Math.round(20 + Math.sin(a) * r) - 1, 2, 2, '#ffd84a'); } return c; };
  A.cloud = () => { const c = cv(44, 16), g = c.getContext('2d'); [[4, 8, 10], [14, 4, 12], [26, 6, 11], [36, 9, 8]].forEach(([x, y, r]) => { for (let yy = -r; yy <= r; yy += 2) { const hw = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy))); g.fillStyle = yy > 2 ? '#dfe9f5' : '#fff'; g.fillRect(x - hw, y + yy + 2, hw * 2, 2); } }); return c; };
  A.waveTile = () => { const c = cv(48, 8), g = c.getContext('2d'); for (let x = 0; x < 48; x += 16) { R(g, x + 2, 3, 12, 1, '#e6f4ff'); R(g, x + 5, 2, 6, 1, '#fff'); R(g, x + 3, 4, 10, 1, '#9fd0f0'); } return c.toDataURL(); };
  A.umbrella = () => { const c = cv(60, 44), g = c.getContext('2d'); for (let i = 0; i < 52; i++) { const e = Math.abs(i - 26), top = Math.floor(e * e / 70); R(g, 4 + i, 2 + top, 1, 12 - top, Math.floor(i / 7) % 2 ? '#fff' : '#e8424e'); } R(g, 4, 13, 52, 1, '#a02a32'); R(g, 29, 14, 2, 22, '#6b4423');
    R(g, 8, 36, 44, 8, '#2f9ad6'); R(g, 8, 36, 44, 1, '#5ab8ee'); [14, 24, 34, 44].forEach(x => R(g, x, 37, 3, 7, '#fff')); return c; };
  A.ball = () => { const c = cv(16, 16), g = c.getContext('2d'), cols = ['#e8424e', '#fff', '#f2d23a', '#4aa6e8'];
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 49) { const a = Math.atan2(y, x), k = Math.floor((a + Math.PI) / (Math.PI / 2)) % 4; g.fillStyle = cols[k]; g.fillRect(8 + x, 8 + y, 1, 1); } R(g, 5, 4, 2, 2, 'rgba(255,255,255,.85)'); return c; };
  A.gull = f => { const c = cv(24, 12), g = c.getContext('2d'); R(g, 10, 5, 8, 3, '#fff'); R(g, 17, 4, 4, 3, '#fff'); R(g, 21, 5, 2, 1, '#f2a33a'); R(g, 19, 5, 1, 1, '#222');
    if (f) { R(g, 7, 6, 8, 2, '#dfe6ee'); R(g, 3, 8, 6, 2, '#dfe6ee'); R(g, 9, 8, 6, 1, '#aab4c0'); } else { R(g, 8, 2, 8, 3, '#dfe6ee'); R(g, 4, 0, 6, 3, '#dfe6ee'); R(g, 10, 3, 6, 1, '#aab4c0'); } return c; };
  A.crab = f => { const c = cv(20, 12), g = c.getContext('2d'); R(g, 5, 4, 10, 5, '#e8603a'); R(g, 6, 4, 8, 1, '#ff8a5c'); R(g, 6, 2, 1, 2, '#222'); R(g, 13, 2, 1, 2, '#222');
    R(g, f ? 1 : 2, f ? 1 : 3, 3, 3, '#e8603a'); R(g, f ? 16 : 15, f ? 3 : 1, 3, 3, '#e8603a'); for (let i = 0; i < 3; i++) { R(g, 4 + i * 2 - (f ? 1 : 0), 9, 1, 2, '#c24a28'); R(g, 11 + i * 2 + (f ? 1 : 0), 9, 1, 2, '#c24a28'); } return c; };
  A.castle = stage => { const c = cv(40, 36), g = c.getContext('2d'), S = '#e8c878', D = '#c9a65a', L = '#f6dc98';
    R(g, 6, 26, 28, 10, S); R(g, 6, 26, 28, 2, L); R(g, 6, 34, 28, 2, D);
    if (stage >= 2) { R(g, 8, 14, 8, 14, S); R(g, 24, 14, 8, 14, S); R(g, 8, 14, 8, 2, L); R(g, 24, 14, 8, 2, L); [8, 12].forEach(x => R(g, x, 12, 3, 3, S)); [24, 28].forEach(x => R(g, x, 12, 3, 3, S)); R(g, 16, 20, 8, 8, S); R(g, 18, 22, 4, 6, D); R(g, 12, 18, 2, 3, D); R(g, 27, 18, 2, 3, D); }
    if (stage >= 3) { R(g, 19, 6, 2, 10, '#6b4423'); R(g, 14, 12, 12, 3, S); R(g, 21, 6, 6, 4, '#e8424e'); R(g, 21, 6, 6, 1, '#ff6b74'); R(g, 4, 30, 2, 2, '#fff'); R(g, 33, 31, 2, 2, '#f08ab0'); }
    return c; };
  return A;
})();
