# Experiments log

One entry per experiment: date, version, command (short), result in one or two lines, conclusion.
Newest first. Benchmarks are deterministic per seed (seeded Math.random).

## Summary (key results, newest first; details below)
- 2026-12-23 final profile: 157 games/h real, ~550 equivalent (11 workers); `chooseTarget` 77.6% of script.
- 2026-12-23 perf 2b planHousing cost reuse: 147 -> 157 games/h (11 par), same saves, L5 2000/2000. Kept.
- 2026-12-23 perf 2a headless log/panel: 0% gain (147 vs 147 games/h, 11 par); discarded.
- 2026-12-23 perf step 4 (y200 reuse) dropped by planner analysis (not built); race.py now `--fast-core`: 85 -> 97 games/h at --par 3, saves identical.
- 2026-12-23 perf 1b dedupe refresh: 93 games/h (per game 112.1 s, core 33.2, script 74.2) vs 1a 88-93; cmp fc1 vs dd1 only allowed keys; L5 2000/2000 PASS; 0 deaths. Details below.
- 2026-12-23 perf 1a fastcore (`perfsplit --seeds 1 2 3 --segments 8 --par 3 --fast-core`): 88 games/h vs 78 baseline (per game 119.3 s, core 34.4, script 80.2 vs 134.0/41.3/87.9); L1-L5 PASS; cmp fc0 vs fc1 only allowed keys differ. Details below.
- 2026-12-23 seed racing (`tune --core`, 276 games, 0 deaths): storageMaxSec=20000 -42.1 y, storageOtherShare=0.03 -34.2 y, t130MinKittens=20 -16.4 y vs 607.0 (core only, selection bias; not in real game; defaults unchanged).
- 2026-12-23 profile (seed 1, interval 100, 25,413 cycles, 124.5 s): script 65%, core 31%, Node boot/load/save 4%, IPC 0.4%; 11 parallel run ~2.4x slower each. Fast core + refresh dedupe 1.14x. y100/y200 kittens do not predict T(130). Details: `docs/plans/perf-throughput.md`.
- 2026-12-23 throughput/interval: core to 130 kittens runs 53 games/h at interval 20, 119 at 100, 143 at 150 (11 threads). Real game (6 seeds) does NOT confirm the gain at 100. Fresh games starve ~6 kittens in year 0 at interval 20.
- 2026-12-23 native-sim P7c L6 rerun: PASS 5/5 (ratios 0.75-1.17). chainPlanner pair replaced by nonJobShare=0; Node core passes L6. Details above.
- 2026-12-23 native-sim P7c L6: FAIL (4/5 ratios OK; ranking sign 5/5). chain0 real effect is noise; storageBoosters=false looks 32-38 y faster (~2 se). Details below.
- 2026-12-23 native-sim P8 wake switch: FAIL. 2-3x speed, but T(130) moves -22 y (wake 100) and -36 y (wake 300) vs off 605.8 (24 seeds). Switch stays off; P7c next.
- 2026-12-22 native-sim P7b2: L6 T(130) PASS, core 605.8 vs real 608.7 y (12 real seeds, 0 deaths); the gap was the Dec 15-31 Eldermass bonus. Saved games in tools/harness/refs/.
- 2026-12-22 native-sim P0-P6: Node runs the real game core. L0 5649/5649, L1 116883/116883, L2 24/24 + 11/11, L3 13/13, L4 300/300, L5 recorder/replayer 2000/2000 identical; median ~300k ticks/s, no script.
- 2026-12-17 ML Phase 0: real-runner T(130) 585.3 -> 570.7 y (0.10.10), 0 deaths. Phase 1 not started (sim overstates gains ~2x).
- 2026-12-15 0.10.10 default `pw` weights (CMA-ES): unseen T(130) -32.8 y (+-10.7), 0 deaths, gate PASS.
- 2026-12-11 `leaderTrait` default 'wise': sim T(130) -20 y, 0 deaths (real-runner check waived by user). Tried, no gain, flags stay OFF: planJobs (+21 y), cultureGoalDT (+24 y), opening-book flags.
- Known bug: death counter is blind (`totalKittensDied` does not exist), so harness always shows 0 deaths (BACKLOG 1c).

## 2026-12-23 perf final profile after 1a/1b/2b (`perfsplit.py --seeds 1..11 --segments 8 --par 11 --fast-core --prof`, tag final)
Speed (without profiler, tag b_on): 157 games/h at 11 workers (147 before 2b). Equivalent with seed racing (276 games instead of 972, 3.5x): ~550 games/h (estimate). Profiled run 144 games/h.
Time: script 65.8%, core 31.8%, boot 1.9%. `chooseTarget` 77.6% of script cycle (inclusive); self: getEffect 9.5%, updateEffectCached 8.6%, `T` 7.9%. Full list: `tools/harness/out/perf/final/split.txt`.

## 2026-12-23 perf 2b planHousing reuses building costs within one call (KEPT)
A whole-result memo never hits (no identical repeat in a cycle, no safe key across cycles); cached each building's seconds for its next copy, invalidated when chosen (49-65% of evaluations skipped after y100).
`perfsplit.py --seeds 1..11 --segments 8 --par 11 --fast-core` (tag b_on vs h_off): 147 -> 157 games/h, PER GAME wall 255.80 -> 239.35 s, script 171.76 -> 157.44 s; `cmp.py` only timestamp/guid/lastBackup; `coretest L5 --fast-core` 2000/2000; 0 deaths.

