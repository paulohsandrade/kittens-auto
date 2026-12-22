# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P7b (BACKLOG 1): T(130) on the Node core vs the real runner.
Route: sonnet+quick
Read first: `tools/core/corerun.js`; grep `ka.py` for `def cmd_long|def sim_args|'--sim-shim'`; grep `docs/BACKLOG.md` for `P7b`.
Do: 1) add `--core` to the `long` parser and to the kg args in `cmd_long`. 2) via quick + PC runner (long jobs: raise the runner timeout): real `ka.py long --seeds 1 2 3 4 5 6 --tag _l6real`; core the same with `--core`, seeds 1-24, `--tag _l6core`. 3) log both in EXPERIMENTS.
Done when: core T(130) mean within +-15 y of real, 0 deaths, numbers in EXPERIMENTS (add real seeds 7-12 before calling a borderline fail).
Do NOT: change `kittens-auto.js` behaviour; drop the old jump sim before P7c passes; optimise core speed (P7d/P8).
Ask me before: any release to main (PR #19 dev -> main stays open), installing Rust.

## After that
- Native sim (BACKLOG 1): P7c (L6 A/B ranking, overnight real runs: ask first), P7d (`tune --core`, process pool, sparser script cycles), then P8. 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin default OFF, dev only.
- Phase 1 ML stopped (user 2026-12-17).
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `CHANGELOG.md`, `docs/archive/HANDOVER-2026-12.md`)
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
