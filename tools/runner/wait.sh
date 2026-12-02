#!/bin/bash
# (LF line endings are required; see .gitattributes)
# usage: wait.sh NAME [max_seconds] [lines] -> waits for results/NAME.txt.done, prints the last lines
R="${KGA_RUNNER:-$HOME/mnt/kittens-sim/kittens-auto-git/tools/runner}"
[ -d "$R" ] || R="$HOME/mnt/kittens-sim/kittens-auto/tools/runner"
NAME=$1; MAX=${2:-170}; N=${3:-3}
for i in $(seq 1 $((MAX/2))); do [ -f "$R/results/$NAME.txt.done" ] && { grep -v '^\s*$' "$R/results/$NAME.txt" | tail -n "$N"; exit 0; }; sleep 2; done
echo "STILL RUNNING $NAME"
