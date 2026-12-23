# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: DATE-FIX (BACKLOG "DATE-FIX"): make harness and core ignore the Dec 15-31 Eldermass bonus (fixed date outside the window).
Route: sonnet+quick
Read first: `docs/BACKLOG.md` line with "DATE-FIX" and item 1c; grep `tools/harness/kg.py`, `tools/core/corerun.js`, `fresh.js` for `Date`/`elder`; grep `docs/EXPERIMENTS.md` for "elderBox".
Do: 1) find where the game reads the date. 2) pin it in both real runner and core. 3) show core = real again (short core + real run). 4) redo fixtures, gate baselines (by hand) and the `refs/` games via the PC runner.
Done when: same results inside and outside the window (date faked), core L6 side A matches real within noise, `gate.py` PASS, saved refs re-stamped.
Do NOT: edit `kittens-auto.js`; run `gate --update`; merge PR #19.
Ask me before: starting long real runs; fixing the death counter (1c) in the same pass (recommended: both change `kg.py` and force the same redo of saved games).

## After that
- DATE-FIX -> P7d (user 2026-12-22).
- Fix the blind death counter (BACKLOG 1c) before any release to main. Then: why fewer script runs reach 130 sooner (1d).
- Core passed L6, so it can judge A/B changes: 50-seed flag test (1a); night tuner (1b). Check `storageBoosters` default. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-23: native-sim P7c PASS (91d5c02): `ka.py coretest L6` 5/5, core/real effect ratios 0.75-1.17. `storageBoosters=false` looks 32-38 y faster (~2 se), unconfirmed.
- 2026-12-23: native-sim P8 FAIL: `--wake N` (dca123c, off by default) is 2-3x faster, but core T(130) moves 605.8 -> 583.5 (N=100) / 569.5 (N=300), 24/24 seeds. Switch stays off. Off is identical to before.
- 2026-12-23: death counter blind: harness reads `totalKittensDied` (does not exist), so "0 deaths" is unverified; ~6 kittens starve in year 0.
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
- Fix the death counter (1c) together with DATE-FIX? (recommended)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
