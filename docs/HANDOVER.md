# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 3c — `firstFactory` + `storageBoosters` reach Fascism (T(130) -21 y avg) but seed 2 loses 139 y (Concrete Huts late); also save concrete for Concrete Huts.
Route: sonnet+quick (main Sonnet writes code; `quick` Haiku runs runner jobs, greps logs, commits).
Read first: `docs/BACKLOG.md` (3b/3c); grep "3b" in `docs/EXPERIMENTS.md`; grep "Fascism" in `docs/GAME_FACTS.md`.
Do:
1. With `firstFactory` + `storageBoosters` on, keep concrete for Concrete Huts (after factory #1, or both together).
2. Bench from `y300`, 3 seeds, 9 segments (k130 in milestone log; extend to y950 if 130 not reached) vs `ffbase`/`ffsb` with `--desc`/`--base`; log to `docs/EXPERIMENTS.md`; `gate.py` via runner.
Done when: T(130) sooner than base on all 3 seeds, 0 deaths, `gate.py` passes.
Do NOT: build factories for crafting; enable flags by default; push `main` outside /finish.
Ask me before: enabling `firstFactory`/`storageBoosters` by default.

## After that
- P5: plan-driven jobs.
- P4: full value function.
- Opening book (item 7).

## Now
- **3c done (dev 937ca8b)**: `ffSaveHuts` flag (off). With `firstFactory`+`storageBoosters`: T(130) 584/607/622 (604) vs base 872/586/767 (742); s2 +21 y. User decides defaults.
- **3b done (dev, 0.10.3)**: `firstFactory` flag (off). Alone: no Fascism, T(130) +29 y. With `storageBoosters`: Fascism y543-570, T(130) 721 vs 742 avg, seed 2 +139 y.
- **main = 0.10.2** (gate PASS 2026-12-10): same play as 0.10.0. Off by default: `shipInvest`, `chainPlanner`, `storageBoosters` (P2b: culture route to Fascism ~10 y, but 2 runs missed: factory never built, y550 116.3/115.3 vs 119.0), `chainSplitDT` knob. `praise-while-blocked` on.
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
