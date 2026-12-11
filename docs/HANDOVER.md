# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 — Fast simulator **Phase 1 differential test**: `ka.py simdiff SAVE` (real vs `--sim` jump N=20, same save, 1 year, no script).
Route: sonnet+quick (code on main Sonnet; runner via `quick`).
Read first: `docs/SIMULATOR_PLAN.md` §2 (rules list), §4 Phase 1 row, §8 last lines; grep `--sim|SIM_RUN_JS|def main` in `tools/harness/kg.py`; `tools/harness/sim/jump.js` (57 lines); grep `add_parser` in `tools/harness/ka.py`.
Do: 1) add `simdiff` to `ka.py`: load SAVE twice (real ticks vs `--sim`), run 1 year, no script; print every resource/building/kitten count >1% off, plus starchart/meteor totals (3-seed means, ±10%). 2) runner: `bash tools/runner/run.sh simdiff100 "python tools/harness/ka.py simdiff <y100 save>"`, then y300 and y600 saves (find them via `docs/TOOLS.md`). 3) trace each miss to a §2 rule; fix in `jump.js` (sim-only).
Done when: diff <1% on y100/y300/y600 saves (random-event totals within ±10% over 3 seeds), each remaining miss explained.
Do NOT: change `kittens-auto.js` or the real (non-`--sim`) path; compare tick-by-tick (RNG order differs); use the sim as judge.
Ask me before: calling the planner if a gap has no clear cause; starting Phase 2.

## After that
- Simulator Phases 2-4 (`docs/SIMULATOR_PLAN.md` §4), one session each; then BACKLOG 2 (opening book), planner design first.
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
- 2026-12-11: sim day batching done (dev, 2c777a4): y0→y50 N=20 22.5k ticks/s (4.7x real), N=100 57.3k (~12x); y50 33-34 vs 32 real kittens, 0 deaths. Script unchanged.
- Simulator Phase 0 (fe45bff): `kg.py --sim [--jump N]`; main = 0.10.6.
- **main = 0.10.6** (gate PASS 2026-12-11): P4 `fullValue` built OFF, no gain (T(130) 587/589/587 vs 584).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` (culture storage) built, both OFF: T(130) +21/+24 y worse vs 584 base. Current defaults from y300: T(130) 606/576/570 (584), y400 101.0, idle% 14.4.
- 0.10.4: **3c done**: `ffSaveHuts`; user turned `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (2026-12-11). With `firstFactory`+`storageBoosters`: T(130) 584/607/622 (604) vs base 872/586/767 (742); s2 +21 y.
- **3b done (dev, 0.10.3)**: `firstFactory` flag (off). Alone: no Fascism, T(130) +29 y. With `storageBoosters`: Fascism y543-570, T(130) 721 vs 742 avg, seed 2 +139 y.
- 0.10.2: Off by default: `shipInvest`, `chainPlanner` (P2b storageBoosters: culture route to Fascism ~10 y, but 2 runs missed: factory never built, y550 116.3/115.3 vs 119.0), `chainSplitDT` knob. `praise-while-blocked` on.
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths.
- Runner window v2 (reopen `start_runner.bat`): live progress, short labels, `--desc`, `--base`, `batch.sh` headers.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