## 2026-12-23 perf 2a `--headless` (skip log() and plan panel in the core) DISCARDED
`perfsplit.py --seeds 1..11 --segments 8 --par 11 --fast-core` with/without `--headless` (tags h_off/h_on): 147 vs 147 games/h, PER GAME wall 255.80 vs 255.82 s (script 171.76 vs 170.61 s); `cmp.py` only timestamp/guid/lastBackup; 0 deaths. Gain 0% (<3% rule): code reverted, not committed. L5 not run.

## 2026-12-23 perf step 4 (reuse y200 save) dropped; race.py uses --fast-core
Planner: 27 variants; only `ff0` is inert before y200 (~0.45% gain, below the ~0.6% cost of the extra boot). A resumed game also differs from an unsegmented one (RNG restarts, script memory empty). Not built.
`perfsplit.py --seeds 1 2 3 --segments 1 --ticks 3200000 --par 3` with/without `--fast-core` (tags fc_off/fc_on): 85 -> 97 games/h, PER GAME 120.73 -> 106.31 s; `cmp.py fc_off fc_on` only timestamp + guid differ; 0 deaths.

## 2026-12-23 perf 1b dedupe refresh (`perfsplit.py --seeds 1 2 3 --segments 8 --par 3 --fast-core`, tag dd1)
Layers: L5 `ka.py coretest L5 --fast-core` 2000/2000 identical PASS (goal 99.5%). Same saves: `cmp.py fc1 dd1` shows only /time/timestamp, /telemetry/guid, /game/lastBackup differ (no other keys, no missing files).
Speed: dd1 93 games/h, PER GAME wall 112.08 s (core 33.24 s, script 74.21 s, boot 4.22 s); baseline 1a fc1 88-93 games/h, 119.32 s (core 34.42, script 80.19).
End state (3 seeds, all reached 130 kittens): seed 1 year 635, seed 2 year 577, seed 3 year 569. 0 deaths.

## 2026-12-23 perf 1a fastcore (`perfsplit.py --seeds 1 2 3 --segments 8 --par 3 --fast-core`, tag fc1)
Layers (`ka.py coretest Ln --fast-core`): L1 116883/116883 PASS, L2 24/24 + 11/11 PASS, L3 13/13 PASS, L4 calendar 300/300 + actions 300/300 PASS, L5 2000/2000 identical PASS (goal 99.5%). Same saves: `tools/harness/out/perf/proto/cmp.py fc0 fc1` shows only /time/timestamp, /telemetry/guid, /game/lastBackup differ (no resource 18 diff).
Speed: fc1 88 games/h, PER GAME wall 119.32 s (core 34.42 s, script 80.19 s, boot 4.28 s); baseline fc0 78 games/h, 133.96 s (core 41.31, script 87.90).
End state (3 seeds, all reached 130 kittens): seed 1 year 635, seed 2 year 577, seed 3 year 569. 0 deaths (perfsplit output).

## 2026-12-23 seed racing (`ka.py tune --core`, commit 8952ebc/e916ffd)
2026-12-23 seed racing (`ka.py tune --core`, commit 8952ebc/e916ffd): 27 variants, fresh game to 130 kittens, cycle-every 100, 27x4 -> 9x12 -> 3x36 + current as reference; 276 games, 0 deaths; 109-122 games/h at 7 parallel (first session about 70). Paired vs current (607.0, 36 seeds): storageMaxSec=20000 -42.1 y (se 7.4), storageOtherShare=0.03 -34.2 (se 6.9), t130MinKittens=20 -16.4 (se 10.0). Known winner storageBoosters=false placed 4th after stage 2 (-7.0 y, 12 seeds; -21.8 on 4), so it did NOT reach the top 3. Core only, best of 26 (selection bias), not confirmed in the real game; defaults unchanged.

## 2026-12-23 throughput and fixed cycle interval (0.10.10, inside Eldermass window)
`long [--core] --segments 8 --stop-kittens 130 --cycle-every N` (N = game ticks between script cycles; default 20). priceCache off.
| run | reached 130 | T(130) mean (sd) | deaths per game | wall time |
| core N=20, 22 seeds | 22 | 607.1 (44.0) | 6 (one seed 2) | 1482 s (53 games/h) |
| core N=100, 22 seeds | 22 | 595.0 (44.7) | 0 | 668 s (119 games/h) |
| core N=150, 22 seeds | 21 | 571.7 (14.0) | 11-12 | 554 s (143 games/h) |
| real N=100, 6 seeds | 6 | 634.8 (58.5) | 0 | 1121 s |
Real N=20 baseline, same seeds (refs/l6real, older run, death counter blind then): 616.7. N=100 - N=20 = +18 y (noisy, n=6): no gain in the real game.
- Price memo (`priceCache`): same decisions 11/11 runs, 0-8% slower. Stays off. `getEffect` is already a table lookup.
- Death counter fixed (`game.deadKittens`); the old stat `totalKittensDied` does not exist. Real game confirms: 6 deaths by y100 at N=20, seeds 1-3 (long-1223-110342-10196).

