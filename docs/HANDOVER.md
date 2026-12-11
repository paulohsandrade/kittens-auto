# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 — Fast simulator: **day batching** in `tools/harness/sim/jump.js` (design = `docs/SIMULATOR_PLAN.md` §8).
Route: sonnet+quick (code on main Sonnet; runner via `quick`).
Read first: `docs/SIMULATOR_PLAN.md` §8 only; `tools/harness/sim/jump.js` (35 lines); grep `onNewDay` in game `js/calendar.js`.
Do: 1) skip the daily `game.upgrade({policies:["authocracy"]})` refresh inside the jump's `calendar.tick()` loop, redo it once per jump; observe-window handling per §8; stub network timers in sim. 2) `bash tools/runner/run.sh simy50 "python tools/harness/kg.py --sim --ticks 200000 --log 0"` and `--jump 100`; compare to Phase 0 (N=20 9.5k, N=100 12.8k, real 4.8k ticks/s, y50 32-33 kittens).
Done when: N=20 ≥ ~16k ticks/s (≥3.5x real), y50 kittens within ±2 of real, 0 deaths.
Do NOT: change `kittens-auto.js` or the real (non-`--sim`) path; replace the real game as judge.
Ask me before: Phase 2 (script once per jump, SIMULATOR_PLAN §7 Q2) if speed stays below ~4x.

## After that
- Simulator Phases 1-4 (`docs/SIMULATOR_PLAN.md` §4, §8 changes), one session each; then BACKLOG 2 (opening book), planner design first.
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
- 2026-12-11: simulator Phase 0 done (dev, fe45bff): `kg.py --sim [--jump N]`, y0→y50 9.5k ticks/s vs 4.8k real (~2x), y50 33 vs 32 kittens. Bottleneck: daily policy refresh in `onNewDay`; fix designed in SIMULATOR_PLAN §8 (est. ~4x N=20, ~30x N=200). Script unchanged, main = 0.10.6.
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
