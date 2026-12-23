# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: native-sim P7c (BACKLOG P7c): check that the core ranks 5 A/B pairs like the real game, with the wake switch OFF.
Route: sonnet+quick
Read first: `docs/BACKLOG.md` line with "P7c"; `docs/plans/native-sim.md` line 49 and section 6; `tools/harness/ka.py` (grep `cmd_long`, `load_ref`, `coretest`); grep `docs/EXPERIMENTS.md` for A/B results with a clear real effect.
Do: 1) pick 5 A/B pairs with a clear real effect (flags/settings only, so the saved side A stays valid). 2) build `ka.py coretest L6`. 3) run side B with `long --stop130` (core and real), side A via `--reuse tools/harness/refs/l6real.txt` / `l6core.txt`, no `--wake`. 4) report ranking and effect sizes.
Done when: ranking 5/5, effect sizes 0.7-1.4x, report in EXPERIMENTS.
Do NOT: use `--wake`; edit `kittens-auto.js`, `kg.py` or `fresh.js` (saved games would be refused); start DATE-FIX.
Ask me before: starting the real overnight runs, any release to main (PR #19 dev -> main stays open), installing Rust.
Deadline: the real runs must finish by Dec 31 (Eldermass window).

## After that
- P7c -> DATE-FIX (BACKLOG) -> P7d (user 2026-12-22).
- Fix the blind death counter (BACKLOG 1c) before any release to main. Then: why fewer script runs reach 130 sooner (1d).
- 50-seed flag test (1a) after P7; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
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
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