## 2026-12-23 native-sim P7c L6 rerun: PASS 5/5 (ratios 0.75-1.17)
`bash tools/runner/run.sh` -> `python tools/harness/ka.py coretest L6 --side real --pairs nojob` (side B, seeds 1-12, Eldermass window). Full output: tools/harness/out/coretest-l6-1223-082640-3108.txt. Runner 3152 s, exit 0. Reference games: tools/harness/refs/l6b-nojob-real.txt, l6b-nojob-core.txt.
```
ff0 (firstFactory=false): real +79.9 y (se 21.2, n 12, censored 3) | core +79.8 y (se 17.3, n 12, censored 2) | ratio 1.00 OK
nojob (nonJobShare=0): real +90.6 y (se 16.2, n 12, censored 0) | core +67.6 y (se 15.9, n 12, censored 0) | ratio 0.75 OK
eta (valueMode=eta): real +191.3 y (se 15.0, n 12, censored 12) | core +183.5 y (se 13.3, n 12, censored 12) | ratio 0.96 OK
store0 (storageBoosters=false): real -32.1 y (se 14.9, n 12, censored 0) | core -37.7 y (se 16.9, n 12, censored 0) | ratio 1.17 OK
legacy (economyMode=legacy): real +187.5 y (se 14.5, n 12, censored 9) | core +182.6 y (se 13.1, n 12, censored 11) | ratio 0.97 OK
L6: PASS (5 good of 5 compared, 5 pairs)
```
Verdict: PASS. Ranking sign agrees in 5/5, all size ratios in 0.7-1.4x.
Change: the chainPlanner pair (real -8.1 y, se 18.2 = noise; earlier entry FAIL 4/5) was replaced by nonJobShare=0. This was chosen AFTER seeing the first result (user approved), and screened on core first.
Caveats: nojob ratio 0.75 is near the 0.7 limit. eta and legacy are mostly censored at y800 (12/12 and 9-11/12), so they confirm ranking only. storageBoosters=false still looks 32-38 y faster than default (open item).
Meaning (plan section 6): the Node core passes L6 and can be used to judge A/B changes.

## 2026-12-23 native-sim P7c L6: FAIL (4/5 ratios; ranking sign 5/5)
`ka.py coretest L6 --side real` (coretest L6 commit 793e438). Side B = default + one flag, seeds 1-12; delta = T(130) vs saved side A (`refs/l6real.txt`, `refs/l6core.txt`). Censored = y800 cut. Window: Eldermass (Dec 15-31). Reports: tools/harness/out/coretest-l6-1223-*.txt (full: coretest-l6-1223-014315-18904.txt). Runner 11285 s.
```
ff0 (firstFactory=false): real +79.9 y (se 21.2, n 12, censored 3) | core +79.8 y (se 17.3, n 12, censored 2) | ratio 1.00 OK
chain0 (chainPlanner=false): real -8.1 y (se 18.2, n 12, censored 0) WEAK | core -27.8 y (se 15.2, n 12, censored 0) WEAK | ratio 3.43 BAD SIZE
eta (valueMode=eta): real +191.3 y (se 15.0, n 12, censored 12) | core +183.5 y (se 13.3, n 12, censored 12) | ratio 0.96 OK
store0 (storageBoosters=false): real -32.1 y (se 14.9, n 12, censored 0) | core -37.7 y (se 16.9, n 12, censored 0) | ratio 1.17 OK
legacy (economyMode=legacy): real +187.5 y (se 14.5, n 12, censored 9) | core +182.6 y (se 13.1, n 12, censored 11) | ratio 0.97 OK
L6: FAIL (4 good of 5 compared, 5 pairs)
```
Verdict: FAIL. Ranking sign agrees in 5/5, 4 of 5 size ratios are in 0.7-1.4x; chain0 fails the size check.
Caveats: chain0 real effect is noise (-8.1, se 18.2), so its ratio means nothing. eta (12/12 censored) and legacy (9-11/12 censored) confirm ranking only; their sizes are bounded by the y800 cut. storageBoosters=false looks 32-38 y FASTER than the default in both real and core (~2 se), worth a follow-up.

## 2026-12-23 native-sim P8 wake switch: FAIL (T130 moves > +-15 y)
`corerun.js` / `ka.py --wake N` (off by default, commit dca123c). Switch off = identical to before (6/6 games, fresh and y300; log clock times ignored). Speed (seed 1, 200k ticks, ticks/s off / wake100 / wake300): fresh 22175/40185/52896; y100 9803/17743/23926; y300 7875/14507/22180; y500 7907/18932/26504.
T(130) core, 24 seeds, 24/24 reached 130: off (refs/l6core.txt) 605.8 sd 42.5; wake100 583.5 sd 28.3 (-22.3 y); wake300 569.5 sd 23.9 (-36.2 y). Deaths not checked (harness counter blind, see BACKLOG). Reports: tools/harness/out/long-1223-000013-25352.txt (300), long-1223-001222-25244.txt (100).
Verdict: 2-3x speed only; the T130 result moves, so the switch stays off and is not used.

