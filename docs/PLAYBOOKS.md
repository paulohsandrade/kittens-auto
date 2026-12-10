# Playbooks

All simulations: `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]` from
the repo root `D:\claude-projects\kittens-auto` (Bash tool). Several jobs: queue each with max_s 0, then one
`bash tools/runner/wait.sh N1 N2 ...`. "RUNNER CLOSED" = ask the user to start `tools\runner\start_runner.bat`.
The user watches the runner window: ALWAYS add `--desc "plain words: what this job tests"`, `--base JOB` when a
bench/long should be compared with an earlier job, and for 2+ jobs first `bash tools/runner/batch.sh "what is
tested and why" N1 N2 ...` (see TOOLS.md "Runner window").
ka.py prints ≤ ~10 lines; the full output is in tools/harness/out/ (read it only when needed).

## Run an experiment (PC runner)
1. Commit the change on `dev` (plain `git commit`). The runner works on this copy itself: no pull needed.
2. All variants in ONE job (inline, no files; JSON works too):
   `run.sh exp1 "python tools/harness/ka.py bench --ticks 200000 --seeds 4 base hw6:housingWeight=6,maxWaitSec=900" --desc "housingWeight 6 vs base"`
   Mid game: add `--load y300` (= saves/local/long-s1/y300.txt) or `--fixture y300` (current code from fresh).
   If it prints STILL RUNNING, next step `bash tools/runner/wait.sh exp1`.
3. One line in docs/EXPERIMENTS.md (date, version, command, result, conclusion). Commit.

## Night run (tuner, no AI during the night)
1. The runner is open. Queue: `bash tools/runner/run.sh night "python tools/harness/ka.py tune --until 08:00" 0`
   (or the user double-clicks `tools\runner\night.bat [HH:MM]`). One job; it resumes the same code's state.
2. Do not queue other heavy jobs during the night (the tuner uses all threads). Closing the runner stops it cleanly.
3. Morning: `bash tools/runner/wait.sh night --max 5 --lines 14` → summary (≤ 10 lines; also
   tools/harness/out/tune-summary.txt). Full log: saves/local/tune/<fp>/results.jsonl. Then NEXT_PROMPT "Night review".

## Release (dev → main)
1. Bump `VERSION`, CHANGELOG/BACKLOG entries; commit on `dev`.
2. `run.sh gate "python tools/harness/ka.py gate"` → must print PASS. Copy the averages into
   tools/harness/baselines.json and commit. Never `gate --update`: it skips every check (deaths, stall) and writes whatever came out; edit the numbers by hand
   after a PASS instead (one value per check, e.g. fresh/late averages; lateStart/deaths stay).
3. `git fetch origin`, then `git merge-base --is-ancestor origin/main dev` (must succeed: fast-forward only;
   if it fails, stop and look, never force).
4. `git push origin dev dev:main`. No PR. Tell the user: reload the game page.

## Investigate a save / bug report
1. Get the save (user exports; put it in tools/harness/saves/local/).
2. Look with probes: `ka.py probe storage --load SAVE --ticks 4000` (probes/*.js: storage, jobs, goals,
   research_chain, techs_later; a new question = a new small probes/NAME.js, or an inline JS expression in quotes).
   One game with its log: `ka.py run --load SAVE --ticks 4000 --log 10`. Spending: `ka.py ledger --res wood`.
3. Find the cause in the code; check the mechanic in the game source. 4. Fix, add a scenario or save if the bug
   can come back, run an experiment, log it.

## Template (subagent)
Read D:\claude-projects\kittens-auto\CLAUDE.md, then docs\HANDOVER.md, then only: <docs the task needs>.
Every simulation through the PC runner (tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines];
several: max 0 + wait.sh N1 N2). The user watches the runner window: give every job `--desc "plain words"`,
`--base EARLIERJOB` to compare a bench/long with an earlier job, and before 2+ jobs `bash tools/runner/batch.sh
"what and why" N1 N2 ...`.
TASK: <what to find / build>
START STATE: <fresh game | tools/harness/saves/local/long-s1/yNNN.txt>
GOAL / STOP: <condition>; give up and report if <limit>.
HARD RULES: never push to main or release (the main chat does that with the user); keep gate.py passing on dev;
short outputs; you are the only agent editing the docs now.
WHEN DONE: one line per result in EXPERIMENTS; CHANGELOG/BACKLOG/HANDOVER if things changed; commit.
REPORT (max ~15 lines, plain words): results with numbers, what changed, decisions for the user, open questions.
