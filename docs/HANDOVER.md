# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P7b2 (BACKLOG 1): find why the Node core trails the real game and fix it.
Route: sonnet+quick (planner only if the first pass finds no cause)
Read first: `tools/core/corerun.js`; grep `tools/harness/kg.py` for `def |cycle|__kgSnapshot|SIM_RUN_JS`; EXPERIMENTS entry "native-sim P7b" (bottom).
Do: 1) compare how kg.py and corerun.js drive a game (cycle cadence, settings, DOM-only actions such as observing astronomical events: unverified guess). 2) via quick + runner: `python tools/harness/ka.py run --ticks 400000 --seed 1` and the same with `--core` (several seeds; shorter ticks to find where techs diverge; spent science via `kgAuto.state.spent`). 3) fix in `tools/core/`, re-run `python tools/harness/ka.py long --core --seeds 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 --segments 8 --tag _l6core2` (~40 min).
Done when: core T(130) mean within +-15 y of real 608.7 (12 seeds), 0 deaths, numbers in EXPERIMENTS.
Do NOT: change `kittens-auto.js` behaviour; rerun the real side unless the harness changes it; drop the old jump sim.
Ask me before: any release to main (PR #19 dev -> main stays open), installing Rust.

## After that
- If P7b2 passes: wake switch P8 -> P7c -> P7d (user 2026-12-22); before P7c re-check the core with wake on. P7c real runs are long: ask first (reuse `_l6real` as side A, stop games at 130, large-effect pairs).
- Progress bar stuck for `--core` jobs (no `KA_PART` reporting). 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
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
