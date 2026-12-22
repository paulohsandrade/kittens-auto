# Experiments log

One entry per experiment: date, version, command (short), result in one or two lines, conclusion.
Newest first. Benchmarks are deterministic per seed (seeded Math.random).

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
- Entry order is mixed (older sections newest first, later ones appended at the bottom): the newest is "Wall after Industrialization" (2026-12-05), last in file.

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

## 2026-12-04 Tooling (speed): what was tried, harness only (kittens-auto.js unchanged)
- PC runner was closed during the whole task → no PC numbers yet. `ka.py speed` is queued as job `tooling-speed`
  (runs when the user starts the runner): ticks/s fresh/no-script/y300, launch+boot ms, script share of tick time,
  lean Chrome flags, cache-every 50/100 and cycle-every 20 vs default (per seed, SAME/DIFF), gate wall, 2-seed
  y300→y400 wall. Read it with `bash tools/runner/wait.sh tooling-speed`.
- 2026-12-04 `ka.py speed` (PC): cycle-every 20 vs 10: tick time 378 → 256 s; y50 [34,33] vs [30,35]; y300+25 75/75;
  techs same → user chose cycle 20 as default.
- 2026-12-10 read of job tooling-speed (out/speed-1204-183954.txt): ticks/s fresh 4866, no-script 6089, y300 3435
  (script 13%/26% of tick time); lean Chrome flags no gain (4848). cache-every 50: tick time 378→364 s (-4%), y50 k[30,30]
  vs base [30,35] DIFF; cache-every 100: 350 s (-7%), y50 k[35,31] DIFF; y300+25 same (75/75). Conclusion: cache-every
  changes results and saves <8% → default stays 25, gate not re-run (nothing changed). Gate 96 s PASS; y300→y400 2 seeds 122 s.
- 2026-12-04 cycle 20 default, gate (alone): PASS, 87 s (was 96 s); fresh y50 avg 32.25 [34,33,30,32] (was 33.0),
  late 62/62 (=), 0 deaths → new baselines.json fresh 32.25.
- 2026-12-04 cycle 20 default, bench --load y300 --ticks 400000 --seeds 2 (alone): 110 s (was 122 s); kittens
  [80,80] (was [80,81]), techs [22,22] (=). Run in parallel with the gate it took 157 s.
- Node without a browser (idea 4): the game has a jest/jsdom boot (test/setup.js) with a mocked dojo; a bare-Node
  boot failed twice (React and SystemJS need a DOM) → given up. Same V8 as Chrome, so the gain would be only the
  start-up (~seconds per game), not ticks/s. Estimate 1–2 days incl. proving identical results (jsdom + real dojo).
- Offline catch-up (idea 5): the game's "redshift" is statistical (resources × time, no day-by-day events) → not
  exact enough for tests; not built.
- Fixtures (idea 3): built into ka.py (`fixture`, `--fixture yN`), fingerprinted, rebuilt only when code changes.

## Science storage for Electricity (2026-12-04, from long-s1 y300, 2 seeds, 400k ticks unless noted)
- Diagnosis: at y400 science 74.76k/74.76k, Electricity needs 75k + 85 compendiums; storageFor picked 1 temple
  (manuscripts → never built), compendiums were never crafted because the blocked tech was replaced by the storage
  goal. Held compendiums add 10 science storage each (workshop.js) → 85 of them = +850, enough.
- base / compendiumCapCredit / storageChain / both: all y400 k[80,80] t[22,22] (credit alone not enough: etaFor
  still said Infinity).
- + etaFor fix (credit counted in ETA): comp, both y400 k[80,80] t[22,22]; seed 1 Electricity researched y400–410
  (probe y410: yes), Chemistry by y430. y450: new k[81,81] t[24,24]; nochain same; base (seed 1) 82 kittens 22 techs.
- storageChain had no effect up to y450 (libraries are never the best science storage there; Industrialization
  needs 100k = 17 observatories > maxStorageSteps 15 → skipped).
- Gate with both on: PASS, identical numbers (fresh 32.25, late 62.0).
- 2026-12-04 Storage payback (Fixes task). Before (0.9.3 dev): y400 80/22 techs, y450 81/24, Electricity ~y405,
  Industrialization never (needs 100k science storage = 15-17 observatories > old cap 15).
  Cost at y450: 100k science = 17 observatories ~25k s of whole-village work (~20k with a greedy mix).
