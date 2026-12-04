#!/bin/bash
# (LF line endings are required; see .gitattributes)
# usage: run.sh NAME "python tools/harness/ka.py ..." [max_seconds] [lines]
# Queues the job for the PC runner and waits up to max_seconds (default 170; device calls end at 180 s), then prints
# the last lines (default 12). max_seconds 0 = queue only; then wait for several jobs with: wait.sh NAME1 NAME2 ...
# A NAME that was used before is overwritten.
R="$(cd "$(dirname "$0")" && pwd)"
NAME=$1; CMD=$2; MAX=${3:-170}; N=${4:-12}
mkdir -p "$R/jobs" "$R/results"; rm -f "$R/results/$NAME.txt" "$R/results/$NAME.txt.done"
printf '%s' "$CMD" > "$R/jobs/$NAME.job"
if [ "$MAX" = 0 ]; then
  [ -f "$R/runner.alive" ] && [ $(( $(date +%s) - $(stat -c %Y "$R/runner.alive") )) -lt 15 ] \
    || echo "RUNNER CLOSED: ask the user to start tools\\runner\\start_runner.bat (job $NAME stays queued)"
  echo "queued $NAME"; exit 0
fi
exec bash "$R/wait.sh" "$NAME" --max "$MAX" --lines "$N"
