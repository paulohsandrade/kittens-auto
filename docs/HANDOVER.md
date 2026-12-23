# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: perf plan Step 3 — seed racing in `ka.py tune --core` (27 variants x 4 seeds -> best 9 x 12 -> best 3 x 36).
Route: sonnet+quick
Read first: `docs/plans/perf-throughput.md` step 3; `docs/BACKLOG.md` item 0b; grep `tools/harness/tune.py` and `ka.py` for `t130`, `--core`, `seeds`.
Do: 1) add `tune --t130 --core` with a process pool (6-8 workers max) and the 3 racing stages; any death disqualifies; use `--cycle-every 100`. 2) repeat an already known search via the PC runner, one heavy job at a time.
Done when: the known winner reaches the final; games/h recorded in EXPERIMENTS.
Do NOT: change script defaults or decisions; run `gate --update`; merge PR #19.
Ask me before: long real runs; changing gate baselines.

## After that
- Perf plan, one chat each (user 2026-12-23): Step 1 (`fastcore.js` + `refresh` dedupe) -> Step 2 (log/screen off in harness, `planHousing`, `bldPrices`; one item per commit) -> Step 4 (`--load` y200 save).
- Year-0 starvation (BACKLOG 0): 6 deaths at interval 20, `gate.py` FAILs, so it must be fixed before any main merge.
- DATE-FIX (ignore the Dec 15-31 Eldermass bonus), then redo fixtures and `refs/` (their fingerprint and death counts are stale), then P7d (user 2026-12-22).
- Why fewer script runs reach 130 sooner in the core (BACKLOG 1d; real game showed no gain at interval 100).
- Core passed L6, so it can judge A/B changes: 50-seed flag test (1a); night tuner (1b). Check `storageBoosters` default. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-23: throughput plan approved (08c0fed, 3499a89): t130 run = script 65%, core 31%; target 600+ equivalent games/h (`docs/plans/perf-throughput.md`). No step built yet.
- 2026-12-23: native-sim P7c PASS (91d5c02): `ka.py coretest L6` 5/5, core/real effect ratios 0.75-1.17. `storageBoosters=false` looks 32-38 y faster (~2 se), unconfirmed.
- 2026-12-23: native-sim P8 FAIL: `--wake N` (dca123c, off by default) is 2-3x faster, but core T(130) moves 605.8 -> 583.5 (N=100) / 569.5 (N=300), 24/24 seeds. Switch stays off. Off is identical to before.
- 2026-12-23: death counter fixed (f62a1fb). Fresh games lose 6 kittens in year 0 (core and real); gate FAIL (24 deaths). Nothing released; main = 0.10.10.
- 2026-12-23: core runs to 130 kittens: 53 games/h at interval 20, 119 at 100, 143 at 150 (more deaths). Real game, 6 seeds, interval 100: no T(130) gain.
- 2026-12-22: native-sim P7b2 PASS: core T(130) 605.8 vs real 608.7. `long --stop130 --reuse`; saved games in `tools/harness/refs/`.
- 2026-12-22: native-sim P0-P7a done; `ka.py bench/run --core` equals the real game.
- 2026-12-17: Real-runner T(130) (y300:1, seeds 1-3): 0.10.9 585.3, 0.10.10 570.7. Main = 0.10.10.
- Setup: `python tools/harness/ka.py status`; simulations via the PC runner (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Dec 15-31 the game gives +10 happiness (Eldermass): measurements in that window do not compare with other dates, gate included.
- `long --reuse` refuses saved games if `kittens-auto.js`, `kg.py` or `fresh.js` changed (a VERSION bump counts).
- The script keeps memory outside `state` (food/housing/chain-store caches, `__kgaMoved` on kittens); snapshot/restore tools must include it (`l5cap.js` `packMem`).
- The PC runner accepts only `python tools/harness/*.py` (a node test needs a `ka.py coretest` layer).
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- None.

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
