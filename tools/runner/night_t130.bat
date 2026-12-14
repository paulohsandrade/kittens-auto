@echo off
rem Night tuner (CMA-ES) until 07:00. Double-click to start; no Claude and no runner needed. Closing the window stops it;
rem starting it again resumes. Result: tools\harness\out\tune-summary.txt
cd /d "%~dp0..\.."
set /p PY=<tools\runner\python.txt
"%PY%" tools\harness\ka.py tune --t130 --until 07:00 --no-runner-check
pause
