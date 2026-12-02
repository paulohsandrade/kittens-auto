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

## Runner on the user's PC (fast benchmarks)
- `D:\kittens-sim\kittens-auto` (this repo, dev) + `D:\kittens-sim\nuclear-unicorn\kittensgame` (game source).
- User keeps `tools\runner\start_runner.bat` open; Claude writes `tools/runner/jobs/<name>.job` (one allowed command:
  `python tools/harness/{kg,bench,longrun,profile}.py ...`) via the device bridge, reads `results/<name>.txt` (+ `.done`).
- Python = official 3.13 via `py` launcher (saved in tools/runner/python.txt by setup.bat); MSYS2 python has no pip.
- Code updates: copy changed files with device_commit_files (or zip + unzip in device_bash). No Git on the PC yet.
- i5-10400F (12 threads): 8 seeds × 200k ticks in 96 s (cloud box: 2 cores, ~5 min for 4 seeds).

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
