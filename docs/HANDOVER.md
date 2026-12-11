# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 1 - from-scratch baseline of the current version (0.10.7) in the sim. Then items 2 (`leaderTrait`), 3 (tuner on T(130)+sim), 4-7 in order.
Read first: `docs/BACKLOG.md` (Priority list, items 1-7), `docs/TOOLS.md` (grep "long")
Do: 1. User starts the runner (`tools\runner\start_runner.bat`); run `ka.py long --sim --sim-shim --jump 300 --seeds 1 2 3 4 5 6 --segments 15 --ticks 200000` as a runner job. 2. Log the result in EXPERIMENTS; keep a y300 save of the current version.
Done when: from-zero mean T(130), deaths (=0) and kittens at y100/y200/y300 are in EXPERIMENTS and the y300 save is stored.
Do NOT: change defaults or start a long run without approval; use the sim as judge for close calls (<=20 y).
Ask me before: starting a long run, changing defaults.

## After that
- BACKLOG 2 `leaderTrait` -> 3 tuner on T(130)+sim -> 4 plateau diagnosis -> 5 chainPlanner retest -> 6 doc fixes -> 7 pre-reset checklist. Festivals much later.
- Simulator Phase 4 skipped (user 2026-12-11); sim stays as is (Phases 0-3).
- Parked, revisit only with a new idea: P5 jobs, opening book (flags off), culture storage (off), goldValue (off).

## Now
- 2026-12-11: strategic review before first reset: 0.10.7 safe, not optimal; T(130)=584 starts from an old y300 save (from-zero est. 620-680). BACKLOG 1-7 set; festivals parked (user). Docs-only, main still 0.10.7.
- 2026-12-11: BACKLOG 0/1/3 closed as tried, no gain (all flags OFF, defaults unchanged); gold + flag matrix no gain (goldValue sim 620 vs 588). Docs-only change since main 0.10.7.
- 2026-12-11: Sim ranking test done, accepted as PASS by user (4/5 winners incl. censored bundle; planJobs pair 41 y off). Sim = screening; close calls (<=20 y) go to real runner. Hook `.claude/hooks/block_runner.py` blocks run.sh/wait.sh in main chat (only `quick` may run them).
- 2026-12-11: Sim Phase 3 simcheck PASS (dev, 244720a): `ka.py simcheck` + `long --sim`; y300 sim vs real p5off kittens within 2%, k130 588 vs 584, 0 deaths, 76 s. Ranking test still open.
- 2026-12-11: Sim Phase 2 done (dev, 251874e): `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400 100-103 vs 101, T(130) ~y590 vs 584; simdiff N=100 1-2% off wood/minerals/catpower accepted. Use `--sim-shim --jump 300` for screening.
- **main = 0.10.7** (gate PASS 2026-12-11): `goldValue` OFF (0.10.7), P4 `fullValue` OFF (0.10.6, T(130) 587/589/587 vs 584). Simulator work is dev-only (harness, script unchanged).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` built OFF (T(130) +21/+24 y worse). Current defaults from y300: T(130) 584 avg, y400 101.0, idle% 14.4.
- 0.10.4: `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user 2026-12-11).
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing).
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
