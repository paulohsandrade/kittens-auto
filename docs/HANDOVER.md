# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P8 wake switch (BACKLOG 1): sim-only option, off by default, so the script runs only when something it watches changes.
Route: planner for the design (via quick for file/line paths), then sonnet+quick
Read first: `docs/plans/native-sim.md` lines 45-90; `tools/core/corerun.js`; grep `kittens-auto.js` for the cycle entry point.
Do: 1) design the switch. 2) implement. 3) measure speed (switch off/on) and compare results with `ka.py long --core --stop130` (switch on vs `tools/harness/refs/l6core.txt`). 4) prove switch off is identical to today (same seeds, same report lines); only then update `fp=` in `refs/l6core.txt` and `l6real.txt`, or `--reuse` rejects the saved games.
Done when: speed table in EXPERIMENTS; switch off identical; switch on keeps core T(130) within +-15 y, 0 deaths.
Do NOT: change behaviour with the switch off; change `kg.py`; start DATE-FIX.
Ask me before: long real runs, any release to main (PR #19 dev -> main stays open), installing Rust.
Deadline: P7c comes right after and must run by Dec 31.

## After that
- P7c right after P8 (real runs by Dec 31) -> DATE-FIX (BACKLOG) -> P7d (user 2026-12-22).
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
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
