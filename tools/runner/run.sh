#!/bin/bash
# (LF line endings are required; see .gitattributes)
# Run from the device shell (Claude). usage: run.sh NAME "python tools/harness/..." [max_seconds] [lines]
# Queues the job for the runner on the PC and waits inside this one call; prints only the last lines.
R="${KGA_RUNNER:-$HOME/mnt/kittens-sim/kittens-auto-git/tools/runner}"
[ -d "$R" ] || R="$HOME/mnt/kittens-sim/kittens-auto/tools/runner"
NAME=$1; CMD=$2; MAX=${3:-170}; N=${4:-3}
rm -f "$R/results/$NAME.txt" "$R/results/$NAME.txt.done"
printf '%s' "$CMD" > "$R/jobs/$NAME.job"
for i in $(seq 1 $((MAX/2))); do [ -f "$R/results/$NAME.txt.done" ] && { grep -v '^\s*$' "$R/results/$NAME.txt" | tail -n "$N"; exit 0; }; sleep 2; done
echo "STILL RUNNING $NAME (use wait.sh $NAME)"
