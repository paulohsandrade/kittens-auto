# Experiments log

One entry per experiment: date, version, command (short), result in one or two lines, conclusion.
Newest first. Benchmarks are deterministic per seed (seeded Math.random).

## Summary (key results, newest first; details below)
- 2026-12-23 native-sim P7c L6 rerun: PASS 5/5 (ratios 0.75-1.17). chainPlanner pair replaced by nonJobShare=0; Node core passes L6. Details above.
- 2026-12-23 native-sim P7c L6: FAIL (4/5 ratios OK; ranking sign 5/5). chain0 real effect is noise; storageBoosters=false looks 32-38 y faster (~2 se). Details below.
- 2026-12-23 native-sim P8 wake switch: FAIL. 2-3x speed, but T(130) moves -22 y (wake 100) and -36 y (wake 300) vs off 605.8 (24 seeds). Switch stays off; P7c next.
- 2026-12-22 native-sim P7b2: L6 T(130) PASS, core 605.8 vs real 608.7 y (12 real seeds, 0 deaths); the gap was the Dec 15-31 Eldermass bonus. Saved games in tools/harness/refs/.
- 2026-12-22 native-sim P6: L5 recorder/replayer 2000/2000 identical cycles (100%).
- 2026-12-22 native-sim P0-P5: Node runs the real game core. L0 5649/5649, L1 116883/116883, L2 24/24 + 11/11, L3 13/13, L4 300/300; median ~300k ticks/s, no script.
- 2026-12-17 ML Phase 0: real-runner T(130) 585.3 -> 570.7 y (0.10.10), 0 deaths. Phase 1 not started (sim overstates gains ~2x).
- 2026-12-15 0.10.10 default `pw` weights (CMA-ES): unseen T(130) -32.8 y (+-10.7), 0 deaths, gate PASS.
- 2026-12-11 `leaderTrait` default 'wise': sim T(130) -20 y, 0 deaths (real-runner check waived by user).
- 2026-12-11 tried, no gain, flags stay OFF: planJobs (+21 y), cultureGoalDT (+24 y), opening-book flags.
- Known bug: death counter is blind (`totalKittensDied` does not exist), so harness always shows 0 deaths (BACKLOG 1c).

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
- Entry order: sections from 2026-12-11 on are kept here; the 2026-12-04..12-10 bodies moved on 2026-12-22 to docs/archive/EXPERIMENTS-2026-12.md (one-line verdicts left in place). 2026-12-22 entries are appended at the bottom.

## 2026-12-15 CMA-ES night run (0.10.9 pw, `night_t130.bat`)
88 generations, 3182 games, stopped on time. Base T(130) train 634.0 (sd 10.3), unseen 646.8 (sd 16.7). Gain per generation +28..+41 y (train); UNSEEN gen 88: +32.8 y (+-10.7), seeds [56,14,15,46], 0 deaths. Weights: tools/harness/saves/local/tune/cma-2f0eae44b578-p12s6/best.json (now the 0.10.10 defaults). Still rising at stop. Gate 0.10.10 PASS 32.5 / 62.5.

## 2026-12-14 CMA-ES smoke (0.10.8 + pw)
`tune --t130 --pop 4 --seeds 1 2 3 --unseen 11 12`: 10 gens, 129 games, 0 deaths; base 631.7 (sd 11.2); unseen +28.5 y (+-11.5, 2 seeds): not conclusive.

## 2026-12-11 Sim day batching (dev 2c777a4, script 0.10.6)
`kg.py --sim --ticks 200000 --log 0` (simday20) and `--jump 100` (simday100), y0→y50, script on. N=20: 22,507 ticks/s (was 9.5k; real 4.8k = 4.7x), 33 kittens (real 32), 0 deaths, 43 observes. N=100: 57,274 ticks/s (~12x), 34 kittens, 0 deaths. Conclusion: §8 done-when met; next Phase 1 simdiff.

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
`long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000`, chainPlanner ON vs base `ffhuts`.
T(130) (k130 year): s1 606/584 (+22), s2 576/607 (-31), s3 570/622 (-52); avg 584 vs 604 (-20 y). 0 deaths.
Fascism y603/567/557; Mechanization y494/513/459; y550 kittens 111/119/122. Log tools/harness/out/long-1211-090136.txt.
Verdict: helps on avg (2 of 3 seeds); default change = user decision.

## P5 planJobs + cultureGoalDT on current dev defaults (2026-12-11, jobs `p5off`/`p5on`/`cgdt`)
`long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000`; base = `p5off` (current defaults, chainPlanner ON).
Base T(130) 606/576/570 (avg 584), y400 kittens 101.0, idle% 14.4, 0 deaths (long-1211-094509).
planJobs ON: T(130) 640/613/563 (avg 605, +21 y), y400 101.3, idle% 4.5, 0 deaths (long-1211-095927).
cultureGoalDT ON: T(130) 611/599/615 (avg 608, +24 y); Fascism y607/582/611; 0 deaths (long-1211-094436). Gate PASS.
Verdict: both rejected as defaults. planJobs cuts idle kittens 14%->4.5% but slows T(130): less idle != faster.
Fascism earlier doesn't help T(130) (s2 Fascism y582 still slower). Probe: storage step scored ~0 vs mansions.

