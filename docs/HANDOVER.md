# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: perf plan Step 1a (BACKLOG 0b): faster core in the harness (`fastcore.js`) only; 1b (dedupe `refresh` in the script) goes in a separate commit after 1a passes.
Route: sonnet+quick
Read first: `docs/plans/perf-throughput.md` step 1; `tools/harness/out/perf/proto/lib.js` (option `core`), `proto/cmp.py`; grep `tools/core/corerun.js` and `kittens-auto.js` for `refresh`.
Do: 1) create `tools/core/fastcore.js`, enabled by `--fast-core` in `corerun.js`. 2) only after 1a passes, in a SEPARATE commit: dedupe `refresh` in `kittens-auto.js`. 3) via the PC runner: `python tools/harness/perfsplit.py --seeds 1 2 3 --segments 8` with and without; compare with `proto/cmp.py`; L1-L5.
Done when: `cmp.py` flags only `timestamp`, `guid`, `lastBackup` and resource 18; L1-L5 PASS; games/h recorded in EXPERIMENTS.
Do NOT: change script decisions or defaults; run `gate --update`; merge PR #19.
Ask me before: long real runs; changing gate baselines.

## After that
- Perf plan, one chat each (user 2026-12-23): order revised 2026-12-23: 1a fastcore -> 1b dedupe `refresh` (separate commit) -> Step 4 (`--load` y200 save) -> Step 2 reduced (log/screen off, `planHousing` memo; SKIP `bldPrices`) -> re-profile. 2-Rhythm refactor rejected (plan, 'Não fazer').
- Year-0 starvation (BACKLOG 0): 6 deaths at interval 20, `gate.py` FAILs, so it must be fixed before any main merge.
- DATE-FIX (ignore the Dec 15-31 Eldermass bonus), then redo fixtures and `refs/` (their fingerprint and death counts are stale), then P7d (user 2026-12-22).
- Why fewer script runs reach 130 sooner in the core (BACKLOG 1d; real game showed no gain at interval 100).
- Core passed L6, so it can judge A/B changes: 50-seed flag test (1a); night tuner (1b). Check `storageBoosters` default. `storageMaxSec`/`storageOtherShare` real-game check waits for the end of the optimization round (1e). Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-23: planner review: 2-Rhythm refactor rejected for speed (ceiling ~1.3x; `--wake` moved T(130) 605.8 -> 583.5/569.5); perf order revised to 1a -> 1b -> 4 -> 2 reduced (skip 2c) (22f2cff, DECISIONS).
- 2026-12-23: seed racing `ka.py tune --core` done (8952ebc, e916ffd), approved. 109-122 games/h at 7 parallel; `storageMaxSec=20000` -42.1 y, `storageOtherShare=0.03` -34.2 y (core only, 36 seeds).
- 2026-12-23: throughput plan approved (08c0fed, 3499a89): t130 run = script 65%, core 31%; target 600+ equivalent games/h (`docs/plans/perf-throughput.md`). Step 3 built; 1, 2, 4 open.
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
