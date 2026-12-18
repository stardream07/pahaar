@echo off
setlocal
cd /d "%~dp0"
title PAHAAR - local preview
if not exist "index.mjs" (
  echo Extract the full PAHAAR ZIP first, then double-click this file again.
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or newer from https://nodejs.org/ and reopen this launcher.
  pause
  exit /b 1
)
set "TABLE="
echo Starting PAHAAR at http://127.0.0.1:3030/
echo Keep this window open. Press Ctrl+C to stop the local server.
node --input-type=module -e "import {execFile} from 'node:child_process'; process.argv.push('--local'); await import('./index.mjs'); const url='http://127.0.0.1:3030/'; const page=await fetch(url,{signal:AbortSignal.timeout(6000)}); if(page.ok && (await page.text()).includes('PAHAAR'))execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],err=>{if(err)console.log('Open '+url+' in your browser.')});"
if errorlevel 1 (
  echo Startup failed. Check the error above. If port 3030 is in use, close the earlier server first.
  pause
  exit /b 1
)
