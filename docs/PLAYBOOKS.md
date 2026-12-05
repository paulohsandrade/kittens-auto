# Playbooks

All simulations: `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]` from
`~/mnt/kittens-sim/kittens-auto-git` (device shell). Several jobs: queue each with max_s 0, then one
`bash tools/runner/wait.sh N1 N2 ...`. "RUNNER CLOSED" = ask the user to start `tools\runner\start_runner.bat`.
ka.py prints ≤ ~10 lines; the full output is in tools/harness/out/ (read it only when needed).

## Run an experiment (PC runner)
1. Commit the change on `dev` (g.sh). The runner works on the PC copy itself: no pull needed.
2. All variants in ONE job (inline, no files; JSON works too):
   `run.sh exp1 "python tools/harness/ka.py bench --ticks 200000 --seeds 4 base hw6:housingWeight=6,maxWaitSec=900"`
   Mid game: add `--load y300` (= saves/local/long-s1/y300.txt) or `--fixture y300` (current code from fresh).
   If it prints STILL RUNNING, next step `bash tools/runner/wait.sh exp1`.
3. One line in docs/EXPERIMENTS.md (date, version, command, result, conclusion). Commit.

## Night run (tuner, no AI during the night)
1. The runner is open. Queue: `bash tools/runner/run.sh night "python tools/harness/ka.py tune --until 08:00" 0`
   (or the user double-clicks `tools\runner\night.bat [HH:MM]`). One job; it resumes the same code's state.
2. Do not queue other heavy jobs during the night (the tuner uses all threads). Closing the runner stops it cleanly.
3. Morning: `bash tools/runner/wait.sh night --max 5 --lines 14` → summary (≤ 10 lines; also
   tools/harness/out/tune-summary.txt). Full log: saves/local/tune/<fp>/results.jsonl. Then NEXT_PROMPT "Night review".

## Release (dev → main) — work is on the PC copy (CLAUDE.md "Where we work")
1. Bump `VERSION`, CHANGELOG/BACKLOG entries; commit with `g.sh`.
2. `run.sh gate "python tools/harness/ka.py gate"` → must print PASS. Copy the averages into
   tools/harness/baselines.json and commit. Never `gate --update`: it skips every check (deaths, stall) and writes whatever came out; edit the numbers by hand
   after a PASS instead (one value per check, e.g. fresh/late averages; lateStart/deaths stay).
3. `bash tools/runner/push.sh`; stage `D:\kittens-sim\kittens-auto-git\tools\runner\xfer\dev.bundle`.
4. Cloud clone (add_repo + `git clone --depth 1 -b dev`): `git fetch BUNDLE dev:pc`,
   `git fetch --depth=50 origin +main:refs/remotes/origin/main`, check `git merge-base --is-ancestor origin/main pc`,
   then `git push origin pc:dev pc:main`. Tell the user: reload the game page.

## Investigate a save / bug report
1. Get the save (user exports; put it in tools/harness/saves/local/).
2. Look with probes: `ka.py probe storage --load SAVE --ticks 4000` (probes/*.js: storage, jobs, goals,
   research_chain, techs_later; a new question = a new small probes/NAME.js, or an inline JS expression in quotes).
   One game with its log: `ka.py run --load SAVE --ticks 4000 --log 10`. Spending: `ka.py ledger --res wood`.
3. Find the cause in the code; check the mechanic in the game source. 4. Fix, add a scenario or save if the bug
   can come back, run an experiment, log it.
