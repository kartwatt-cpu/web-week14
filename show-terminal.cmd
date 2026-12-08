@echo off
chcp 65001 >nul
title week14 V4.0 正式版 - tsc / test / build
cd /d "%~dp0"
mode con: cols=120 lines=45 >nul 2>&1
echo.
echo PS %CD%^> npx tsc --noEmit
call npx tsc --noEmit
set CODE=%ERRORLEVEL%
echo.
echo PS %CD%^> $LASTEXITCODE
echo %CODE%
echo.
echo PS %CD%^> npm run test
call npm run test
echo.
echo PS %CD%^> npm run build
call npm run build
echo.
echo (这是 W14 的「类型 / 用例 / 构建」三项结果，窗口留在这里方便截图；截完可以直接关掉)
pause