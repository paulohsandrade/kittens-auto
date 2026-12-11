# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1 — Opening book (early speed): more kittens at y50 (33 now) with structural changes, not settings.
Route: planner (opus) designs first (user approves), then sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; grep `y50|fresh|opening` in `docs/EXPERIMENTS.md`; `docs/GAME_FACTS.md` (grep Construction/lumber).
Do: 1. planner proposes 2-3 structural changes (earlier Construction/lumber mills, wood upgrades sooner) + how to test. 2. Screen with `--sim --sim-shim --jump 300` ONLY from y0 if sim covers early game (check first; else real runner). 3. Final judge on the real runner / gate `fresh`.
Done when: plan approved by user; then years to 50 kittens down, T(130) not worse, 0 deaths.
Do NOT: use the sim as judge; run runner jobs in main chat (hook blocks it: use `quick`); edit `loader.user.js`.
Ask me before: building anything (approve the plan first).

## After that
- Simulator Phase 4 (speed, optional, `docs/SIMULATOR_PLAN.md` §4).
- BACKLOG 0 (P5 jobs) parked: needs a new idea. Then night tuner (2), culture storage (3), gold (4).

## Now
- 2026-12-11: Sim ranking test done, accepted as PASS by user (4/5 winners incl. censored bundle; planJobs pair 41 y off). Sim = screening; close calls (<=20 y) go to real runner. Hook `.claude/hooks/block_runner.py` blocks run.sh/wait.sh in main chat (only `quick` may run them).
- 2026-12-11: Sim Phase 3 simcheck PASS (dev, 244720a): `ka.py simcheck` + `long --sim`; y300 sim vs real p5off kittens within 2%, k130 588 vs 584, 0 deaths, 76 s. Ranking test still open.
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
