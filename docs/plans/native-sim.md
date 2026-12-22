# Plan: native fast simulator + decision search (planner 2026-12-17)

Owner decision 2026-12-17: leave the browser ("option B"), >=100x the current jump sim (~71k ticks/s), no loss of
gate quality. Second goal: use it to value every action by measurement and distil the result into `kittens-auto.js`.
Scope: fresh game y0-y600 (to 130 kittens), no prestige/reset, current game commit (pin its hash).

## 1. Route (recommended: standalone Node engine, real script unchanged)
| Route | Speed of game core | Script decisions | Verdict |
|---|---|---|---|
| A. C core (gcc) + script ported to C | best (~1x) | 3164 lines copied by hand: drift on every script change; JS<->C bridge needs a new dep (koffi/node-gyp) | rejected |
| B. C core + real script in QuickJS | best | real script, but QuickJS ~30x slower than V8: script becomes the wall | rejected |
| C. WASM core | ~1.5x of C | real script in Node | no clang/emscripten here (new dep), same bridge cost as A; no gain over D |
| **D. Node engine `tools/core/` (typed arrays, event-driven), real `kittens-auto.js` runs unchanged against a `game` facade** | ~1.5-3x of C | **identical code to production: zero decision drift** | **chosen** |
Why D: the game core will not be the bottleneck once it jumps between events (a y0-y600 run is ~2.4M ticks but only
~10-30k "events"); the script's own cost per cycle is. V8 runs the script at full speed; C would only help a part
that is already cheap. If Phase 0 proves the core IS the bottleneck, port only the integrator hot loop to C later.
How the game rules stay honest:
- **Data generated, never typed**: dump every building/tech/upgrade/craft/race/policy/job meta (prices, priceRatio,
  effects per stage, unlocks) from the real game via `kg.py --eval-file` -> `tools/core/meta.json` (`ka.py coregen`).
- **Logic hand-ported only where the game has code** (~300 custom `calculateEffects`/`action`/`upgrades` functions in
  buildings/workshop/science/religion; most are 1-3 lines). Each port is covered by the layer tests below.
- **Facade = a JS Proxy**: any `game.*` member the script touches that is not ported throws at once (no silent zeros).
- Core loads the real game save JSON and writes the same snapshot format, so both sides start from identical states.

## 2. Differential tests (prove parity layer by layer; `ka.py coretest LAYER`)
Reference = real game in Chromium, one `game.tick()` per tick (not the jump sim). States sampled from fixtures and
long-run saves (y0, y50, y100, y200, y300, y400, y500, y600; seeds 1-3).
| Layer | Test | Pass threshold |
|---|---|---|
| L0 data | meta.json vs live game objects | 100% identical |
| L1 prices/effects/caps | 24 states x every building/upgrade/tech: getPrices, every effect key, maxValue, perTick incl. converters | rel. error <=1e-9 |
| L2 production (no RNG) | 1 day / 1 season / 1 year, no script, events off | <=1e-6 after 1 day, <=0.1% after 1 year, every resource |
| L3 kittens/jobs | arrivals, skills/exp, happiness, leader, starvation/death | counts exact; exp/happiness <=1e-6 |
| L4 calendar/random | seasons, weather, festivals, astro, meteors, hunts, trades, craft ratios: 300 seeds x 1 year | exact dates; means within 2 SE and +-3% |
| L5 script decisions | record each real cycle (snapshot + actions); replay snapshot in core+script | identical actions in >=99.5% of 2000 cycles; 100% of misses traced to RNG |
| L6 end-to-end | 6 seeds fresh->T(130); gate scenarios | fresh y50 +-1.0 of 32.5, late +-1.0 of 62.5, 0 deaths; T(130) mean +-15 y; ranking test 5/5 A/B pairs; effect sizes 0.7-1.4x of real (old sim overstated ~2x) |
Rule: a layer must pass before the next one starts. Old jump sim stays until L6 passes.

## 3. Phases (one chat each; Sonnet; `quick` runs runner jobs)
| # | Work | Done when |
|---|---|---|
| P0 | Profile spike: time script cycle (own logic vs `game.*` calls) in Chromium; run script in Node vs a frozen dumped game | us/cycle of pure script known; go/no-go table in EXPERIMENTS |
| P1 | `coregen` dump + save loader + Proxy facade skeleton | L0 passes |
| P2 | Prices, effects, caps, perTick, converters (2 chats) | L1 passes |
| P3 | Event-driven integrator (jump to next cap/zero/season/kitten/festival/decision), no script | L2 passes; >=2M ticks/s no script |
| P4 | Village (jobs, skills, happiness, leader, starvation) | L3 passes |
| P5 | Calendar events + actions (craft, trade, hunt, praise, explore, observe); RNG by seed | L4 passes |
| P6 | Real script in Node through facade; decision recorder/replayer (2 chats) | L5 passes |
| P7 | End-to-end + `ka.py bench/long/tune --core`, process pool (N workers) | L6 passes; report vs real runner |
| P8 | Speed: sim-only "wake" switch (script runs only when something it watches changes) | measured speed table in EXPERIMENTS |
Total ~12-14 chats before first search result.

