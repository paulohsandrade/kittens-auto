# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 — Simulator **Phase 3**: `ka.py simcheck` (docs/SIMULATOR_PLAN.md §5 thresholds) and `bench/long --sim` via runner; report in EXPERIMENTS.
Route: sonnet+quick (code on main Sonnet; runner via `quick`). User OK needed before starting.
Read first: `docs/SIMULATOR_PLAN.md` §4 Phase 3 row and §5; grep `--sim|simdiff` in `tools/harness/ka.py`; `docs/EXPERIMENTS.md` tail (Phase 2 entry).
Do: 1) implement simcheck per §5; 2) `long --sim` passing `--sim --sim-shim --jump 300` to `kg.py`; 3) run on y300 saves vs real p5off numbers (y400 101.0, T(130) 584); 4) log in EXPERIMENTS.
Done when: §5 thresholds pass or each miss is listed with a cause; report in EXPERIMENTS.
Do NOT: change `kittens-auto.js` or the real path; use the sim as judge (gate stays real); chase the 1-2% simdiff gap unless §5 needs it.
Ask me before: starting this phase.

## After that
- Simulator Phase 4 (speed, optional, `docs/SIMULATOR_PLAN.md` §4), one session; then BACKLOG 2 (opening book), planner design first.
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
- 2026-12-11: Sim Phase 2 done (dev, 251874e): `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400 100-103 vs 101, T(130) ~y590 vs 584; simdiff N=100 1-2% off wood/minerals/catpower accepted. Use `--sim-shim --jump 300` for screening.
- **main = 0.10.6** (gate PASS 2026-12-11): P4 `fullValue` built OFF, no gain (T(130) 587/589/587 vs 584). Simulator work is dev-only (harness, script unchanged).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` built OFF (T(130) +21/+24 y worse). Current defaults from y300: T(130) 584 avg, y400 101.0, idle% 14.4.
- 0.10.4: `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user 2026-12-11).
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