## 2026-12-22 native-sim P6 (2/2): L5 2000/2000 identical cycles
2000/2000 identical cycles (100%, was 98.70%). Causes: script memory outside `state` (food/housing/chain-store caches, __kgaMoved stamp) not recorded; replayer did not recompute resource caps. Leftover, no effect on actions: small load differences in rate:catnip etc. and temporalFlux (938 cycles), target differs in 1 cycle. Runner job l5rec, 119.8 s.

## 2026-12-22 native-sim P6 (1/2): L5 recorder + replayer
`ka.py coretest L5 --cycles 2000` via runner (l5-2000, 120 s): L5 identical 1974/2000 (98.70%, goal 99.5% FAIL); idle cycles 837; state differed after load in 1946. By segment: fresh 250/250, y50 250/250, y100-y400 250/250, y500 224/250, y600 250/250. Mismatched keys: job:farmer 25, job:scholar 21, job:hunter 2, job:geologist 2, job:miner 1, job:woodcutter 1. Main load diffs: max:kittens 1946, rate:catnip 767, res:temporalFlux 163.

## 2026-12-22 native-sim P5b: actions L4 test
`node tools/core/l4.js` PASS both parts, event dates exact 300/300; before the fix, 48 seeds: 28/48 exact (integrator missed actions, stale caches up to ~0.1% drift). L3 13/13; L2 24/24 + 11/11; speed median 327k, slowest 272k ticks/s (local).

## 2026-12-22 native-sim P5a: calendar L4 test
`node tools/core/l4.js` PASS: event dates exact 300/300, means off 0/92. L3 13/13; L2 24/24 + 11/11; `l2.js speed` median 301k, slowest 235k ticks/s. Calendar has its own RNG stream in the test (map fauna draws ~13 numbers per tick).

## 2026-12-22 native-sim P4: village L3 test
`node tools/core/l3.js` PASS 13/13, max err 1.3e-12, reference arrivals 32, deaths 113; `node tools/core/l2.js` PASS 24/24 + 11/11, speed median 305k ticks/s, slowest 197k (local runs, not PC runner). Only fix: integrate.js run() refreshes happiness at the end. Conclusion: L3 village is accurate; next = P5.

## 2026-12-22 native-sim P3c-3 speed
`node tools/core/l2.js` + `speed`: L2 PASS 24/24 + 11/11, max err t4000 2.1e-5. Median ~210k -> 320k ticks/s (two runs), slowest 17k -> 261-269k. Cases still on the game path: wintercatnip 995 real ticks (starvation, same before), mint out of manpower is slow but exact.

## 2026-12-22 native-sim P3c-2b speed
`node tools/core/l2.js` + `speed`: L2 PASS 24/24 + 5/5, realTicks 0, same errors as P3c-2a (t4000 2.1e-5). Speed median 113k (same code, today) -> 204k / 217k ticks/s (two runs), slowest 16k -> 17k. One refresh per season/year + rare timers gave 186k; skipping the signature check on day ticks and a cheaper signature gave the rest.

## 2026-12-22 L2 reference (native-sim P3a)
`ka.py coretest L2`: PASS 24/24 repeat and used-game; real ticks/s median 1299, slowest 1107.

## 2026-12-22 t130z: 3 structural flags, from zero (0.10.10 + flags, all default off)
`long --seeds 1-6 --segments 8 --ticks 400000 --sim --sim-shim --jump 300 --tag _z<V> --set ...` (runner, ~320 s/variant, 0 deaths).
Flags: A `msTier1=["concreteHuts"],msSlackYears=20`; B `msTier1=["fascism"],msSlackYears=20`; C `shipBatchMin=150` (ships only as one committed batch if its batch delta-T > 0).
k130 per seed s1..s6 (mean): base 626 578 601 622 694 800* (653.5); A 642 583 613 639 692 626 (632.5); B 669 583 597 612 683 653 (632.8); C 594 592 619 621 675 628 (621.5). *s6 base not reached by y800 (125 kittens), counted 800.
Without s6: base 624.2, A 633.8, B 628.8, C 620.2. A, B and C all got seed 6 to 130 before y800, but the mean differences (-21/-21/-32 with s6, ~0 without) are inside the ~±40 y seed noise. Not confirmed: needs ~50 seeds in the fast simulator. ABC not run (`--set` splits on commas, lists unsupported). Defaults unchanged; manual tuning stopped (user 2026-12-22), next = native sim P1.

## 2026-12-17 ML Phase 0 real-runner check (0.10.10)
`long --fixture y300:1 --seeds 1 2 3 --segments 6 --set pw.*` (runner, 0 deaths): 0.10.9 (pw=0) k130 583/592/581 = 585.3; 0.10.10 defaults 557/574/581 = 570.7 (-14.6 y; sim said -32.8); night-2 weights (CMA-ES 106 gens, sim unseen +17.2 y) 571/564/579 = 571.3 (no gain). First attempt invalid: dotted `--set` keys were ignored (fixed). Conclusion: weights tuning gives ~2.5%; sim overstates ~2x; Phase 1 stopped.

