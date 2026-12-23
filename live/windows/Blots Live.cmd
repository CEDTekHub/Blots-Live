@echo off
rem Double-click to open Blots Live. It starts a small window that runs the class game.
setlocal
if not exist "%~dp0app\Blots Live.ps1" goto notunzipped
start "" "%SystemRoot%\System32\conhost.exe" "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -Sta -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0app\Blots Live.ps1"
exit /b 0

:notunzipped
echo.
echo   Please unzip the whole Blots Live folder first:
echo   right-click the zip file and choose "Extract All", then open Blots Live from the new folder.
echo.
pause
exit /b 1
