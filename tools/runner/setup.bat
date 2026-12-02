@echo off
title Kittens Auto - one-time setup
rem Installs Playwright (Python) and its Chromium. The code itself is delivered into D:\kittens-sim by Claude.
where python >nul 2>nul || (echo Python is not installed: https://www.python.org/downloads/ & pause & exit /b 1)
python -m pip install --upgrade playwright
python -m playwright install chromium
echo.
echo Setup done. Start the runner with: %~dp0start_runner.bat
pause
