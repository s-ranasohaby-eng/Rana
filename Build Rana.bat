@echo off
REM Double-click this file. It builds the Rana installer (Rana-Setup-x.y.z.exe) and opens the folder it lands in.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening the download page - install the LTS version, then run this file again.
  start https://nodejs.org/en/download
  pause
  exit /b 1
)
echo === Installing build tools (first time takes a few minutes) ===
call npm install
if errorlevel 1 goto fail
echo === Building the installer ===
call npm run dist
if errorlevel 1 goto fail
echo.
echo Done! Run dist\Rana-Setup-*.exe to install Rana. (If Windows shows "Windows protected your PC", click More info, then Run anyway.)
start "" "%~dp0dist"
pause
exit /b 0
:fail
echo.
echo Something went wrong - scroll up to see the error.
pause
exit /b 1
