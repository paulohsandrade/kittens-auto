# Handover — Kittens Auto

Read this first in a new session. Keep it short and current.

## Layout
- `loader.user.js` — tiny Tampermonkey script; loads `kittens-auto.js` from `main` on every page load.
- `kittens-auto.js` — the automation (panel, planner, executor). Work on `dev`, merge to `main` when tested.
- `tools/harness/kg.py` — runs the REAL game (clone of nuclear-unicorn/kittensgame at `../nuclear-unicorn/kittensgame`)
  headless in Chromium, fast-forwarding `game.tick()` (≈4000 ticks/s). `--eval` prints any JS expression at the end.
- `tools/harness/bench.py` — compare settings variants, one line each (runs in parallel).
- `tools/harness/ledger.sh [ticks] [resource]` — where a resource was spent (script's spending ledger).
- `tools/harness/scenarios/*.js` — starting states (only `fresh` so far).

## Setup in a new session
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

## User decisions (2026-12-01)
- Goal run 1: 130 kittens (≥60 paragon), religion steps per user's guide (see docs/NOTES.md).
- Reset automation modes: none (default) / religion only / full.
- Stained Glass & Basilica: skip by default, toggle to buy.
- Policies: reason about the run's goal (incl. what each blocks/unlocks); fallback Monstrous Advice.
- Pollution: support both on and off.
- Bootstrap: gather + fields + refine until woodcutters out-produce refining; no winter forecast gating there.
- Forecast runs on events (kittens, capacity, season, food/storage buildings, upgrades/techs), plus a cheap per-cycle safety net.
- Push freely to `dev`; merge to `main` only when tested. User tests in-game themselves and resets often.

## Status
See docs/CHANGELOG.md. Released 0.5.0 (stages 1–3 done). Saves for fast tests: tools/harness/saves/y100.txt, y150.txt
(`kg.py --load …`). Next ideas: overall speed (kittens grow slowly: ~26 at year 50, ~37 at year 150), gold income
(geologists/Geodesy) for religion upgrades, mansions path (titanium via zebra trade — no trade module yet!),
festivals, a 'when to reset' estimate in the panel.
