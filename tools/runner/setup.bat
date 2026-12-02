@echo off
title Kittens Auto - one-time setup
rem Run from the folder that should hold both repositories (e.g. D:\kittens-sim).
cd /d "%~dp0"
where git >nul 2>nul || (echo Git is not installed: https://git-scm.com/download/win & pause & exit /b 1)
where python >nul 2>nul || (echo Python is not installed: https://www.python.org/downloads/ & pause & exit /b 1)
if not exist kittens-auto git clone https://github.com/paulohsandrade/kittens-auto kittens-auto
cd kittens-auto & git checkout dev & git pull --ff-only & cd ..
if not exist nuclear-unicorn\kittensgame git clone --depth 1 https://github.com/nuclear-unicorn/kittensgame nuclear-unicorn\kittensgame
python -m pip install --upgrade playwright
python -m playwright install chromium
echo.
echo Setup done. Start the runner with: kittens-auto\tools\runner\start_runner.bat
pause
