@echo off
chcp 65001 >nul
title week13 V4.0 RC - tsc / build / preview
cd /d "%~dp0"
mode con: cols=110 lines=40 >nul 2>&1
echo.
echo PS %CD%^> npx tsc --noEmit
call npx tsc --noEmit
set CODE=%ERRORLEVEL%
echo.
echo PS %CD%^> $LASTEXITCODE
echo %CODE%
echo.
echo PS %CD%^> npm run build
call npm run build
echo.
echo PS %CD%^> npm run preview -- --port 4173
call npm run preview -- --port 4173
echo.
echo (preview exited - close this window when you are done)
pause