**P2 result (2026-12-22): L1 PASS without hand ports.** Node runs the real game core (`tools/core/loadgame.js`), so prices,
effects, caps, perTick and converters are the game's own code; this replaces §1 "logic hand-ported" and the Proxy facade
(`facade.js`, unused). `ka.py coretest L1`. P3 builds the event-driven integrator on top of the real core; port a function
only if profiling shows it is a wall (then L1 covers it). Trap: after `load()`/`resetState()` on a used game, clear every
`BuildingMeta._metaCache` or staged buildings show base price.

## 4. Speed, honestly (reference = 71k ticks/s; a y0-y600 run = 2.4M ticks, today ~34 s)
- P3 core alone: 50-300x (no script). P6 with script every 20 ticks: ~1-3x (script-bound, 120k cycles/run).
- P7 script once per event (like today's jump 300): ~5-15x per process. P8 wake switch: ~20-50x per process.
- Throughput: Node workers are ~50 MB vs Chromium ~400 MB: 8-10 parallel on the i5-10400F -> **100x+ runs per hour**.
- Will NOT reach 100x per single process: anything that runs the full JS script at the real 20-tick cadence, and
  search that evaluates every single click with full rollouts. Report both numbers (per process, per hour).

## 5. Decision workflow (after P7)
1. **Macro actions**: a decision = "next goal" (build/tech/upgrade/job mix/trade/festival); the script executes it.
2. **Measure, don't guess**: at each decision point fork the state (array copy, microseconds), try the top-k goals
   (k=5), each continued by the current script for M seeds (M=8) to T(130); keep the best only if it beats the
   script's own choice beyond the noise (95% CI). This is policy improvement: never worse than the script in expectation.
3. **Dataset**: ~50k labelled decisions/night (state features -> best goal, value gap).
4. **Distil**: fit the planner's priority weights / small decision table in `kittens-auto.js` to the labels; repeat
   2-4 with the new script (2-3 rounds). No neural net unless the table hits a ceiling (ask first: dependency).
5. **Verify**: each candidate -> core 50 seeds -> real runner 6 seeds T(130) -> `gate.py` PASS, 0 deaths -> release.
"100% precision" is not possible in a random game; the honest target is: every choice backed by measured rollouts
with a confidence interval, ties inside noise treated as equal.

## 6. Risks and kill rules
1. Pure script >300 us/cycle in Node and cannot drop (P0) -> per-process gain capped ~5x; continue only for throughput (ask owner).
2. A layer (L1-L5) still fails after 2 fix chats -> stop, keep the jump sim, write findings.
3. L6 ranking <5/5 or effect sizes outside 0.7-1.4x -> core is screening only (like today), not a judge.
4. Search gains that the real runner does not confirm (gain < half of core gain, twice) -> stop distilling, diagnose parity.
5. Game update changes rules -> rerun `coregen` + L0-L1 (pinned commit; minutes, not chats).
6. Effort overrun: >18 chats before P7 passes -> owner decides continue/stop.

## 7. Owner questions (answered)
All YES on 2026-12-22 (DECISIONS): Node engine, 100x = overnight throughput, wake switch off by default, 12-thread nights, ~12-14 chats + kill rules §6. Text: `docs/archive/native-sim-questions.md`.

## 8. Long-term: Rust / WASM stage (owner asked 2026-12-17; start only after P7 passes)
Why later: the live script must stay JS in Tampermonkey; a Rust copy of its logic drifts unless it IS the source. The Node engine's L0-L6 tests become the oracle for a Rust core.
- R0 (decision, 1 chat): from P0-P7 numbers, is the game core or the script the bottleneck? Owner OKs installing Rust (rustup) before any use.
- R1 (2 chats): Rust port of the game core only (resources, kittens, calendar, prices); script still JS via a bridge. Done when L1-L5 pass vs the Node engine and real game; expected 5-20x over Node core.
- R2 (3-4 chats): port the script's decision logic to Rust; compile to WASM; thin JS shell loads it in the userscript and in the sim (one source, no drift). Done when L5-L6 pass and the gate PASSES on the real game with the WASM script.
- Kill rule: any layer still failing after 2 fix chats -> stay on the Node route.
