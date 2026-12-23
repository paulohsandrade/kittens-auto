# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 0 (plan step B1): find and fix the year-0 starvation (6 deaths per fresh game at interval 20); it blocks any release and the real-game check of `storageMaxSec=20000`.
Route: sonnet+quick (`planner` only if the cause stays unknown).
Read first: `docs/plans/choosetarget-review.md` (B1); grep `fcSafe`, `bootstrap` in `kittens-auto.js` (~l.2100-2135).
Do: 1) trace one seed to the first death (unconfirmed suspicion: at bootstrap `chooseTarget` skips the food checks and buys huts without `fcSafe`); 2) fix; 3) 0 deaths at intervals 20, 100 and 150; 4) `python tools/harness/ka.py gate` on the PC runner.
Done when: 0 deaths at all three intervals and gate PASS.
Do NOT: run `gate --update`; merge PR #19 while the gate fails.
Ask me before: long real runs other than the approved `storageMaxSec=20000` check; changing gate baselines.

## After that
- BACKLOG 0b: real-game check of `storageMaxSec=20000` (B4), once gate passes; then DATE-FIX (ignore the Dec 15-31 Eldermass bonus), redo fixtures and `refs/`, then P7d (user 2026-12-22).
- Then plan steps B2-B7 (flags off; B3 is what can still reach ~650-800 equivalent games/h); why fewer script runs reach 130 sooner in the core (BACKLOG 1d; no gain in the real game).
- Core passed L6, so it can judge A/B changes: 50-seed flag test (1a); night tuner (1b). Check `storageBoosters` default. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-23: Part A done: A1 (823bbb8) + A3 (1c4bf57) kept, A2 + A4 rejected; 152 -> 159 games/h (~556 equivalent); saves identical, L5 2000/2000; gate FAILs only on the 24 deaths. Pushed on dev (PR #19 open, not merged); nothing released, main = 0.10.10.
- 2026-12-23: `chooseTarget` reviewed by planner and approved; no code changed. PR #19 (dev -> main) stays open: gate FAILs.
- 2026-12-23: perf 2b kept (147 -> 157 games/h, 11 workers; L5 2000/2000, saves identical); `tune --core` now `--fast-core`; step 4 dropped; 2a discarded. Pushed on dev (PR #19 open, not merged); `gate.py` not run, nothing released.
- 2026-12-23: perf 1a + 1b done: saves identical, L1-L5 PASS, 78 -> 93 games/h (3 workers). `--core` default now 11 workers (DECISIONS). `gate.py` not run (nothing released).
- 2026-12-23: seed racing `ka.py tune --core` done (8952ebc, e916ffd), approved. 109-122 games/h at 7 parallel; `storageMaxSec=20000` -42.1 y, `storageOtherShare=0.03` -34.2 y (core only, 36 seeds).
- 2026-12-23: native-sim P7c PASS (91d5c02): `ka.py coretest L6` 5/5, core/real effect ratios 0.75-1.17. `storageBoosters=false` looks 32-38 y faster (~2 se), unconfirmed.
- 2026-12-23: death counter fixed (f62a1fb). Fresh games lose 6 kittens in year 0 (core and real); gate FAIL (24 deaths). Nothing released; main = 0.10.10.
- 2026-12-23: core runs to 130 kittens: 53 games/h at interval 20, 119 at 100, 143 at 150 (more deaths). Real game, 6 seeds, interval 100: no T(130) gain.
- Setup: `python tools/harness/ka.py status`; simulations via the PC runner (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Dec 15-31 the game gives +10 happiness (Eldermass): measurements in that window do not compare with other dates, gate included.
- `long --reuse` refuses saved games if `kittens-auto.js`, `kg.py` or `fresh.js` changed (a VERSION bump counts).
- The script keeps memory outside `state` (food/housing/chain-store caches, `__kgaMoved` on kittens); snapshot/restore tools must include it (`l5cap.js` `packMem`).
- The PC runner accepts only `python tools/harness/*.py` (a node test needs a `ka.py coretest` layer).
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- Games/h timing varies ~3% between runs of the same code: smaller gains are inside the noise. Runner jobs go through the `quick` subagent (hook).
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- None.

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
