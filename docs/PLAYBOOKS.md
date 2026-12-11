# Playbooks

All simulations: `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]` from repo root `D:\claude-projects\kittens-auto` (Bash tool). Several jobs: queue each with `max_s 0`, then one `bash tools/runner/wait.sh N1 N2 ...`. "RUNNER CLOSED" = ask the user to start `tools\runner\start_runner.bat`.
Always add `--desc "plain words: what this job tests"`, `--base JOB` when comparing with an earlier job, and before 2+ jobs run `bash tools/runner/batch.sh "what and why" N1 N2 ...` (see `docs/TOOLS.md` "Runner window").
`ka.py` prints ≤ ~10 lines; full output is in `tools/harness/out/` (read via `quick` Haiku only when needed).

## Run an experiment (PC runner)
1. Commit the change on `dev` (`plain git commit` via `quick`). The runner runs on your local copy: no push needed.
2. All variants in ONE job:
   `run.sh exp1 "python tools/harness/ka.py bench --ticks 200000 --seeds 4 base hw6:housingWeight=6,maxWaitSec=900" --desc "housingWeight 6 vs base"`
   Mid-game: add `--load y300` (`saves/local/long-s1/y300.txt`) or `--fixture y300` (current code from fresh).
   If it prints `STILL RUNNING`, delegate `bash tools/runner/wait.sh exp1` to `quick` (Haiku).
3. Append one line in `docs/EXPERIMENTS.md` (date, version, command, result, conclusion) and commit via `quick`.

## Night run (tuner, no AI during the night)
1. Queue: `bash tools/runner/run.sh night "python tools/harness/ka.py tune --until 08:00" 0` (or user double-clicks `tools\runner\night.bat [HH:MM]`). One job; resumes the same code's state.
2. Do not queue other heavy jobs during the night (uses all threads). Closing the runner stops it cleanly.
3. Morning: `bash tools/runner/wait.sh night --max 5 --lines 14` -> summary (`tools/harness/out/tune-summary.txt`, full log `saves/local/tune/<fp>/results.jsonl`). Set `NEXT_PROMPT` to "Night review".

## Release (`dev` -> `main` via `/finish`)
1. Bump `VERSION` in `kittens-auto.js`; update `CHANGELOG.md` / `BACKLOG.md`; commit on `dev`.
2. Run `run.sh gate "python tools/harness/ka.py gate"` -> must print `PASS`. Copy averages into `tools/harness/baselines.json` by hand and commit (never `gate --update`: it skips deaths/stall checks).
3. Push `dev` (`git push origin dev`), open ONE PR `dev` -> `main` (`gh pr create --base main --head dev ...`), and merge it (`gh pr merge --merge`). Rollback = revert the PR.
4. Tell the user: reload the game page.

## Investigate a save / bug report
1. Put user save in `tools/harness/saves/local/`.
2. Dispatch `quick` (Haiku) to run probes/ledgers and extract key lines: `ka.py probe storage --load SAVE --ticks 4000` (`probes/*.js`: `storage`, `jobs`, `goals`, `research_chain`, `techs_later`), `ka.py run --load SAVE --ticks 4000 --log 10`, or `ka.py ledger --res wood`.
3. Check the mechanic in `../nuclear-unicorn/kittensgame` before trusting wiki/memory. Fix, add scenario/save if repeatable, benchmark, and log.

## Template (parallel `/next auto` `worker` subagent)
Read `D:\claude-projects\kittens-auto\CLAUDE.md`, `docs\HANDOVER.md`, and ONLY: `<docs/files needed>`.
Simulations via PC runner (`tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]`; several: `max 0` + `wait.sh`). Include `--desc "plain words"`, `--base EARLIERJOB`, and `batch.sh` before 2+ jobs.
TASK: `<what to find / build>`
START STATE: `<fresh game | tools/harness/saves/local/long-s1/yNNN.txt>`
GOAL / STOP: `<condition>; give up and report if <limit>`
HARD RULES: never push to `main` or open PRs; keep `gate.py` passing on `dev`; never edit shared docs (`HANDOVER`, `BACKLOG`, `CHANGELOG`, `EXPERIMENTS`) during parallel runs—return 1-line entries in your report instead.
REPORT (max ~10 lines, plain words): benchmark numbers, files changed, 1-line log entries to merge, decisions for the user.
