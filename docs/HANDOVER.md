# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-11

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 5 — P5 plan-driven jobs (fixed jobs make T(130) ~6x worse than free jobs, so job choice matters).
Route: planner (Opus) first to design the approach, then sonnet+quick.
Read first: `docs/BACKLOG.md` item 5; grep "P5\|jobs" in `docs/EXPERIMENTS.md`.
Do:
1. `planner` designs P5 (which jobs, when; avoid cap/limit stalls).
2. Build it behind a flag (off); bench `long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000` vs job `ffhuts` (`--desc`/`--base ffhuts`); log to `docs/EXPERIMENTS.md`; `gate.py` via runner.
Done when: fewer cap/limit stalls, T(130) not worse than 0.10.3+3c defaults (604 avg from y300), 0 deaths, `gate.py` passes.
Do NOT: push `main` outside /finish.
Ask me before: changing defaults.

## After that
- P4: full value function.
- Opening book (item 7).

## Now
- **main = 0.10.4** (gate PASS 2026-12-11). **3c done**: `ffSaveHuts`; user turned `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (2026-12-11). With `firstFactory`+`storageBoosters`: T(130) 584/607/622 (604) vs base 872/586/767 (742); s2 +21 y.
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
