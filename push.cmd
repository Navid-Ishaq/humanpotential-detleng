@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0PUSH.ps1"
exit /b %errorlevel%
