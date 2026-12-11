# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 — Fast simulator (planning only; user decision 2026-12-11).
Why: real game in Chromium runs ~4.9k ticks/s with script (6.1k without): the game logic is the cost, so a Node port gains only ~1.5-2x. A rules model that jumps between events (production ~linear between script decisions) could be 50-500x.
Route: `planner` (Opus) ONLY — produce a plan, no code this task.
Read first: `docs/BACKLOG.md` item 0; `tools/harness/kg.py` header; `docs/TOOLS.md`.
Do (planner): list ALL game rules the model must cover, whole game (not only early; user 2026-12-11), triaged by impact on T(130) and which `game.*` API calls `kittens-auto.js` needs; choose event-jump design; define validation: replay existing real runs (fixtures/bench outputs) in the model, compare kittens/year, techs, buildings; set "too far off" thresholds.
Done when: written plan in `docs/` (full rule inventory, design, build order, validation per game phase, effort) for the user to approve.
Do NOT: replace the real game as judge: gate and final benches stay on the real game. Model = screening only.
Ask me before: starting to build it.

## After that
- Then BACKLOG 2 (opening book), planner design first.
- BACKLOG 1 (P5 jobs) parked: needs a new idea. Then night tuner (3), culture storage (4), gold (5).

## Now
- 2026-12-11 (docs only): fast simulator chosen as next step (BACKLOG 0; Chromium ~4.9k ticks/s, game logic is the cost). Code unchanged, main = 0.10.6.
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
