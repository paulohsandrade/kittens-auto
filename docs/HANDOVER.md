# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 2 — Opening book (early speed): y50 33 kittens; settings sweep exhausted, needs structural changes.
Route: planner (Opus) first to design, then sonnet+quick.
Read first: `docs/BACKLOG.md` item 2; grep "opening\|Opening" in `docs/EXPERIMENTS.md`.
Do:
1. `planner` designs structural opening changes (earlier Construction/lumber mills, wood upgrades sooner).
2. Build behind a flag (off); bench gate `fresh` + `long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000` vs base 584; log EXPERIMENTS; gate via runner.
Done when: T(130) better than 584 avg (y300 bench) or clearly faster early (y50/y100 kittens), 0 deaths, gate PASS.
Do NOT: push `main` outside /finish. Runner runs ONLY the main checkout — merge to dev first.
Ask me before: changing defaults.

## After that
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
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
