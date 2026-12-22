# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-22

## Next step (read ONLY this section when /next runs)
Goal: native-sim P7 (BACKLOG 1): run the real script end-to-end on the Node core and pass L6 against the real runner. Big: split before coding.
Route: planner (opus) for the split/design, then sonnet+quick
Read first: `docs/plans/native-sim.md` (grep `L6|P7|§4`), `tools/core/l5.js`, `l5cap.js`, `integrate.js`, `tools/harness/p0node.js`; grep `ka.py` for `bench|long|tune`.
Do: 1) split P7 into sub-items in BACKLOG with their own "done when". 2) do only the first. 3) run heavy tests only via the PC runner (`bash tools/runner/run.sh NAME "python tools/harness/ka.py ..."`).
Done when: the first sub-item passes its check (whole P7: L6 passes, limits in the plan's L6 row, report vs real runner).
Do NOT: change `kittens-auto.js` behaviour; drop the old jump sim before L6 passes; forget the script's memory outside `state` (see Gotchas).
Ask me before: any release to main (PR #19 dev -> main stays open), installing Rust.

## After that
- Native sim (BACKLOG 1), after P7: P8 wake switch + cached `getEffect`/prices. 50-seed flag test (1a) after P7/P8; night tuner (1b) waits for L6. Live run (BACKLOG 3) parked.
- Manual tuning stopped (user 2026-12-22). Flags msTier1/msSlackYears/shipBatchMin: in `kittens-auto.js`, default OFF, on dev only.
- Phase 1 ML stopped (user 2026-12-17). Old jump sim stays until L6 passes.
- Parked, revisit only with a new idea: P5 jobs, opening book, culture storage, goldValue (all off).

## Now
(older entries: `docs/archive/HANDOVER-2026-12.md`)
- 2026-12-22: native-sim P6 done (8dc1e4f): L5 2000/2000. Speed not re-measured (core unchanged). Left over: small load differences (rate:*, temporalFlux), no effect on actions.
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
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- The script keeps memory outside `state` (food/housing/chain-store caches, `__kgaMoved` on kittens); snapshot/restore tools must include it (`l5cap.js` `packMem`).
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