## P4 fullValue (2026-12-11, jobs `p4on`/`p4b`/`p4c`)
Same long: `long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000`. Base p5off: T(130) 606/576/570 avg 584, y400 101.0, idle 14.4%.
p4on (fullValue=true): T(130) 573/589/598 avg 587, y400 101.3, idle 20.5%, 0 deaths, Fascism y566/569/579 (long-1211-103832).
p4b (+fullValueT130Needs=false): T(130) 606/574/586 avg 589, y400 98.7, idle 14.9%, 0 deaths, Fascism y599/568/567 (long-1211-105255).
p4c (fullValueFloor=0.02): T(130) 580/593/589 avg 587, y400 102.3, idle 16.3%, 0 deaths, Fascism y567/570/587 (long-1211-105600).
Gate (job p4gate, gate.py): PASS, version 0.10.5, 0 deaths. Baselines not touched.
Verdict: neither p4b (589) nor p4c (587) beats base 584 avg; fullValue stays off.

## Fast simulator Phase 0 spike (2026-12-11, script 0.10.6, commit fe45bff)
Fresh y0->y50 (200k ticks, seed 1): real 4.8k ticks/s, 32 kittens; `--sim` N=20 9.5k (~2.0x), 33 kittens, 0 deaths; N=100 12.8k, 34 kittens;
`--sim --no-script` N=20 14.5k. Profile (~y10): calendar.tick 0.058 ms (onNewDay policy refresh rebuilds effect cache twice), update 0.107, updateCaches 0.276, jump(20) 1.47 ms.
Verdict: works; ceiling ~3.5x until daily refresh is batched (SIMULATOR_PLAN §8, est. ~4x N=20, ~30x N=200).
## Fast simulator Phase 1 simdiff (2026-12-11, script 0.10.6, commit 0c0305e)
`ka.py simdiff --load y100|y300|y600` (1 year, no script, N=20, 10 seeds): every resource/building/kitten mean <1% off on all three; sim 7-8x faster.
3-seed misses were noise: y100 catnip +1.5% = one seed's winter weather roll (not cold); star events OK at 10 seeds. Meteors (game formula ~0.4/yr):
y600 50 seeds real 13 vs sim 24 (expected ~20), noise. Verdict: no jump.js fix; ±10% on 3 seeds is impossible for rare events (use 10+ seeds).

## Simulator Phase 2 (2026-12-11)
- Fresh y0->y600 `--sim --jump J`, script on, 3 seeds, 0 deaths in all runs: J=100 no shim 22.3k ticks/s (~6x real avg 3.8k), y600 kittens 118/126/125; J=100 shim 22-25k, y600 115.7 avg; J=200 shim 31k (~8x), y400 94, y600 123.7; J=300 shim 39k (~10x), y400 102.3, y600 122.7. Script cycle ~3.4 ms is ~75% of sim time.
- From y300 save (same as real p5off), J=300, 3 seeds, 0 deaths: y400 kittens 100-103 vs real 101.0; y600 shim 129/133/132, no-shim 127/127/126 vs real ~125-134; T(130) shim ~y590 on 2 of 3 seeds (none by y600 on the third and on all no-shim) vs real avg 584; speed 34-39k ticks/s (~10x vs real y300 3.4k). Shim better than no-shim.
- simdiff y300 N=100, 10 seeds: wood -1.18%, minerals -1.44%, manpower -1.99% (N=20 gave -0.2..-0.4%, so error grows with N; first-jump priming did not change it; cause unknown); meteor 0.3 vs 0.6 (rare event, noise).
- Jobs simp2*, simp2y3*.

## Simulator Phase 3 simcheck (2026-12-11, job `simp3`, commit 244720a)
`long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000 --sim --jump 300 --sim-shim` (76 s for 27 segments, 0 deaths) vs real `p5off`; `ka.py simcheck --real p5off.txt --sim simp3.txt` = **PASS**.
- Kittens per 50-y mark within -2.0..+1.8% (limit 8%); techs within 0.7 (limit 2); mansion within 4% (limit 15%).
- Milestone avgs sim/real: indu 459/457, mech 495/489, fact 511/507, conc 547/542, fasc 576/576, k130 588/584 (limit 25 y). Per seed spread is wider (k130 567/589/608 vs 606/576/570): same seeds do not match one-to-one, compare means only.
- NOT done: the §5 ranking test (replay 5 past A/B pairs, same winner in >=4/5). That is the test that matters for screening; Phase 3 is not fully closed until it runs.

