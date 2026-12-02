// main.js - overlay window, tray, settings, cursor feed, power state.
const { app, BrowserWindow, Tray, Menu, screen, ipcMain, powerMonitor, nativeImage } = require('electron');
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setAppUserModelId('com.rana.app');
if (!app.requestSingleInstanceLock()) app.quit();

const DEFAULTS = { chatty: 'normal', voice: true, visible: true, followCursor: true, startAtLogin: false, localLang: false, notice: true, breaks: true,
                   buddies: true, battery: true, aura: true, outfit: 'auto', scene: 'auto', snowIntensity: 'medium', snowBalls: true, snowPlow: true, rainIntensity: 'medium', rainWindows: true, rainThunder: true, rainPuddles: true, beachBall: true, beachSun: true, beachGulls: true, snowWindows: true, wxReact: true, showHouse: true, house: { roof: '#b8432f', wall: '#e9d9b8', plant: true, lights: true, flag: true },
                   city: { name: 'Cairo', lat: 30.04, lon: 31.24 } };
const file = () => path.join(app.getPath('userData'), 'settings.json');
let settings = { ...DEFAULTS };
try { settings = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file(), 'utf8')) }; } catch (e) {}
const save = () => { try { fs.mkdirSync(path.dirname(file()), { recursive: true }); fs.writeFileSync(file(), JSON.stringify(settings, null, 2)); } catch (e) {} };


// ---------- two long-running hidden PowerShell helpers (never one per poll: that is slow) ----------
const WIN_PS = `
$own = [uint32]${'$'}{OWN}
Add-Type -TypeDefinition @"
using System; using System.Text; using System.Runtime.InteropServices;
public class RW {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc p, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out int v, int s);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT v, int s);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  public static string List(uint own) {
    StringBuilder sb = new StringBuilder("["); bool first = true;
    EnumWindows(delegate(IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h) || IsIconic(h)) return true;
      StringBuilder t = new StringBuilder(256); GetWindowText(h, t, 256); string title = t.ToString();
      if (title.Length == 0 || title == "Program Manager") return true;
      int cloaked; DwmGetWindowAttribute(h, 14, out cloaked, 4); if (cloaked != 0) return true;
      uint pid; GetWindowThreadProcessId(h, out pid); if (pid == own) return true;
      RECT r; if (DwmGetWindowAttribute(h, 9, out r, 16) != 0) return true;
      if (r.R - r.L < 80 || r.B - r.T < 40) return true;
      if (!first) sb.Append(","); first = false;
      sb.Append("[" + h.ToInt64() + "," + r.L + "," + r.T + "," + (r.R - r.L) + "," + (r.B - r.T) + "]"); return true; }, IntPtr.Zero);
    sb.Append("]"); return sb.ToString(); }
}
"@
while ($true) { [Console]::Out.WriteLine([RW]::List($own)); [Console]::Out.Flush(); Start-Sleep -Milliseconds 500 }
`;
const APP_PS = `
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public class FG {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
while ($true) {
  try { $h = [FG]::GetForegroundWindow(); $p = [uint32]0; [void][FG]::GetWindowThreadProcessId($h, [ref]$p)
        $n = (Get-Process -Id $p -ErrorAction Stop).ProcessName; [Console]::Out.WriteLine($n); [Console]::Out.Flush() } catch {}
  Start-Sleep -Seconds 10 }
`;
let winPS = null, appPS = null, winBuf = '', lastWin = '';
function runPS(name, script, onLine) {
  if (process.platform !== 'win32') return null;
  const f = path.join(app.getPath('userData'), name + '.ps1'); try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, script); } catch (e) { return null; }
  const ps = spawn('powershell', ['-NoProfile', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', f], { windowsHide: true });
  let buf = ''; ps.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) onLine(line); } });
  ps.on('error', () => {}); return ps; }
function startWindows(on) {
  if (!on) { if (winPS) { winPS.kill(); winPS = null; } lastWin = ''; return; } if (winPS) return;
  winPS = runPS('windows', WIN_PS.replace('${OWN}', String(process.pid)), line => {
    if (line === lastWin || !win || win.isDestroyed()) return; lastWin = line;
    try { const b = win.getBounds(), list = JSON.parse(line).map(([id, x, y, w, h]) => { const r = screen.screenToDipRect(null, { x, y, width: w, height: h }); return [id, r.x - b.x, r.y - b.y, r.width, r.height]; });
      win.webContents.send('rana:windows', list); } catch (e) {} }); }