- Design 1: count cap -> budget storageMaxSec (worker-s / kittens), greedy mix of storage buildings, all craft
  storage. bench y300 +400k/+600k/+1M, 2 seeds: 2400 -> y450 79.5/24 no Ind; 20k -> y450 82/24, Ind by y550
  (93.5 kittens vs 86 at 2400); 25k -> y450 80/25 Ind [1,1]; 30k -> y400 77.5/24.5 (Ind seed 1 by y400);
  40k -> y450 79.5/25 Ind [1,1], y550 90.5/25.5. But gate late 59 (FAIL, base 62): manuscripts crafted as
  culture storage for Mysticism (nocraft 61-62.5).
- Design 2: no craft that eats the resource it stores: gate PASS (late 61) but Electricity lost (y400/y450 22
  techs) - the manuscript/compendium crafts were what fed Electricity.
- Design 2b: such crafts only when a goal needs the item (craftOnPath): gate PASS (late 60.5); 25k: y400 78/23,
  y450 80/24.5 Ind [0,1].
- Design 3: research-path techs get the full budget, other goals storageOtherShare of it. y400 / y450:
  25k+0.1 77/24, 78.5/24.5 Ind[1,0]; 40k+0.06 77.5/24.5, 80/25 Ind [1,1]; 25k+0.3 78/23, 80/24.5 Ind[0,1].
  Chosen default 40k + 0.06 (Industrialization on both seeds by y450; Electricity both by y400).
- Long check y300 +1M ticks (y550): 40k+0.06 90.5 kittens / 26.5 techs, Ind [1,1]; old-like (2400, no share, no craft
  storage) 86 / 24, no Ind. Gate (40k+0.06): PASS, fresh 33.0, late 61.0 [61,61] (base 62, tol 1.5), 0 deaths.

## Wall after Industrialization: non-job resources priced too cheap (2026-12-05, long-s1 y300 -> y550, seeds 1 2 3)
- Found (probes goals/techpath/scistore/upg/ti on long-s2 y450/y500): next tech Mechanization needs 115k science vs
  113.5k cap; the storage step chosen was temples (gold 1893 each) because costWS priced gold (no job) as seconds of
  its income = 1 worker-second per second (8.6k "ws" vs observatory 228k). Gold 0.22/s is also the zebra-trade
  currency -> titanium income ~0 (21 held), so geodesy/titaniumSaw/alloy*/barges/mansions all wait on titanium.
  Ships stuck at 62 (maxShips 60 cap; 4.9k starcharts idle).
