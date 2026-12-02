# Rana - an 8-bit desktop buddy

Rana is a pixel version of you who lives at the bottom of your screen, walks around while you work, talks in speech
bubbles and reacts to what is going on. Electron + plain HTML/CSS/JS. No frameworks, no build step, no native modules.

## Run it
1. Install Node.js (LTS) from nodejs.org.
2. In this folder:  `npm install`  then  `npm start`
3. She appears just above your taskbar. Click the little **RANA ▾** tab at the top of the screen (or the tray icon) for the panel.
   Right-click the tray icon for a tiny backup menu (Open panel, Update, Show Rana, Quit).

## Get the real Windows installer (easiest first)
* **On your PC (double-click):** run **Build Rana.bat**. It installs the build tools, makes `dist\Rana-Setup-1.0.0.exe`, and opens the folder. Run that file to install Rana (Start menu + desktop shortcuts, and it launches when done).
* **No setup at all:** upload this folder to a GitHub repository, open the Actions tab, run **Build Rana installer**, and download the finished `.exe` (workflow is in `.github/workflows/build.yml`).

## Other ways to package
* Portable folder:  `npm run pack`  (uses @electron/packager, output in `dist/`, win32 x64)
  For an ARM laptop edit `--arch=x64` to `--arch=arm64` in package.json.
* One-click installer (Start menu + desktop shortcuts):  `npm run dist`  (electron-builder, NSIS)

**Windows SmartScreen:** the app is unsigned, so the first time you run it Windows shows "Windows protected your PC".
Click **More info**, then **Run anyway**. This only happens once.

Start at login is a switch in the panel (Settings tab). The app id is `com.rana.app`.

## Edit what she says
Everything she says is in **lines.js** (slang, jokes, yes/no questions with replies, mood lines, app comments, Egyptian
Arabic lines, snow/rain lines...). Her buddies' conversations are at the top of **buddies.js**. Which outfit she wears on which
weekday is `autoDays` at the bottom of lines.js (0 = Sunday ... 6 = Saturday). No code needed.
Your weather city is `city` in `settings.json` (in the app's userData folder: `%APPDATA%\Rana`), default Cairo.

## Ship an update (no reinstalling)
1. Put the edited files in a folder named **Rana** on your Desktop (the app follows a Desktop moved into OneDrive).
2. Bump `"version"` in that folder's package.json (e.g. 1.0.0 -> 1.0.1). Keep `"name": "rana"`.
3. Within 10 minutes (or from the panel: Settings > Check updates, or tray > Update) the panel shows **Update Rana to vX**
   and she announces it. One click copies the .js/.html/.json/.png files into a temp folder, verifies every file by checksum
   and checks the key files exist, swaps it into `userData/code`, and relaunches.
4. `boot.js` always loads the newer of the installed update and the built-in copy. If an installed update fails to start,
   it is deleted and the built-in version loads, so the app can never be broken by an update. Electron itself never changes.

## Self-test (CPU)
Create an empty file called `perf-test` next to `main.js`, then start the app. It deletes the file, shows each scene
(none, snow, rain, beach) for 50 seconds, measures its own CPU with `app.getAppMetrics()` and writes the averages to
`perf-log.txt` in the userData folder. Target: every scene under about 4% of one core. Asleep for a minute, Task Manager
should show near 0%.

## Files
boot.js (loader for updates) - main.js (overlay window, tray, settings, helpers, updater, self-test) - preload.js (allow-listed IPC)
index.html (overlay page) - art.js (character, house, buddies) - lines.js (everything she says) - buddies.js (visitors + dialogue)
brain.js (state machine, speech, input, frame loop) - aura.js (aura, levels, streak, badges) - panel.js (drop-down panel)
play.js (feeding + Catch the coffee) - focus.js (focus mode, breaks, to-do sign) - world.js (weather, battery, apps)
scenes.js (the one function that picks the scene) - snow.js, snow-art.js, snow2.js (snow, snowmen, plow) - rain.js, beach.js, scene-art.js
sign.html (task prompt window) - icon.ico / icon.png / tray16.png / tray32.png

## Testing checklist (on your own computer)
- [ ] She appears just above the taskbar, no taskbar button, at normal and 150% display scaling.
- [ ] Clicks pass through everywhere except on her, her bubbles, buddies, the tray, the house, snowballs/snowmen, the beach ball.
- [ ] Clicking her, answering YES/NO, and dragging her all work.
- [ ] Feeding works by clicking a snack and by dragging it onto her.
- [ ] The tab opens/closes the panel, every button works, settings survive a restart.
- [ ] An achievement pop-up appears.
- [ ] Snow piles on real windows, falls when you move or close one, and the mouse kicks it up.
- [ ] Three stacked snowballs become a snowman, and the dress-up panel works.
- [ ] Rain splashes on windows, puddles grow, lightning flashes; at the beach the ball bounces, she swims with her legs hidden, and never wanders into the sea.
- [ ] Run the self-test. Asleep for a minute: Task Manager shows near 0% CPU.
- [ ] Bump the version in the Desktop\Rana folder and confirm the one-click update works.
