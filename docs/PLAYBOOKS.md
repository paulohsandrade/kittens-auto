# Playbooks

## Run an experiment (PC runner)
1. Commit + push to `dev`. 2. Device shell: `R=$HOME/mnt/kittens-sim/kittens-auto-git/tools/runner;`
   `bash $R/run.sh pull "git pull --ff-only" 60 1`. 3. Put all variants in ONE bench job:
   `bash $R/run.sh NAME "python tools/harness/bench.py --ticks 200000 --seeds 4 --variants '{...}'" 170 N`
   (names get a time suffix; if it prints STILL RUNNING, run the printed wait.sh command next step).
4. Log one entry in docs/EXPERIMENTS.md (date, version, command, result, conclusion). Commit.

## Release (dev → main) — work is on the PC copy (CLAUDE.md "Where we work")
1. Bump `VERSION`, CHANGELOG/BACKLOG entries; commit with `g.sh`.
2. `run.sh gate "python tools/harness/gate.py" 170 8` → must print PASS. Copy the averages into
   tools/harness/baselines.json and commit. Never `gate.py --update` (it would leave a changed tracked file).
3. `bash tools/runner/push.sh`; stage `D:\kittens-sim\kittens-auto-git\tools\runner\xfer\dev.bundle`.
4. Cloud clone (add_repo + `git clone --depth 1 -b dev`): `git fetch BUNDLE dev:pc`,
   `git fetch --depth=50 origin +main:refs/remotes/origin/main`, check `git merge-base --is-ancestor origin/main pc`,
   then `git push origin pc:dev pc:main`. Tell the user: reload the game page.

## Investigate a save / bug report
1. Get the save (user exports; put it in tools/harness/saves/local/). 2. One run with the questions as `--eval`:
   `python tools/harness/kg.py --load SAVE --ticks 4000 --log 30 --eval "kgAuto.dbg.candidate()"`.
3. Find the cause in the code; check the mechanic in the game source. 4. Fix, add a scenario or save if the bug
   can come back, run an experiment, log it.