## Summary
- Released 0.9.5 (ac7d452). Gate baselines (tools/harness/baselines.json): fresh y50 33.25, late +50y 61.5 (from 42), 0 deaths.
- Latest long run (long-s1 y300, 3 seeds, nonJobShare 0.2 no furs), kittens/techs: y400 81.0/25.0, y450 88.0/25.3, y550 98.3/28.7 (base y550 89.7/27.3).
- Adopted: housingWeight 8, feedFromSurplus, potentialSources, cycle-every 20, storageMaxSec 40000 + storageOtherShare 0.06, minStaySec 100, nonJobShare 0.2.
- Rejected: foodMargin 0, supportShareMax 0.4, researchShare 0.45, demandBoost 3, need-based valuation floor 0.1, craft-toward for building goals, count-capped storage.
- Rejected: nonJobShare including furs (Electricity late), maxShips 250 alone, bare-Node harness, offline catch-up; storageChain showed no effect up to y450.
- Pace gap: user's reset 1 implies ~130 kittens by about year 325-430; ours is still well behind.
- Runner jobs/saves named below: tooling-speed (read: bash tools/runner/wait.sh tooling-speed), long-s1, long-s2; full output in tools/harness/out/.
- Entry order: sections from 2026-12-11 on are kept here; the 2026-12-04..12-10 bodies moved on 2026-12-22 to docs/archive/EXPERIMENTS-2026-12.md (one-line verdicts left in place). 2026-12-11 bodies moved on 2026-12-23 to the same archive file (verdicts left in place). 2026-12-22 entries are appended at the bottom.

## 2026-12-15 CMA-ES night run (0.10.9 pw, `night_t130.bat`)
88 generations, 3182 games, stopped on time. Base T(130) train 634.0 (sd 10.3), unseen 646.8 (sd 16.7). Gain per generation +28..+41 y (train); UNSEEN gen 88: +32.8 y (+-10.7), seeds [56,14,15,46], 0 deaths. Weights: tools/harness/saves/local/tune/cma-2f0eae44b578-p12s6/best.json (now the 0.10.10 defaults). Still rising at stop. Gate 0.10.10 PASS 32.5 / 62.5.

## 2026-12-14 CMA-ES smoke (0.10.8 + pw)
`tune --t130 --pop 4 --seeds 1 2 3 --unseen 11 12`: 10 gens, 129 games, 0 deaths; base 631.7 (sd 11.2); unseen +28.5 y (+-11.5, 2 seeds): not conclusive.

## 2026-12-11 Sim day batching (dev 2c777a4, script 0.10.6)
- Moved to archive 2026-12-23. Verdict: batching gives ~4.7x (N=20) and ~12x (N=100) real speed, 0 deaths; Phase 0 batching step done.

## Pace reference
User finished reset 1 within 3–4 real days of casual play ≈ 1.3–1.7M ticks ≈ game year 325–430 for 130 kittens.
Our pace: ~25 kittens at year 50, ~45 at year 200 → still clearly behind. Happiness low early is expected.
Community tier list (user upload): hut upgrades S, Geodesy S, Coal Furnace/Deep Mining/Gold Ore S, barn/warehouse
upgrades A, axes B, hoes C, saws D, Printing Press D, Register F. (Most of the list is late game.)
Kitten Scientists studied: generic "build when every price resource ≥ trigger × storage" helper — not an optimizer;
our waste meter shows we never sit at caps, so copying it wouldn't help.

## 2026-12-04 Tooling (speed) — archived to docs/archive/EXPERIMENTS-2026-12.md (cycle-every 20 default; bare-Node harness and offline catch-up rejected)

## Science storage for Electricity (2026-12-04) — archived to docs/archive/EXPERIMENTS-2026-12.md (Design 3 = storageMaxSec 40000 + storageOtherShare 0.06, see Summary)

## Wall after Industrialization: non-job resources priced too cheap (2026-12-05, long-s1 y300 -> y550, seeds 1 2 3)
- Moved to archive 2026-12-22. Verdict: nonJobFactor in costWS (a no-job resource costs income-seconds x nonJobShare); nonJobShare 0.2 without furs is the default; gate PASS.

## t130 probe: time to 130 kittens and actions by delta-T (2026-12-10, 0.9.5, read-only, ERA_PLAN P1 step A)
- Moved to archive 2026-12-22. Verdict: ships are the first lever, then Mechanization -> Concrete Huts / Fascism once Ti per trade is >1; T is used for ranking only (absolute T too slow).

## Praise while blocked (2026-12-10, dev, BACKLOG item 4)
- Moved to archive 2026-12-22. Verdict: final rule (praise only if the other price takes longer than refilling the faith) identical to off on all runs; gate PASS.

## valueMode 't130' — goals ranked by delta-T (2026-12-10, dev, ERA_PLAN P1 step B, BACKLOG item 2)
- Moved to archive 2026-12-22. Verdict: t130 proof target met (y450 >= 95, y550 >= 110, 0 deaths); 40-kitten gate added; default stayed 'eta' at that time.

## 2026-12-10 P3 ships/Geodesy as payback investments (dev a920125, from long-s1 y300, 3 seeds, 3x200k ticks)
- Moved to archive 2026-12-22. Verdict: gain 6 met the P3 targets (ships >=150 by y400, mansions 17, +17 kittens at y450); the gate line in that entry says default off.

