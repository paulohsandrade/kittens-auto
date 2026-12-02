# Playbooks

## Run an experiment (PC runner)
1. Commit + push to `dev`. 2. Device shell: `R=$HOME/mnt/kittens-sim/kittens-auto-git/tools/runner;`
   `bash $R/run.sh pull "git pull --ff-only" 60 1`. 3. Put all variants in ONE bench job:
   `bash $R/run.sh NAME "python tools/harness/bench.py --ticks 200000 --seeds 4 --variants '{...}'" 170 N`
   (names get a time suffix; if it prints STILL RUNNING, run the printed wait.sh command next step).
4. Log one entry in docs/EXPERIMENTS.md (date, version, command, result, conclusion). Commit.

## Release (dev → main)
1. Bump `VERSION`, CHANGELOG entry. Push dev, pull on the PC.
2. `run.sh gate "python tools/harness/gate.py" 170 8` → must print PASS.
3. Shallow single-branch clone: `git fetch --depth=50 origin +main:refs/remotes/origin/main`, check
   `git merge-base --is-ancestor origin/main dev`, then `git push origin dev:main`.
4. Copy the averages from step 2's gate output into tools/harness/baselines.json on dev, commit, push.
   Do NOT run `gate.py --update` on the PC: it edits a tracked file there and the next `git pull --ff-only`
   aborts (fix: write `git show HEAD:<file>` back with CRLF line endings). Tell the user: reload the game page.

## Investigate a save / bug report
1. Get the save (user exports; put it in tools/harness/saves/local/). 2. One run with the questions as `--eval`:
   `python tools/harness/kg.py --load SAVE --ticks 4000 --log 30 --eval "kgAuto.dbg.candidate()"`.
3. Find the cause in the code; check the mechanic in the game source. 4. Fix, add a scenario or save if the bug
   can come back, run an experiment, log it.
