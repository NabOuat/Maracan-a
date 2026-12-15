@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Installer Node.js 22.19 ou plus recent puis relancer.
 pause
 exit /b 1
)
node -e "fetch('http://127.0.0.1:5189/api/retours',{signal:AbortSignal.timeout(2500)}).then(r=>process.exit(r.status===405?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
 start "" "http://127.0.0.1:5189/"
 exit /b 0
)
if not exist node_modules\vite\bin\vite.js (
 call npm.cmd ci
 if errorlevel 1 (
 pause
 exit /b 1
 )
)
call npm.cmd run dev -- --host 127.0.0.1 --port 5189 --strictPort --open
if errorlevel 1 pause