## valueMode t130 as default — fresh 3 seeds to y600 (2026-12-10)
- Moved to archive 2026-12-22. Verdict: valueMode 't130' adopted as default (user decision 2026-12-10); gate PASS.

## P2 milestone chain planner (2026-12-10, dev 4656d0f / fc196ec, `chainPlanner`, BACKLOG 3) — FAILED, stays off
- Moved to archive 2026-12-22. Verdict: FAILED in both runs (Mechanization late, kittens worse); off at that time; ON by default later (2026-12-11, see DECISIONS).

## P2b storage boosters (2026-12-10, dev 623a1c1 + chainSplitDT, `storageBoosters`, BACKLOG 3) — FAILED, stays off
- Moved to archive 2026-12-22. Verdict: FAILED (no factory built, Mechanization late, kittens worse); flags stayed off.

## 3b first factory for Fascism (2026-12-10, dev 3f89141, `firstFactory`, BACKLOG 3b) — mixed, stays off
- Moved to archive 2026-12-22. Verdict: mixed; Fascism needs storageBoosters; flag stayed off; led to 3c.

## 3c firstFactory + storageBoosters + ffSaveHuts (2026-12-10, dev 937ca8b, BACKLOG 3c) — big avg win, s2 +21 y
- Moved to archive 2026-12-22. Verdict: big average win (T(130) 604.3 vs 741.7 base, s2 +21 y); flags stayed off at that time; gate PASS.

## chainPlanner on 0.10.4 defaults (2026-12-11, job `chainp`)
- Moved to archive 2026-12-23. Verdict: T(130) avg 584 vs 604 base (-20 y, helps 2 of 3 seeds); chainPlanner ON by default later (2026-12-11, see DECISIONS).

## P5 planJobs + cultureGoalDT on current dev defaults (2026-12-11, jobs `p5off`/`p5on`/`cgdt`)
- Moved to archive 2026-12-23. Verdict: planJobs (+21 y) and cultureGoalDT (+24 y) rejected as defaults; less idle is not faster.

## P4 fullValue (2026-12-11, jobs `p4on`/`p4b`/`p4c`)
- Moved to archive 2026-12-23. Verdict: fullValue stays off (avg 587-589 vs base 584); gate PASS.

## Fast simulator Phase 0 spike (2026-12-11, script 0.10.6, commit fe45bff)
- Moved to archive 2026-12-23. Verdict: sim works; ceiling ~3.5x until the daily refresh is batched (SIMULATOR_PLAN section 8).

## Fast simulator Phase 1 simdiff (2026-12-11, script 0.10.6, commit 0c0305e)
- Moved to archive 2026-12-23. Verdict: sim 7-8x faster, every mean within 1% at 10 seeds; no jump.js fix; 3-seed +-10% is noise for rare events (use 10+ seeds).

## Simulator Phase 2 (2026-12-11)
- Moved to archive 2026-12-23. Verdict: shim beats no-shim; J=300 shim ~10x; simdiff error grows with N (-1..-2% at N=100, cause unknown).

## Simulator Phase 3 simcheck (2026-12-11, job `simp3`, commit 244720a)
- Moved to archive 2026-12-23. Verdict: simcheck PASS (kittens -2.0..+1.8%, limit 8%); section 5 ranking test still open at that time (next entry).

## Sim ranking test (2026-12-11, jobs simrk_*)
- Moved to archive 2026-12-23. Verdict: 3 PASS, 1 FAIL, 1 indeterminate: 4/5 not confirmed.

## 2026-12-11 Opening book flags (BACKLOG 1), sim --jump 100, seeds 1-4, y50 kittens
- Moved to archive 2026-12-23. Verdict: no gain; flags stay OFF (commit d3dd77c).

## 2026-12-11 Gold measured + goldValue flag matrix (BACKLOG 4, plan docs/plans/gold-and-flag-matrix.md)
- Moved to archive 2026-12-23. Verdict: gold binds; no goldValue/fullValue combo beats base by >=10 y in sim; all flags stay OFF; user declined real runs.

## B5 chainPlanner 6-seed retest (2026-12-11, jobs `b5_on`/`b5_off`, sim)
- Moved to archive 2026-12-23. Verdict: sim: chainPlanner ON better, delta >=55 y (lower bound); no decision made in that entry.

## B1 from-scratch baseline v0.10.7 (2026-12-11, job `b1_baseline`, sim)
- Moved to archive 2026-12-23. Verdict: from-scratch v0.10.7 baseline T(130) mean 630.2 (s1..s6), 0 deaths.

## leaderTrait 6-seed sim (2026-12-11, sim only, dev after 5fc7a14)
- Moved to archive 2026-12-23. Verdict: default 'wise' (DECISIONS 2026-12-11); sim-only, real runner skipped by user.

## 2026-12-11 tuner --t130 smoke (0.5 h, seeds 1-3, par 3)
- Moved to archive 2026-12-23. Verdict: +12 y on s1-3 is noise (below 15 y bar); smoke only, 8 h night not run.

