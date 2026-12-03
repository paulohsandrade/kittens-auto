# Handover — Kittens Auto

How to set up and run things. Rules are in CLAUDE.md; what to do next is in BACKLOG.md.

## Layout
- `loader.user.js` — tiny Tampermonkey script; loads `kittens-auto.js` from `main` on every page load.
- `kittens-auto.js` — the automation (panel, planner, executor). Work on `dev`, merge to `main` when tested.
- `tools/harness/kg.py` — runs the REAL game (clone of nuclear-unicorn/kittensgame at `../nuclear-unicorn/kittensgame`)
  headless in Chromium, fast-forwarding `game.tick()` (≈4000 ticks/s). `--eval` prints any JS expression at the end.
- `tools/harness/bench.py` — compare settings variants, one line each (runs in parallel).
- `tools/harness/gate.py` — quality gate before releases (baselines in baselines.json).
- `tools/harness/ledger.sh [ticks] [resource]` — where a resource was spent (script's spending ledger).
- `tools/harness/scenarios/*.js` — starting states (only `fresh` so far).

## Setup in a new session (normal: on the PC)
1. Ask for folder access to `D:\kittens-sim` and delete permission there (see CLAUDE.md "Where we work").
2. `bash $HOME/mnt/kittens-sim/kittens-auto-git/tools/runner/g.sh status --short` and `... g.sh log --oneline -3`.
3. The user starts `tools\runner\start_runner.bat` (restart it after watcher.ps1 changes: the allowlist is read
   at start). Push: see CLAUDE.md (bundle → cloud clone → GitHub). Game source for mechanics checks: `D:\kittens-sim\nuclear-unicorn\kittensgame`.

## Fallback: cloud workspace (only if the PC is off)
```
git clone --depth 1 https://github.com/nuclear-unicorn/kittensgame ../nuclear-unicorn/kittensgame   # read-only, public
python3 tools/harness/bench.py --ticks 40000 --variants '{"base":{}}'
```
Chrome: `/usr/bin/google-chrome`; Python Playwright is installed. No npm/pip installs (no network for packages).

## Runner on the user's PC (fast benchmarks) — cheap workflow
- PC: `D:\kittens-sim\kittens-auto-git` (git clone, branch dev) + `D:\kittens-sim\nuclear-unicorn\kittensgame`.
  The user runs `kittens-auto-git\tools\runner\start_runner.bat` (watcher: allowlisted `python tools/harness/...`
  and `git pull --ff-only`). Old zip copy `D:\kittens-sim\kittens-auto` is obsolete.
- From the device shell: `bash $HOME/mnt/kittens-sim/kittens-auto-git/tools/runner/run.sh NAME "CMD" [max_s] [lines]`
  queues a job and waits INSIDE one call (≤170 s), printing only the last lines; `wait.sh NAME` if still running.
- Deploy = push to dev here, then `run.sh pull "git pull --ff-only"`. Then e.g.
  `run.sh b1 "python tools/harness/bench.py --ticks 200000 --seeds 8" 170 2` or longrun.py (saves → saves/local/, ignored).
- Credit discipline: one step per reply, batch variants into one bench job, one-line outputs, no extra polling.
- Python on PC = official 3.13 via `py` (tools/runner/python.txt, written by setup.bat; copy it into the clone's
  tools/runner if setup wasn't run there). MSYS2 python has no pip.
- i5-10400F (12 threads): 8 seeds × 200k ticks in ~96 s.

## Status
Released 0.9.0 on main; dev = main + tooling. Next work: docs/BACKLOG.md "Now".
