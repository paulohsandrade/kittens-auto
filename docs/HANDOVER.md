# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 — Fast simulator **Phase 2 event jumps**: variable jump size N with the script on, fresh y0->y600 at >=10x real speed, 0 deaths.
Route: sonnet+quick (code on main Sonnet; runner via `quick`). User OK needed before starting (asked 2026-12-11).
Read first: `docs/SIMULATOR_PLAN.md` §3 step 2, §4 Phase 2 row, §8 last 3 lines; `tools/harness/sim/jump.js`; grep `SIM_RUN_JS|--jump` in `tools/harness/kg.py`.
Do: 1) in `jump.js`/`SIM_RUN_JS`: N = min(maxN, ticks to season end, festival end, catnip to 0, next kitten); drop "observe -> N=1"; script cycle once per jump. 2) sim-only shim (flag, default off): job-weight EMA alpha = 1-0.8^(N/20), waste/idle meters weighted by N. 3) runner: `bash tools/runner/run.sh simp2 "python tools/harness/kg.py --sim --jump 100 --ticks 2400000"` vs real long-run numbers (y400 ~101, T(130) ~584). 4) re-run `ka.py simdiff --load y300 --jump 100 --seeds 1 2 3 4 5 6 7 8 9 10`.
Done when: fresh y0->y600 under `--sim`: 0 deaths, speed >=10x real, kittens at y400/y600 within ~5% of real long runs; simdiff N=100 <1%.
Do NOT: change `kittens-auto.js` or the real (non-`--sim`) path; use the sim as judge (gate stays real).
Ask me before: starting this phase; calling the planner if the script behaves very differently under big jumps.

## After that
- Simulator Phases 3-4 (`docs/SIMULATOR_PLAN.md` §4), one session each; then BACKLOG 2 (opening book), planner design first.
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
- 2026-12-11: simulator Phase 1 done (dev, 0c0305e): `ka.py simdiff` real vs `--sim` N=20, 1 year, no script: y100/y300/y600 all <1% (10 seeds), sim 7-8x faster; no jump.js fix. Rare events need 10+ seeds (meteor ~0.4/yr).
- Sim day batching (2c777a4): y0->y50 N=20 22.5k ticks/s (4.7x real), N=100 57.3k (~12x); y50 33-34 vs 32 real kittens, 0 deaths.
- **main = 0.10.6** (gate PASS 2026-12-11): P4 `fullValue` built OFF, no gain (T(130) 587/589/587 vs 584). Simulator work is dev-only (harness, script unchanged).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` (culture storage) built, both OFF: T(130) +21/+24 y worse vs 584 base. Current defaults from y300: T(130) 606/576/570 (584), y400 101.0, idle% 14.4.
- 0.10.4: `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user 2026-12-11).
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