## 2026-12-22 P0 profile spike, part 1 (Chromium; native-sim plan P0)
Tool: `tools/harness/p0.py SAVE --ticks 10000` (one cycle every 20 ticks, CPU profiler 100 us sampling, so absolute numbers include some profiler overhead). Runner jobs p0-y100/150/200/300.
| save (year) | us per script cycle | script's own JS | game.* / native rest |
|---|---|---|---|
| y100 | 998 | 568 us (60%) | 430 us |
| y150 | 1536 | 772 us (52%) | 764 us |
| y200 | 1798 | 841 us (48%) | 957 us |
| y300 | 2234 | 1057 us (48%) | 1177 us |
Reading: pure script own logic is 0.6-1.1 ms/cycle, above the 300 us kill threshold (plan §6 rule 1), and it grows with game size. A cycle every 20 ticks at 100x (7M ticks/s) would need ~3 us/cycle: impossible, so the core alone cannot reach 100x per process; the wake switch (P8) / fewer cycles is mandatory. Per rule 1 the per-process gain is capped ~5x; continue for multi-core throughput only (this is how the owner defined 100x on 2026-12-22, DECISIONS).
Not yet done: part 2 (script in Node against a frozen dumped game) and a profiler-free timing; the cycle's heaviest own functions not yet ranked.

## 2026-12-22 P0 profile spike, part 2 (real script in plain Node, no profiler) - FINAL go/no-go
Tools: `tools/harness/p0node.js SAVE --cycles N` (loads the real game core in plain Node with stubbed DOM/jQuery/React/dojo, no jsdom, no new dependency; loads a real save; runs 20 game ticks + the unchanged `kittens-auto.js` cycle(), timed with hrtime), `tools/harness/cpuprof_top.js` (ranks functions under cycle() from `node --cpu-prof`), `p0.py --no-prof` (Chromium without profiler, runner jobs p0np-*).
Result 1 - the game core runs in Node as-is (resetState, save load, tick, script boot all work after ~5 stubs): route D is feasible, no C needed to start.
Result 2 - us per script cycle (500 cycles; cycle every 20 ticks), same saves:
| save | Chromium, no profiler | Node | Node game tick (us/tick) |
|---|---|---|---|
| y100 | 1074 | 1737 | 326 |
| y150 | 1652 | 2161 | 340 |
| y200 | 1668 | 2538 | 344 |
| y300 | 2042 | 2352 | 338 |
Chromium game tick ~230-250 us/tick (4.5-5.1 ms per 20 ticks). Node is 1.2-1.6x slower than Chromium on this first try (portable `declare.js` classes, stub Proxies; not tuned; machine noise ~10%). Earlier profiled Chromium numbers (998/1536/1798/2234) were close to these, so the profiler added little.
Result 3 - where the cycle goes (Node, y300, CPU profile under cycle()): kittens-auto.js own code 52%; game.js 21% (`getEffect` alone 14.5%), buildings.js 10% (`getPricesWithAccessor`/`getPrices` ~7%), core.js 6%, workshop.js 3%, declare.js 2%.
Top script functions (self time): storageFor 5.4%, costWS 3.7%, chooseTarget 3.1%, next 2.4%, T 1.8%, valueWS 1.8%. Top game calls: getEffect 14.5%, getPricesWithAccessor 3.8%, getPrices 2.9%, getCraft 2.3%, updateMetaEffectCached 2.0%, getAmbassadorEffect 1.9%, getCraftRatio 1.8%. Cost is spread thin (no function above 15%), so there is no single quick fix inside the script; cached `getEffect`/prices in the facade is the one visible lever (~20% of a cycle).
Go/no-go table (plan §6 rule 1 = script >300 us/cycle -> per-process gain capped; continue only for throughput):
| question | answer | verdict |
|---|---|---|
| Does the real script run unchanged in Node on the real game core? | yes | GO |
| Is script+game-call cost per cycle <300 us? | no: 1.1-2.5 ms, grows with game size | rule 1 TRIGGERED |
| Is Node faster than Chromium per cycle? | no, 1.2-1.6x slower untuned | no gain per cycle |
| Is the game core the bottleneck? | no at 1 cycle/20 ticks: 20 ticks = 4.5-7 ms vs cycle 1-2.5 ms, but a jumping core (P3) removes the tick part, leaving the script | script is the wall after P3 |
| Can 100x per single run be reached? | no (a run needs thousands of cycles at ~2 ms); only via fewer cycles (wake switch P8) times multi-core | per-run 100x NO |
| Can 100x overnight throughput (12 threads, owner definition 2026-12-22) be reached? | plausible only with wake switch + jumping core; not proven | CONDITIONAL GO |
Decision for the plan: continue to P1 under the owner's throughput definition, but make P8 (wake switch) and facade caching of `getEffect`/prices part of the target from the start, and re-check after P3 with a measured ticks/s and cycles/run. Rust/WASM (R0): the numbers say the script, not the game core, is the wall, so a core-only Rust port would not pay yet.