## Sim ranking test (2026-12-11, jobs simrk_*)
Sim = `long --load y300 --sim --sim-shim`, seeds 1/2/3, T(130) = k130 year. Pass = same winner as real AND |sim delta - real delta| <= 20 y.
- 1 chainPlanner: off(chain0) 613/598/610 avg 607.0 vs on(base) 567/589/608 avg 588.0; delta +19 (real +20); winner on=real. PASS
- 2 planJobs: pj 587/572/545 avg 568.0 vs base 588.0; delta -20 (real +21); winner pj, real base. FAIL
- 3 cultureGoalDT: cg 605/599/599 avg 601.0 vs base 588.0; delta +13 (real +24); winner base=real. PASS
- 4 fullValue: fv 605/589/589 avg 594.3 vs base 588.0; delta +6.3 (real +3); winner base=real (tie-ish). PASS
- 5 ff0 vs chain0: ff0 did NOT reach 130 by y750 (128/126/124 kittens), censored; chain0 avg 607.0; winner chain0=real; delta >=143 (real +137), exact not measurable. INDETERMINATE
- Deaths 0 in all jobs. Verdict: 3 PASS, 1 FAIL, 1 indeterminate -> 4/5 NOT confirmed (needs ff0 run to y800+).

## 2026-12-11 Opening book flags (BACKLOG 1), sim --jump 100, seeds 1-4, y50 kittens
Ref 32.25 (jump 300 calibration FAILED at y50: 30.5, use jump 100). A openingWoodFirst 31.00; B constructionEarly 32.25 (tie); C openingFoodCap 30.00; A+B+C 31.50. 0 deaths all. No gain; flags stay OFF (commit d3dd77c). Libraries take 47% of wood by y10 but penalising them did not help.

## 2026-12-11 Gold measured + goldValue flag matrix (BACKLOG 4, plan docs/plans/gold-and-flag-matrix.md)
- Ledger/probe y300->y400: gold stock 6.98 vs cap 2725, 0.0455/tick, trade cost 15, Geodesy not researched, 6 geologists => gold binds.
- Sim screen (3 seeds, `--sim --jump 300`, load y300; `--set` needs k=v): base 588.0 (567/589/608); goldValue (commit 9b7693b) 620.0 (+32); fullValue+shipInvest 594.3; fullValue+planJobs 604.3; fullValue+cultureGoalDT 589.3; all four 594.7. Deaths 0. None beats base by >=10 y.
- Opening flags not retested (user decision). User declined the real runs. Conclusion: all flags stay OFF.

## B5 chainPlanner 6-seed retest (2026-12-11, jobs `b5_on`/`b5_off`, sim)
`long --load y300 --sim --sim-shim --jump 300 --seeds 1 2 3 4 5 6` ON (default) vs `--set chainPlanner=false`. T(130) per seed s1..s6: ON 586/598/606/586/591/576 avg 590.5; OFF 660/>700(s2 124 kittens at y700, censored)/632/630/633/613. Delta >=55 y (ON better, lower bound; s2 OFF not measured). Deaths 0 both. Logs tools/harness/out/long-1211-163405-32816.txt (ON), long-1211-163701-36084.txt (OFF). No decision made here.

## B1 from-scratch baseline v0.10.7 (2026-12-11, job `b1_baseline`, sim)
- `long --sim --sim-shim --jump 300 --seeds 1..6 --segments 15 --ticks 200000` (from scratch, not y300 load). Result: `tools/runner/results/b1_baseline.txt`; full output `tools/harness/out/long-1211-163356-28884.txt`.
- T(130) (year kittens hit 130) per seed s1..s6: 645/633/642/616/632/613, mean 630.2. Deaths 0 all seeds.
- Kittens mean at y100 47.0 (46/48/48/46/48/46), y200 67.7, y300 78.8 (73/82/82/84/75/77).
- Not comparable to B5 ON (590.5, loaded from y300 save). No y300 save of v0.10.7 exists in saves/local (dir absent); make one with `ka.py fixture y300` via runner.

## leaderTrait 6-seed sim (2026-12-11, sim only, dev after 5fc7a14)
- T(130) from y300 saves: y300:1 off 641.7 / wise 616.2 / merchant 621.2 / metallurgist 623.3 / scientist 662.3. y300:2 off 640.5 / wise 625.8 / merchant 631.5.
- Deaths 0 in all variants. Leader election not directly verified; indirect evidence only (results differ from off; scientist seeds 2,4,6 identical to off = no such kitten). Real runner skipped by user; default set to wise (DECISIONS 2026-12-11).

## 2026-12-11 tuner --t130 smoke (0.5 h, seeds 1-3, par 3)
26 variants, 0 deaths, 0 crash, 58 s/game. Base T(130) 631.7 (629/622/644); unseen 11-14 base 662/650/623/652. Best so far t130K=6.4, t130MinKittens=50, t130ScaleYears=12.5: +12 y on s1-3 (noise, below the 15 y bar). Only a smoke test; the 8 h night is not run.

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
