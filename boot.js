// boot.js - loads the newest code: userData/code (installed update) or the built-in copy.
const { app } = require('electron');
const path = require('path'), fs = require('fs');
const ver = d => { try { return JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')).version; } catch (e) { return null; } };
const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((x[i]||0) !== (y[i]||0)) return (x[i]||0) > (y[i]||0) ? 1 : -1; } return 0; };
const builtin = __dirname, installed = path.join(app.getPath('userData'), 'code');
let dir = builtin;
const iv = ver(installed), bv = ver(builtin);
if (iv && bv && cmp(iv, bv) > 0 && fs.existsSync(path.join(installed, 'main.js'))) dir = installed;
try { require(path.join(dir, 'main.js')); }
catch (e) {                                   // a bad update must never break the app
  if (dir === builtin) throw e;
  try { fs.rmSync(installed, { recursive: true, force: true }); } catch (_) {}
  require(path.join(builtin, 'main.js'));
}
