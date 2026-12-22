# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P3 (BACKLOG 1): event-driven integrator on the real game core in Node (jump to next cap/zero/season/kitten/festival), no script.
Route: planner (opus) for the integrator design, then sonnet+quick (runner jobs via quick)
Read first: `docs/plans/native-sim.md` §2 (L2 row), §3 (P3 row + P2 note), §4; `tools/core/{loadgame,l1,l1_probe}.js`, `l1.py`; grep `cmd_coretest` in `tools/harness/ka.py`; grep `jump` in `tools/harness/sim/jump.js`.
Do: 1) design integrator (reuse what jump.js already solved). 2) `tools/core/integrate.js`. 3) L2 test (`l2.py`/`l2.js`, same 24 states, events off, live = one `game.tick()` per tick) as `ka.py coretest L2`. 4) measure ticks/s.
Done when: L2 passes (<=1e-6 after 1 day, <=0.1% after 1 year, every resource) and >=2M ticks/s without script.
Do NOT: edit `kittens-auto.js` during a runner job; change defaults; start P4 before L2 passes; forget to clear `BuildingMeta._metaCache` after `load()` on a used game.
Ask me before: any release to main, installing Rust.

## After that
- Native sim (BACKLOG 1): P4 village (L3), P5 calendar/actions (L4), P6 real script (L5). Wake switch (P8) and cached `getEffect`/prices are part of the speed target (P0: script is the wall). 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked until the Run 1 script is verified.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin: in `kittens-auto.js`, default OFF, on dev only.
- Phase 1 ML stopped (user 2026-12-17). Old jump sim stays until L6 passes.
- Parked, revisit only with a new idea: P5 jobs, opening book (flags off), culture storage (off), goldValue (off).

## Now
(older entries: `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-22: native-sim P2 done (7b726e7): `ka.py coretest L1` PASS 116883/116883 over 24 states. Node runs the real game core (no hand ports; `facade.js` unused). On dev, main = 0.10.10.
- 2026-12-22: native-sim P1 done (73dd3df): `ka.py coregen` + `tools/core/*` + facade skeleton; L0 PASS 5649/5649 vs live game (excluded from meta.json: calculateEffects `effects`, job `modifiers`, UI/i18n/NaN fields -> L1 must check them). Main = 0.10.10.
- 2026-12-22: native-sim P0 done. Real game core + unchanged script run in plain Node (`tools/harness/p0node.js SAVE --cycles N`). Script cycle 1.1-2.5 ms (Chromium 1.07-2.04, Node 1.74-2.54 untuned); verdict conditional GO (EXPERIMENTS). Owner answered all 5 plan questions yes (DECISIONS). Main = 0.10.10, script unchanged.
- 2026-12-17: native simulator planned (`docs/plans/native-sim.md`): Node engine + real script, Rust/WASM stage after P7; user approved all-core runs and wake switch. Plateau diagnosis since done (75d4276). Docs only; main = 0.10.10.
- 2026-12-17: ML Phase 0 closed. Real-runner T(130) (y300:1, seeds 1-3, 0 deaths): 0.10.9 585.3, 0.10.10 570.7 (-14.6 y), night-2 weights 571.3 (not applied). `ka.py --set pw.x` fixed (dev, uncommitted code = harness only). Main = 0.10.10.
- 2026-12-15: **0.10.10** (dev -> main via /finish PR): default `pw` = CMA-ES night 1 (88 gens, 3182 games): unseen T(130) 646.8 -> -32.8 y (+-10.7), 0 deaths, still rising. Gate PASS 32.5 / 62.5 (baselines.json updated by hand). Real-runner T(130) not yet checked.
- 2026-12-14: **main = 0.10.9** (gate PASS 33.25 / 62.0, 0 deaths). ML Phase 0 built: 33 `pw` weights (all 0 = old behaviour) + CMA-ES `tune --t130`; smoke only (+28.5 y on 2 unseen seeds, not conclusive). Night run NOT started (user starts it with `night_t130.bat`).
- 2026-12-14: ML pivot planned (`docs/plans/ml-pivot.md`), nothing implemented. Docs-only; main is 0.10.8 with leaderTrait wise.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
