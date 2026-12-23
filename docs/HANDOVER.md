# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: Part A of the `chooseTarget` plan (same decisions, faster), starting with A1 then A3. Target ~650-800 equivalent games/h (Part A + B3, user 2026-12-23).
Route: main Sonnet implements; `quick` runs the runner jobs and commits.
Read first: `docs/plans/choosetarget-review.md`; grep `delta`, `chainDelta`, `snap`, `milestoneCandidate`, `expand`, `plan` in `kittens-auto.js`.
Do: A1, then A3, then A2, then A4, one commit each. Check each: `perfsplit.py --seeds 1..11 --segments 8 --par 11 --fast-core` before/after, `cmp.py`, `ka.py coretest L5 --fast-core` (2000/2000), `gate.py` (no new failure; it already fails on the year-0 deaths). Revert at once if a save differs. Keep rule (user): A1, A3, A4 need >= 1% gain with no regression, identical saves and L5 PASS; only A2 needs >= 3%.
Done when: A1-A4 are each kept or reverted, with numbers, and a new profile exists.
After: B1 (year-0 deaths) at once; then the real-game check of `storageMaxSec=20000` (B4) once B1 gets 0 deaths and `gate.py` passes.
Do NOT: mix behaviour changes into Part A; run `gate --update`; merge PR #19.
Ask me before: long real runs other than the approved B4 check; changing gate baselines.

## After that
- Perf plan: Step 4 DROPPED, 2a DISCARDED (0%), 2b kept (2026-12-23). ~157 games/h at 11 workers, ~550/h equivalent with seed racing. 2-Rhythm refactor stays rejected (plan, 'Não fazer').
- Year-0 starvation (BACKLOG 0, plan step B1): 6 deaths at interval 20, `gate.py` FAILs; comes right after Part A, before any main merge.
- DATE-FIX (ignore the Dec 15-31 Eldermass bonus), then redo fixtures and `refs/` (their fingerprint and death counts are stale), then P7d (user 2026-12-22).
- Why fewer script runs reach 130 sooner in the core (BACKLOG 1d; real game showed no gain at interval 100).
- Core passed L6, so it can judge A/B changes: 50-seed flag test (1a); night tuner (1b). Check `storageBoosters` default. `storageMaxSec`/`storageOtherShare` real-game check waits for the end of the optimization round (1e). Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-23: perf 2b kept (147 -> 157 games/h, 11 workers; L5 2000/2000, saves identical); `tune --core` now `--fast-core`; step 4 dropped; 2a discarded. Pushed on dev (PR #19 open, not merged); `gate.py` not run, nothing released.
- 2026-12-23: perf 1a + 1b done: saves identical, L1-L5 PASS, 78 -> 93 games/h (3 workers). `--core` default now 11 workers (DECISIONS). `gate.py` not run (nothing released).
- 2026-12-23: planner review: 2-Rhythm refactor rejected for speed (ceiling ~1.3x; `--wake` moved T(130) 605.8 -> 583.5/569.5); perf order revised to 1a -> 1b -> 4 -> 2 reduced (skip 2c) (22f2cff, DECISIONS).
- 2026-12-23: seed racing `ka.py tune --core` done (8952ebc, e916ffd), approved. 109-122 games/h at 7 parallel; `storageMaxSec=20000` -42.1 y, `storageOtherShare=0.03` -34.2 y (core only, 36 seeds).
- 2026-12-23: native-sim P7c PASS (91d5c02): `ka.py coretest L6` 5/5, core/real effect ratios 0.75-1.17. `storageBoosters=false` looks 32-38 y faster (~2 se), unconfirmed.
- 2026-12-23: native-sim P8 FAIL: `--wake N` (dca123c, off by default) is 2-3x faster, but core T(130) moves 605.8 -> 583.5 (N=100) / 569.5 (N=300), 24/24 seeds. Switch stays off. Off is identical to before.
- 2026-12-23: death counter fixed (f62a1fb). Fresh games lose 6 kittens in year 0 (core and real); gate FAIL (24 deaths). Nothing released; main = 0.10.10.
- 2026-12-23: core runs to 130 kittens: 53 games/h at interval 20, 119 at 100, 143 at 150 (more deaths). Real game, 6 seeds, interval 100: no T(130) gain.
- 2026-12-22: native-sim P7b2 PASS: core T(130) 605.8 vs real 608.7. `long --stop130 --reuse`; saved games in `tools/harness/refs/`.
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