- Fix: nonJobFactor in costWS: a resource no job makes costs income-seconds x nonJobShare x kittens (>= 1), except
  at its cap and except furs/ivory (hunt loot, already priced through hunters' catpower).
- Results (avg 3 seeds, kittens/techs at y400 | y450 | y550, 0 deaths everywhere):
  dev (base)            77.3/25.0 | 80.3/25.0 | 89.7/27.3
  maxShips 250 only     77.3/25.0 | 80.3/25.0 | 89.7/28.0  (no ships crafted: plates/scaffolds not spare)
  share 0.05 (incl furs) 81.0/21.7 | 84.3/25.0 | 90.0/28.0
  share 0.1 (incl furs)  83.7/22.0 | 86.7/25.0 | 99.0/29.0  (furs priced high -> 33 hunters, Electricity late)
  share 0.2 (incl furs)  82.7/22.0 | 87.3/22.7 | 97.0/29.0
  share 0.1 (no furs)    83.0/25.0 | 85.7/25.0 | 97.7/28.0
  share 0.2 (no furs)    81.0/25.0 | 88.0/25.3 | 98.3/28.7  <- new default
  share 0.3 (no furs)    81.3/25.0 | 89.3/25.3 | 100.0/28.3 (same as 0.2 within noise)
- Gate with 0.2: PASS, fresh y50 33.25 [32,34,33,34] (dev 33.5), late 61.5 [61,62] (dev 61.0), 0 deaths.
  Gate with minStaySec 100 before this change (dev c865199): PASS, fresh 33.5 [33,35,33,33], late 61.0 [61,61].

## t130 probe: time to 130 kittens and actions by delta-T (2026-12-10, 0.9.5, read-only, ERA_PLAN P1 step A)
`ka.py probe t130 --load y300 --ticks 20` and `--load tools/harness/saves/local/long-s2_base/y450.txt`.
Model: all resources for the cheapest hut/log-house/mansion mix to 130 in parallel; job-made resources share all
non-farmer kittens (worker-seconds from costWS / pool); Ti = zebra trades (gold 15, catpower, 50 slabs each); furs
from hunts; action dT = T(now) - T(after paying it + missing tech chain, effect applied live and reverted).
- y300 (74 kittens, 2.7 ships, 0.2 Ti/trade, 0.13 gold/s): T 986 y (fixed jobs 5834 y), mix +7 huts/+27 log/+15
  mansions, binding gold (then wood). Top: ships +150 (-632 y), +50 (-413), +10 (-125), Zebra Appeasement (-66),
  Steel Saw (-43). Concrete Huts (6-step chain) -1186 y and Fascism chain -642 y: 3000 Ti / culture at 0.2 Ti/trade.
- y450 (79 kittens, 62 ships, 1.3 Ti/trade, 0.22 gold/s): T 335 y (fixed 1008 y), mix +6/+21/+18, binding wood
  jobs then gold. Top: ships +50 (-75 y), Concrete Huts via Mechanization>Strengthen (-54), ships +150 (-35),
  Fascism via Mechanization>factory (-34), Titanium Saw (-8).
- Matches ERA_PLAN §4: ships are the first lever, then Mechanization -> Concrete Huts / Fascism once Ti per trade
  is >1. Absolute T is far too slow (real play reaches 130 in ~100-400 y): no income growth is modelled, so use
  T only for ranking. Script planHousing (Ti at natural income 0) gives very different mixes (h21/l64/m24).

## Praise while blocked (2026-12-10, dev, BACKLOG item 4)
kg.py `--load long-s1/y100.txt` and `y200.txt`, 400k ticks, seeds 1-3, `religion.praiseWhenBlocked` true vs false;
metric worship (game.religion.faith = all faith praised) at the end.
- First rule (praise whenever a non-faith price is short): y100->y200 seed 3 worship 4348 vs 5345 off (worse: the
  faith was gone when the gold arrived, so the upgrade came later); seeds 1-2 identical. Rejected.
- Final rule (praise only if the other price takes longer than refilling the faith): identical to off on all 6 runs
  (y200: worship 4371/2993/5345, kittens 69/68/69; y300: 15084/21785/21263, kittens 76/75/79, 0 deaths). The case
  does not occur in these runs (Golden Spire/Sun Altar bought by ~y150); it only helps when gold is the slow part.
  Gate PASS (y50 33.25, late 61.5).

## valueMode 't130' — goals ranked by delta-T (2026-12-10, dev, ERA_PLAN P1 step B, BACKLOG item 2)
Script: T130 module (t130.js model) re-scores tier-2 goals: score x 2^(-t130K * dT/t130ScaleYears), clipped;
dT cached per goal 20 game days; in t130 mode extra trade ships are a goal too. Active from 40 kittens.
`ka.py long --load y300 --seeds 1 2 3 --segments 5 --ticks 200000 --tag _pB_*` (y300 -> y550), kittens/techs:
- base (eta):        y450 88/88/88 (techs 25-26), y550 101/96/96 = 97.7 (techs 29), 0 deaths.
- t130 k4 scale10:   y450 102/105/106 = 104.3 (techs 24), y550 110/113/113 = 112.0 (techs 25), 0 deaths.
- t130 k8 scale3:    y450 102/106/105 = 104.3, y550 108/113/112 = 111.0, 0 deaths (no better; defaults kept).
- Proof target (y450 >= 95, y550 >= 110, 0 deaths) met. Cost: ~3-4 fewer techs by y550 (ships/housing first).
- Opening: without the 40-kitten gate fresh y50 fell to 29.0 (base 33.2, 4 seeds); with it fresh y100 49.0 vs
  49.3 (3 seeds). Gate PASS (default stays 'eta'). Not yet tested: a full fresh -> y550 run in t130 mode.

## 2026-12-10 P3 ships/Geodesy as payback investments (dev a920125, from long-s1 y300, 3 seeds, 3x200k ticks)
Script: shipPlan() (docs/P3_DESIGN.md) behind `shipInvest` (default off); Geodesy valued by saved Ti wait; valueWS
prices iron/Ti/gold/coal/oil. ka.py long now prints mansion/ship/tiy (Ti/year, gold-limited trades x Ti/trade).
Avg 3 seeds (kittens / mansions / ships / Ti per year; techs y400):
- base (shipInvest off): y400 81.0/4.7/19/6 (techs 25), y450 88.0/6/62/15.
- shipInvest gain 1.5:   y400 90.3/8.7/337/150, y450 98.0/13.3/386/126 (mansions < 15: fail). Round 1 (spare
  crafting only up to the accepted batch): identical numbers (shipPlan does all the building).
- round 2 gain 3:        y400 93.3/11.3/300/135, y450 98.0/12.7/330/104 (fail).
- round 2 gain 6 (ADOPTED default): y400 101.0/16.3/265/121 (techs 22.7), y450 105.3/17.0/282/94, 0 deaths. PASS.
  Per seed y450 kittens 105/106/105, mansions 17/16/18; y400 ships 243/306/245.
- valueMode t130 alone (ships now capped at shipCap 400): y400 100.7/17/340/139, y450 105.7/20.7/401/192.
- shipInvest + t130 (shipPlan off in t130 mode; before the t130 cap): y450 105.0/20.3/463/211.
Probe t130 on p3 s3 y450 (gain 1.5): binding minerals/iron, gold 59y; ships +50 now cost time (overbuilt).
Conclusion: P3 targets met with gain 6 (ships >=150 by y400, Ti/y ~20x, mansions 17, +17 kittens at y450); same
level as t130 mode. Seed 2 y450 Ti/y drops to ~24 (gold income falls late; not investigated). Gate PASS (default off).
Runner jobs: p3base, p3, p3r1, p3gf3, p3gf6, p3t130, t130only, probe3; saves long-s<seed>_<tag>.

## valueMode t130 as default — fresh 3 seeds to y600 (2026-12-10)
Job t130fresh: `ka.py long --seeds 1 2 3 --segments 6 --tag _t130def` (752 s). Kittens per seed:
y400 94/96/84 (avg 91.3), y500 107/111/101 (106.3), y600 118/121/119 (119.3); 0 deaths; techs y600 29/26/26.
Ships reach the 400 cap by y500; mansions y600 27/30/28. Gate (job t130gate) PASS: y50 33.25, late 61.0 (base 61.5).
Compare 0.9.5: y400 81.0, y550 98.3. Conclusion: t130 default adopted (user decision).

## P2 milestone chain planner (2026-12-10, dev 4656d0f / fc196ec, `chainPlanner`, BACKLOG 3) — FAILED, stays off
Culture check first (probe p2 on long-s*_t130def): culture cap y400 5.1-5.3k, y500 5.6k vs Fascism 15000; science
cap y400 75-84k vs Industrialization 100k / Mechanization 115k / Concrete Huts 125k. Both chains are storage-bound.
Run 1 (jobs p2on/p2base, `long --load y300 --seeds 1 2 3 --segments 3 --ticks 200000`, tags _p2/_p2base):
- base: y400 99/101/102 (100.7), y450 106/105/106 (105.7), Industrialization y436/449/448, no Mechanization, 0 deaths.
- on:   y400 91/96/92 (93.0), y450 102/101/103 (102.0), Industrialization -/428/420, no Mechanization, 0 deaths.
  Chain dT looked positive (y300: Fascism +55 y, Concrete Huts +35 y) but storage was not in the chain cost: it
  bought science/culture storage early (observatories, chapels) at the cost of mansions and still had 98k science at y450.
Probe p2chain (s1 base saves): storage the chains need, in years of the whole village's work: science to 115k
  y350 86 / y400 52 / y450 22; to 125k 149 / 90 / 49; culture to 15k 205-316 (always over storageMaxSec = 50 y).
Run 2 (fc196ec: storage work time subtracted from chain dT, chain skipped while its storage is out of budget; jobs
  p2on2/p2base5, 5 segments to y550, tags _p2b/_p2base5):
- base: y500 114/114/114, y550 119/119/119 (119.0); Mechanization y490/491/501; no Concrete Huts/Fascism; 0 deaths.
- on:   y500 109/114/113 (112.0), y550 112/117/117 (115.3); Mechanization y488/525/485; Concrete Huts only s3 ~y550; 0 deaths.
Conclusion: targets missed (Mechanization < y450, Concrete Huts + Fascism < y500) in both runs; kittens worse.
chainSlackYears not tried (chain dT was already positive; the limit is storage, not the start time). Stopped after
2 failed runs (brief). `chainPlanner` stays default off; with it off results are identical to before.

## P2b storage boosters (2026-12-10, dev 623a1c1 + chainSplitDT, `storageBoosters`, BACKLOG 3) — FAILED, stays off
Step 0 (probe p2cult on long-s*_p2base5, blueprints priced in full): culture to 15k = 13 chapels + 6 ziggurats +
Basilica, y400 14.1 / y450 9.7 (s2/s3 12.0/12.2) / y500 8.1 village-years; without Basilica 23.1/15.6/13.1 y. Under
60 y: Fascism kept. Science to 125k (storageFor): y450 48.9 y, y500 25.5 y (observatories, libraries, temples).
Run 1 (job p2s, `long --load y300 --seeds 1 2 3 --segments 5 --ticks 200000 --set chainPlanner=true,storageBoosters=true
--tag _p2s`): y400 101/102/100 (101.0), y500 113/112/107 (110.7), y550 115/114/120 (116.3); Mechanization y494/513/459;
Concrete Huts only s3 y534; Fascism never (factory never built: chain stuck at "next factory" y500-550, titanium
554/6422 and plates go to mansions/ships); 0 deaths. Base _p2base5: y500 114.0, y550 119.0, Mechanization 490/491/501.
Run 2 (job p2s2, same + chainSplitDT=false, full chain dT per step, tag _p2s2): y400 104/102/100 (102.0), y500
112/112/106 (110.0), y550 114/113/119 (115.3); Mechanization y511/504/458; Concrete Huts only s3 y530; no factory; 0 deaths.
Conclusion: culture storage is now cheap (1 ziggurat built in run 1 by y500) but never the limit: the factory (2000
titanium + 2500 plate + concrete) and science for Mechanization are. Targets missed, kittens worse; fresh run skipped
(needs y550 >= 119). Stopped after 2 runs. Flags off; gate (job p2sgate) PASS late 61.0 (base 61.5).

## 3b first factory for Fascism (2026-12-10, dev 3f89141, `firstFactory`, BACKLOG 3b) — mixed, stays off
Jobs ffbase/ffon/ffsb (`long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000`, tags _ffbase/_ffon/_ffsb) +
extensions y750-y950 (ffb1x, ffb3x, ffo1x, ffo2x). T(130) = year kittens first reach 130 (new `k130` in ms log).
- base (flag off; = _p2base5 to y550): y500/550/600 114.0/119.0/124.7; T(130) 586/872/767 (741.7); no factory/Fascism; 0 deaths.
- firstFactory: factory y502/499/511 (~10 y after Mechanization); Fascism never (culture cap < 15k);
  y500/550/600 113.7/117.7/121.0; T(130) 779/794/738 (770.3, +29 y); 0 deaths.
- firstFactory + storageBoosters: factory 534/543/469, Fascism 552/570/543; y500/550/600 112.7/116.7/122.0;
  T(130) 741/725/697 (721.0, -21 y; s1 -131, s3 -70, s2 +139: base s2 got Concrete Huts y582); 0 deaths.
Conclusion: Fascism needs storageBoosters; that pair wins 2/3 seeds but loses s2 (concrete/Concrete Huts). Next: 3c
(also save concrete for Concrete Huts). Flags off; gate (ffgate) PASS.

## 3c firstFactory + storageBoosters + ffSaveHuts (2026-12-10, dev 937ca8b, BACKLOG 3c) — big avg win, s2 +21 y
Job ffhuts (`long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000 --set firstFactory,storageBoosters,ffSaveHuts`,
tag _ffhuts, 566 s). Concrete Pillars -> Concrete Huts are tier 1 next to the factory.
- factory 546/522/467, Concrete Huts 576/580/512, Fascism 577/606/617; y600 134/129/125; 0 deaths.
- T(130) 584/607/622 (604.3) vs base 872/586/767 (741.7, -137 y) and ffsb 741/725/697 (721.0).
  s1 -288, s3 -145, s2 +21 (base s2 got Concrete Huts y582 without the factory). Flags stay off; gate (ffhgate) PASS.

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
