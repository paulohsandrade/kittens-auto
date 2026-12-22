# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P6, 2nd of 2 chats (BACKLOG 1): raise L5 from 98.70% to >=99.5% identical cycles, every miss traced.
Route: sonnet+quick (planner only if this fix chat fails)
Read first: `tools/core/l5.js`, `l5cap.js`, `l5rec.py`; report in `tools/harness/out/l5/report.txt`; `docs/plans/native-sim.md` (grep `L5`).
Do: 1) trace the 26 misses (all in segment y500; farmer/scholar jobs). 2) trace load differences `max:kittens` (1946 cycles), `rate:catnip` (767), `res:temporalFlux` (163). 3) fix in `tools/core/*`; rerun `ka.py coretest L5 --replay-only` (harness Python: `tools/runner/python.txt`); full 2000 re-record only through the PC runner.
Done when: L5 identical >=99.5% of 2000 cycles and 100% of misses traced to RNG (or the cause written down as a finding).
Do NOT: change `kittens-auto.js` behaviour; rewrite game code; go past 2 failed fix chats; lose speed (median 327k).
Ask me before: any release to main (PR #19 dev -> main stays open), installing Rust.

## After that
- Native sim (BACKLOG 1): P7 end-to-end, P8 wake switch + cached `getEffect`/prices. 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin: in `kittens-auto.js`, default OFF, on dev only.
- Phase 1 ML stopped (user 2026-12-17). Old jump sim stays until L6 passes.
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-22: native-sim P6 (1/2) done (e8152d5): L5 recorder + replayer, 1974/2000 identical (98.70%). Script untouched.
- 2026-12-22: native-sim P5b done (c72925f), L4 complete: actions test PASS 300/300, L3 13/13, L2 24/24 + 11/11, median ~327k ticks/s. Script untouched.
- 2026-12-22: native-sim P5a done (3fc6685): L4 calendar PASS 300/300, L3 13/13, L2 24/24 + 11/11, median ~301k ticks/s. Script untouched.
- 2026-12-22: native-sim P4 done (a32cf1c): L3 PASS 13/13, L2 PASS 24/24 + 11/11, median ~305k ticks/s. Script untouched.
- 2026-12-22: native-sim P3c-3 done, P3 complete (cb79eca + later commits): L2 PASS 24/24 + 11/11, median ~320k ticks/s, slowest ~261k. Speed goal met. Script untouched.
- 2026-12-22: native-sim P3b (c4e28e5) and P3c-1 (3206805) done.
- 2026-12-22: native-sim P3a done (49a5027): `ka.py coretest L2` reference + self-test PASS 24/24 (real game ~1300 ticks/s). 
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