function startApps(on) {
  if (!on) { if (appPS) { appPS.kill(); appPS = null; } return; } if (appPS) return;
  appPS = runPS('foreground', APP_PS, name => { if (win && !win.isDestroyed()) win.webContents.send('rana:app', name); }); }
app.on('before-quit', () => { startWindows(false); startApps(false); });

// ---------- one-click updates: check a source folder, copy code files, verify, swap into userData/code, relaunch ----------
const crypto = require('crypto');
const srcDir = () => path.join(app.getPath('desktop'), 'Rana');                  // follows a Desktop moved into OneDrive
const codeDir = () => path.join(app.getPath('userData'), 'code');
const readVer = d => { try { return JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')); } catch (e) { return null; } };
const vcmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1; } return 0; };
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const currentVersion = () => { const inst = readVer(codeDir()), me = readVer(__dirname); return inst && me && vcmp(inst.version, me.version) > 0 ? inst.version : (me ? me.version : '0.0.0'); };
let pending = null;
function checkUpdate(manual) {
  const s = readVer(srcDir()), me = readVer(__dirname);
  if (s && me && s.name === me.name && vcmp(s.version, currentVersion()) > 0) { pending = s.version; if (win && !win.isDestroyed()) win.webContents.send('rana:update', { version: s.version }); return true; }
  if (manual && win && !win.isDestroyed()) win.webContents.send('rana:update', null); return false; }
function applyUpdate() {
  try {
    const src = srcDir(), tmp = path.join(app.getPath('userData'), 'code-new'), keep = /\.(js|html|json|png)$/i, files = fs.readdirSync(src).filter(f => keep.test(f) && fs.statSync(path.join(src, f)).isFile());
    for (const k of ['boot.js', 'main.js', 'preload.js', 'index.html', 'package.json']) if (!files.includes(k)) throw new Error('missing ' + k);
    fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    for (const f of files) { fs.copyFileSync(path.join(src, f), path.join(tmp, f)); if (sha(path.join(src, f)) !== sha(path.join(tmp, f))) throw new Error('checksum mismatch ' + f); }   // never ship a stale copy
    const dst = codeDir(); fs.rmSync(dst, { recursive: true, force: true }); fs.renameSync(tmp, dst); app.relaunch(); app.exit(0);
  } catch (e) { if (win && !win.isDestroyed()) win.webContents.send('rana:update', null); console.error('update failed', e); } }

// ---------- self-test: a file called perf-test next to the code is deleted at launch; each scene runs 50 s, CPU is averaged and logged ----------
async function runSelfTest() {
  const marker = path.join(__dirname, 'perf-test'); if (!fs.existsSync(marker)) return; try { fs.unlinkSync(marker); } catch (e) {}
  const log = path.join(app.getPath('userData'), 'perf-log.txt'), orig = settings.scene, out = ['Rana self-test ' + new Date().toISOString()];
  const cpu = () => { const me = app.getAppMetrics(); return me.reduce((a, p) => a + (p.cpu ? p.cpu.percentCPUUsage : 0), 0); };
  for (const sc of ['off', 'snow', 'rain', 'beach']) {
    if (!win || win.isDestroyed()) break; settings.scene = sc; win.webContents.send('rana:settings', { ...settings, scene: sc }); await new Promise(r => setTimeout(r, 4000)); cpu();
    const samples = []; for (let i = 0; i < 46; i++) { await new Promise(r => setTimeout(r, 1000)); samples.push(cpu()); }
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length; out.push((sc === 'off' ? 'no scene' : sc) + ': ' + avg.toFixed(2) + '% of one core (target under about 4%)'); fs.writeFileSync(log, out.join('\n') + '\n'); }
  settings.scene = orig; if (win && !win.isDestroyed()) win.webContents.send('rana:settings', settings); out.push('done'); fs.writeFileSync(log, out.join('\n') + '\n'); }

let win, tray, signWin, rateMs = 125, lastKey = '';

