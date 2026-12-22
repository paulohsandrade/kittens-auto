# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P2 (`docs/plans/native-sim.md` §3): prices, effects, caps, perTick, converters in the Node core. Done when L1 passes (rel. error <=1e-9, 24 states x every building/upgrade/tech). P1 is done (commit 73dd3df: `ka.py coregen`, `tools/core/{dump,coregen,loadgame,facade}.js`, L0 PASS 5649/5649).
**L1 verification note (user 2026-12-22):** L1 must explicitly verify every field excluded from `meta.json` in P1: `effects`/`effectsCalculated` on every building/upgrade/tech with `calculateEffects()` (e.g. Library `scienceMax`, incl. stage effects), and all `jobs[].modifiers`, across all 24 states against the live game. Also excluded in `dump.js` SKIP: `togglable`, `shortTitle`, `terraformingMaxKittensRatio` (NaN/runtime) — check these too.
Route: sonnet+quick (runner jobs via quick)
Read first: plan §1-2 (L1 row); `tools/core/dump.js` (what is excluded and why); `tools/core/facade.js`.
Do NOT: edit `kittens-auto.js` during a runner job; change defaults without user approval; start P3 before L1 passes.
Context: manual tuning stopped (user 2026-12-22). t130z result in EXPERIMENTS; flags msTier1/msSlackYears/shipBatchMin are in `kittens-auto.js` default OFF, committed on dev (994037d); their 50-seed test is BACKLOG 2a. BACKLOG 1 (plateau diagnosis) is done (commit 75d4276).
Ask me before: any release to main, installing Rust.

## After that
- Native sim (BACKLOG 2): P2 next (L1 tests); after it P3 integrator. Make wake switch (P8) and cached `getEffect`/prices part of the target (P0: script is the wall). Night tuner (2b) waits for L6. Item 5 (live run) parked until Run 1 script is verified.
- Phase 1 ML stopped (user 2026-12-17). Revisit only with a structural idea from the diagnosis.
- Simulator Phase 4 skipped (user 2026-12-11); sim stays as is (Phases 0-3).
- Parked, revisit only with a new idea: P5 jobs, opening book (flags off), culture storage (off), goldValue (off).

## Now
(older entries: `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-22: native-sim P1 done (73dd3df): `ka.py coregen` + `tools/core/*` + facade skeleton; L0 PASS 5649/5649 vs live game (excluded from meta.json: calculateEffects `effects`, job `modifiers`, UI/i18n/NaN fields -> L1 must check them). Main = 0.10.10.
- 2026-12-22: native-sim P0 done. Real game core + unchanged script run in plain Node (`tools/harness/p0node.js SAVE --cycles N`). Script cycle 1.1-2.5 ms (Chromium 1.07-2.04, Node 1.74-2.54 untuned); verdict conditional GO (EXPERIMENTS). Owner answered all 5 plan questions yes (DECISIONS). Main = 0.10.10, script unchanged.
- 2026-12-17: native simulator planned (`docs/plans/native-sim.md`): Node engine + real script, Rust/WASM stage after P7; user approved all-core runs and wake switch. Plateau diagnosis (BACKLOG 1) is paused behind it. Docs only; main = 0.10.10.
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
