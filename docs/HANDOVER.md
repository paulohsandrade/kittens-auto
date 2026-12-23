# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P7c (BACKLOG 1): 5 A/B pairs, real vs core, via a new `ka.py coretest L6`. Real runs must finish by Dec 31.
Route: sonnet+quick
Read first: `tools/harness/ka.py` (`cmd_long`, `load_ref`, `cmd_coretest`, `parse_long`, `first_year`); `docs/plans/native-sim.md` line 36.
Do: 1) pick 5 setting changes (`--set`) with a clear effect on T(130) from EXPERIMENTS and show me the list and run time before any long real run. 2) side A = saved games, never rerun: `long --stop130 --reuse tools/harness/refs/l6real.txt --seeds 1 ... 12 --segments 8` (core: `--core`, `refs/l6core.txt`). Only side B and seeds not in the file are run. 3) side B = same with `--set k=v --tag _b<n>`, no `--reuse`.
Done when: ranking 5/5, effect sizes 0.7-1.4x of real, numbers in EXPERIMENTS.
Do NOT: change `kittens-auto.js` or `kg.py` (voids the saved games); run games to y800 (stop at 130); start DATE-FIX (after P8).
Ask me before: long real runs, any release to main (PR #19 dev -> main stays open), installing Rust.

## After that
- P8 wake switch -> DATE-FIX (BACKLOG) -> P7d (user 2026-12-22).
- 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-22: native-sim P7b2 PASS: core T(130) 605.8 vs real 608.7 (cause: Dec 15-31 elderBox, 5c4183d). `long --stop130 --reuse` added; saved games in `tools/harness/refs/`.
- 2026-12-22: native-sim P7b FAIL: T(130) real 608.7 (12 seeds) vs core 661.8 (24 seeds), 0 deaths. `ka.py long --core` added (bf166b9). Core 24 seeds x y800 takes ~39 min.
- 2026-12-22: native-sim P7a done (e9ab542): `ka.py bench/run --core` equals the real game at y50/y250, 0 deaths; core ~8000/3200 ticks/s per game vs real ~1900/1400. Script untouched.
- 2026-12-22: native-sim P0-P6 done (L5 2000/2000 at 8dc1e4f).
- 2026-12-17: ML Phase 0 closed. Real-runner T(130) (y300:1, seeds 1-3, 0 deaths): 0.10.9 585.3, 0.10.10 570.7. Main = 0.10.10.
- Setup: `python tools/harness/ka.py status`; simulations via the PC runner (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- The script keeps memory outside `state` (food/housing/chain-store caches, `__kgaMoved` on kittens); snapshot/restore tools must include it (`l5cap.js` `packMem`).
- The PC runner accepts only `python tools/harness/*.py` (a node test needs a `ka.py coretest` layer).
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