function sendDisplay() {                      // everything in DIPs, relative to the overlay
  if (!win || win.isDestroyed()) return;
  const d = screen.getPrimaryDisplay(), b = d.bounds, w = d.workArea;
  win.setBounds(b);
  win.webContents.send('rana:display', { scale: d.scaleFactor,
    workArea: { x: w.x - b.x, y: w.y - b.y, w: w.width, h: w.height } });
}

function createWindow() {
  const b = screen.getPrimaryDisplay().bounds;
  win = new BrowserWindow({ ...b, transparent: true, frame: false, hasShadow: false, backgroundColor: '#00000000',
    focusable: false, skipTaskbar: true, resizable: false, show: false, alwaysOnTop: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true, { forward: true });          // click-through by default
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.on('did-finish-load', () => {
    sendDisplay(); win.webContents.send('rana:settings', settings);
    win.webContents.send('rana:power', powerMonitor.isOnBatteryPower()); win.showInactive();
  });
}

function pollCursor() {                       // the page can't see the mouse while click-through
  if (win && !win.isDestroyed() && settings.visible) {
    const p = screen.getCursorScreenPoint(), b = win.getBounds(), k = p.x + ',' + p.y;
    if (k !== lastKey) { lastKey = k; win.webContents.send('rana:cursor', { x: p.x - b.x, y: p.y - b.y }); }
  }
  setTimeout(pollCursor, settings.visible ? rateMs : 1000);
}

function setVisible(v) { settings.visible = v; save(); if (win) win.webContents.send('rana:settings', settings); buildMenu(); }
function openPanel() { if (win) { if (!settings.visible) setVisible(true); win.webContents.send('rana:panel', 'toggle'); } }
function buildMenu() {
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open panel', click: openPanel },
    { label: 'Update', click: () => { if (!checkUpdate(true)) { /* nothing newer */ } else applyUpdate(); } },
    { label: 'Show Rana', type: 'checkbox', checked: settings.visible, click: i => setVisible(i.checked) },
    { type: 'separator' }, { label: 'Quit', click: () => app.quit() }]));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'tray32.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('Rana'); buildMenu();
  tray.on('click', openPanel);
  screen.on('display-metrics-changed', sendDisplay); screen.on('display-added', sendDisplay); screen.on('display-removed', sendDisplay);
  const pw = () => win && win.webContents.send('rana:power', powerMonitor.isOnBatteryPower());
  powerMonitor.on('on-battery', pw); powerMonitor.on('on-ac', pw);
  pollCursor(); startApps(settings.notice !== false); setTimeout(() => checkUpdate(false), 8000); setTimeout(runSelfTest, 6000); setInterval(() => checkUpdate(false), 10 * 60000);
  setInterval(() => { if (win && !win.isDestroyed()) win.webContents.send('rana:idle', powerMonitor.getSystemIdleTime()); }, 10000);   // active-time tracking
});

ipcMain.on('rana:clickable', (_e, on) => { if (win) win.setIgnoreMouseEvents(!on, { forward: true }); });
ipcMain.on('rana:rate', (_e, ms) => { rateMs = Math.max(8, Math.min(1000, +ms || 125)); });
ipcMain.on('rana:setting', (_e, kv) => { Object.assign(settings, kv); save(); if (kv.notice !== undefined) startApps(!!kv.notice); if (kv.startAtLogin !== undefined) app.setLoginItemSettings({ openAtLogin: !!kv.startAtLogin }); });
ipcMain.on('rana:windows-on', (_e, on) => startWindows(!!on));
ipcMain.on('rana:update-check', () => checkUpdate(true));
ipcMain.on('rana:update-apply', () => applyUpdate());
ipcMain.on('rana:quit', () => app.quit());
ipcMain.on('rana:sign-open', () => {                      // the little 'type a task' window
  if (signWin && !signWin.isDestroyed()) return signWin.focus();
  signWin = new BrowserWindow({ width: 380, height: 150, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: true, center: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  signWin.loadFile(path.join(__dirname, 'sign.html'));
});
ipcMain.on('rana:sign-submit', (_e, text) => { if (win) win.webContents.send('rana:task', String(text || '').slice(0, 120)); if (signWin) signWin.close(); });
ipcMain.on('rana:sign-cancel', () => { if (signWin) signWin.close(); });
app.on('window-all-closed', e => e.preventDefault());