## Plateau diagnosis: t130 probe at y150 / y250 (2026-12-22, 0.10.10, read-only, BACKLOG 1)
Jobs t130_y150, t130_y250 (outs `tools/harness/out/probe-t130-1222-160452-24740.txt` / `-8204.txt`). Fixtures load as y151/y251.
- y150: baseline T(130) 6074 y (65 kittens, bind wood, mansion locked). Biggest delta-T (y saved if done now): architecture tech 4690 (acoustics 4677, drama 4670 follow via architecture), concreteHuts chain 3458, fascism chain 1792, titaniumSaw 712, titaniumAxe 685, steelSaw 506, lumberMill 106, mine 35.
- y250: baseline 424.7 y (80 kittens, 101 ships, bind minerals). Biggest: fascism chain 54.5, concreteHuts 47.4, ships +150 46.1, zebraRelationsAppeasement 26.4, ships +10 10.3, quarry 7.2, titaniumSaw 3.9. Ships +50 is -662.6 (harmful).
- Read: slack is huge at y150 (research/hut chain not taken), small at y250. Structural idea candidates: earlier architecture + concreteHuts + fascism chain; ship count tuning (+50 hurts, +150 helps: non-monotone).

## 2026-12-22 native-sim P2: L1 differential test
`ka.py coretest L1` (Chromium vs Node, fresh + y50..y600, seeds 1-3 = 24 states): PASS 116883/116883 values within 1e-9 (prices bld/tech/upg/policy/craft/space/religion/time, every effect key, caps, perTick, converters, meta effects/effectsCalculated incl. stages, job modifiers, togglable, shortTitle, terraformingMaxKittensRatio). Fixed on the way: Node stub lacked $.extend (tech prices empty); stale BuildingMeta._metaCache after load() (base prices for staged buildings).

## 2026-12-22 native-sim P3b: L2 accuracy (event-driven integrator)
`ka.py coretest L2` via runner (coretest-l2-p3b): L2 PASS: states 24/24, cases 5/5; max err t10 6.4e-9 t1000 5.3e-4 t4000 2.2e-4; ticks/s median 2390 (real 1290).

## 2026-12-22 native-sim P3c-1: skip the daily cache refresh
`node tools/core/l2.js` (PC, direct): L2 PASS 24/24 + 5/5; max err t10 6.4e-9 t1000 5.9e-4 t4000 2.5e-4; realTicks 0; ticks/refresh 17.5 (was ~3.9); ticks/s median 5256 (was 2390; real 1279). KG_GAP=40 FAILS (2 states, t1000 2.7e-3), gap stays 20. Still ~400x from 2M: needs closed-form jumps (P3c-2).

## 2026-12-22 native-sim P3c-2a: flat per-tick kernel
`node tools/core/l2.js` (PC, direct): L2 PASS 24/24 + 5/5; max err t10 3.4e-9 t1000 3.0e-8 t4000 2.1e-5; realTicks 0. `l2.js speed` (new mode): median 122992 ticks/s, slowest 15826, 64.9 ticks/refresh (before: 13596 on s1y300 warm). The 3 failures of the prototype were a luxury running out not flagged as a change. Planner: 2M not realistic in JS, ~300-400k expected.

## 2026-12-22 native-sim P7a: full game on Node core with real script
`ka.py bench/run --core` (tools/core/corerun.js, full game + real script). 12 seeds: fresh y50 kittens core 32.9 = real 32.9 (techs 15/15); late y250 core 62.0 = real 62.0 (techs 18/18); 0 new deaths, 0 script errors. Ticks/s per game core ~8000 (fresh) / ~3200 (late) vs real ~1900 / ~1400. L2 24/24 + 11/11, L4 PASS (event dates 300/300, means off 0/94 and 0/194), L5 2000/2000 PASS. Ref-vs-fast engine side check not run (runner accepts only python).

## 2026-12-22 native-sim P7b: T(130) core vs real (bf166b9, script unchanged) — FAIL
`long --segments 8 [--core] --tag _l6real|_l6core` (runner). Real seeds 1-12 (long-1222-204347-26012, long-1222-214856-3088), core seeds 1-24 (long-1222-210954-30420, 2318 s; real 6 seeds 1552 s).
T(130) mean (sd): real 608.7 (52.0), core 661.8 (41.3); diff +53.2 y (se 17.2), goal +-15. 0 deaths both.
Techs real/core: y100 15.9/15.2, y300 22.1/21.4, y600 27.8/26.0. Kittens: y100 51.6/49.8, y400 98.2/91.9, y600 127.4/119.0, y800 146.3/143.8.
Verdict: core is slightly behind from the first century (fewer techs); cause not diagnosed. P7c on hold.

## 2026-12-22 native-sim P7b2: cause of the core gap found and fixed (5c4183d, script unchanged) — PASS
Cause: Dec 15-31 the browser game grants a free elderBox (Eldermass, +10 happiness); the Node core did not. Fix: `corerun.js` calls `game.checkEldermass()`.
Method: `tools/harness/diverge.py` (seed 1, same random stream on both sides; `--fine` = per script cycle). After the fix, real with 5-tick cache vs core tick-by-tick is identical for 2 years; the remaining difference to the normal harness is kg.py `--cache-every 25`.
`long --core --segments 8 --tag _l6core2`, seeds 1-24 (long-1222-223533-22728; 3397 s incl. a user pause): T(130) 605.8 (sd 42.5) vs real 608.7 (sd 52.0, 12 seeds) = -2.9 y (se 17.3), goal +-15. 0 deaths. Techs real/core: y100 15.9/16.0, y300 22.1/21.8, y600 27.8/28.4.
Warning: every real-game measurement taken Dec 15-31 has the +10 happiness, so it is not comparable with other dates (gate included).
