@echo off
rem Night tuner: queues "ka.py tune" on the open runner. Usage: night.bat [HH:MM end time, default 08:00]
rem Morning summary: tools\runner\results\night.txt (or tools\harness\out\tune-summary.txt)
set U=%1
if "%U%"=="" set U=08:00
> "%~dp0jobs\night.job" echo python tools/harness/ka.py tune --until %U%
echo Night tuner queued until %U%. Keep the runner window open.
pause
