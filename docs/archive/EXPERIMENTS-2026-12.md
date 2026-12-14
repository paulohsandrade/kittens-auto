# EXPERIMENTS archive (2026-12)

Moved out of docs/EXPERIMENTS.md on 2026-12-11 (verbatim, oldest entries). Not read at start-up.

## 2026-12-02 Opening diagnosis (fresh, seed 1, cloud)
Timeline: y2 6 kittens / 42 fields / 3 huts; y4 6 kittens / 47 fields / 9 libraries; y10 10 kittens / 13 libraries;
y20 16; y35 26; capped at 27 from y37 (7 huts + 13 log houses). Wood ledger first 10 years: library 859, academy 337,
hut 322, mine 215, pasture 203, barn 50 → libraries took 2.7× the wood of huts while housing waited.
Settings test (library/academy surplusMax 8/4, low support weights): identical result → libraries come from the
planner's goal path (science storage), not surplus buying. Opening fix must be in code.
At y50: 58 fields, 29 aqueducts, catnip at cap → food side over-built; wood and housing under-built.

## Results by version (fresh unless noted; "y50" = 200k ticks)
- 2026-12-02 gate baseline (0.9.0+tooling, PC): fresh y50 avg 27.5 (4 seeds), y200 save +50y avg 62.0 (start 42), 0 deaths.
- 0.9.0: fresh y50 27 (all seeds equal). Long run (PC, 2 seeds): y100 48/47, y200 68/69, y300 68/73, y400 73/77,
  3–5 mansions. From y200 save +50y: 64 (prev 56).
- 0.8.3: long run y100 42/49, y200 56/63, y400 67/70 after stall fixes.
- 0.8.2: y50 26.0, y100 43.5. 0.8.1: y100 (4 seeds) 48.5. 0.8.0: y100 49 vs legacy 40.5. 0.4.0: y50 26.
- Need-based valuation floor 0.1 → worse; 0.4 ties 0.8.0.

## 2026-12-02 Tuning sweep (fresh, 200k ticks, 2 seeds)
Base 26 kittens. No knob beat it; most within ±2 (seed noise). Worse: foodMargin 0 (21), supportShareMax 0.4 (22.5),
researchShare 0.45 (22), demandBoost 3 (22.5), investAfterSec 300 (23.5). Flat: housing/tech/upgrade weights,
field payback, maxWaitSec 1800, policies off, religion off. → Defaults are near a local optimum; growth is limited
STRUCTURALLY: at year 50 wood income 0.54/s vs minerals 1.79/s and catnip +29.7/s (spring). Next log house
1070 wood + 1338 minerals; four goals compete for wood. Levers must add wood or cut housing cost, not reshuffle.

## Moved from docs/EXPERIMENTS.md on 2026-12-14 (verbatim, oldest entries)

## 2026-12-03 Mid-game research stall (from long-s1 y300 save, 100 years, seeds 1/2)
Diagnosis at y300: science 73k/73k (full), culture full, 42 scholars; Archeology waited on compendiums (58/65).
1) Job boost counted a crafted price in full (65 compendiums → 585k science "missing") → scholars, not furs/culture.
2) techPath ended at Archeology → no research target after it. 3) Physics reserved its own 50k science, so spare
science never became its compendiums. Results (y400 kittens/techs; before 78–79/20):
fix 1 only 78/20 (Archeology at ~y310) · +path 81/21, 80/22 · +craft toward tech goals 80/22, 81/22.
Early-game guard (fresh y50, 4–8 seeds): craft-toward for building goals cost ~2 kittens (half of full wood → beams)
→ tech goals only; missing-units fix for beams/slabs cost 0.5 → research items only. Gate PASS 33.0 / 62.
Now blocked by Electricity (75k science > 72.6k cap); storage resolver picks temples (libraries blocked by the wood
cap: 95k > 90k; academies cost 71k science).

 (PC, seeds 1/2, 4×100 years)
y100 54/50 (0.9.0: 48/47), y200 70/69 (68/69), y300 74/74 (68/73), y400 78/79 (73/77). Faster start carries to y100,
then the same wall: from y200 log houses stay at 43, huts 15, techs only 19→20, policies 6→7, mansions 5–6 by y400.
Targets at the wall: observatory "X needs more science storage" (Titanium Barns, Geology, Geodesy), Archeology,
mansions (19–29k worker-s per kitten). Ships: seed1 3, seed2 13. Happiness 1.2–1.4 (fine).
Trade check: trade() already trades Lizards (minerals → wood) with spendable gold whenever wood is wanted.

 (0.9.1, PC, fresh, 200k ticks, 4 seeds)
Base 29.5. Only housingWeight mattered: 2 → 28.5, 8 → 33.0, 12 → 33.2, 20 → 31.8; 8 + foodShareMax 0.4 → 32.5.
Flat/worse (28.2–30.0, noise ±1): bootstrapFieldPayback 60/240, paybackMaxSec 7200/28800, usefulFloor 0.2/0.7,
foodShareMax 0.4/0.6, investAfterSec 300/2400, researchShare 0.2. Chose 8 (plateau 8–12). Gate PASS 33.0, late 62 (=).

 (fresh)
Cause 1: housing payback charged every new kitten a full farmer, even with catnip at its cap → libraries/academies
beat huts. Fix `feedFromSurplus`: year-average catnip surplus feeds new kittens for free.
Cause 2: no miners until y22 → log houses (250 minerals) had infinite cost and were never chosen; hut #7 (1220 wood)
was. Fix `potentialSources`: price log houses as if miners worked, plus the first mine; executor then builds the mine.
Cloud seed 1, y50: old 27, surplus only 28, both 30. Kittens y15: 14 → 16.
PC gate: PASS — fresh y50 avg 29.5 (baseline 27.5) [30,29,31,28]; late +50y 62.0 (=); 0 deaths.

## Night tuner short tests (2026-12-04, dev 0.9.4 code, `ka.py tune --hours 0.2`, seeds 1 2 3, 11 games at once)
- Run 1 (sweep in SPACE order): 43 games / 0.18 h; current y50 34.0 kittens 15 techs, y200 69.0 / 19.3. housingWeight
  16 passed y50 (48.0 vs 49.0) but was cut at y200 (86.7 vs 88.3); policyWeight 1.5 y50 +1.0 (seeds +2 0 +1); x0.5/x2
  of techWeight, upgradeWeight, demandBoost, sideBoost: -1.3..-4.3 at y50 (cut). Seconds per game: y50 ~100, y200 ~390.
- Run 2 (opening first + 25% opening time cap, after the user's input): 40 games / 0.19 h, opening ended by the time
  cap after 6 variants; bootstrapFieldPayback 240 cut at y200 (-1.7), paybackMaxSec 28800 -3.7 at y50.
  Seed noise of a y50 difference (3 seeds) measured ~1.3 (kittens+techs) on these few pairs. y50 95 s, y200 367 s.
- Expected night (22:45 -> 08:00 = ~9 h): ~26 s of pool time per y50 variant, ~100 s per y200 stage, ~165 s per
  y400 stage (est.); with ~30% passing y50 -> ~45 variants/h -> ~400 per night (~120 reach y200, ~50 y400).
  Opening phase: ~60-80 variants/h (one full pass over 21 opening settings = ~40 variants ~ 35-40 min).
  Logic also checked offline with a fake game (passes, center carry-over, cap, rechecks, resume).- 2026-12-05 night tuner run 1 (397 variants, PC restart ~05:18): no clear winner; top minStaySec=100. Check y300->y400 5 seeds: base 77.6 k / 24.6 t, Ind 3/5; minStaySec=100 77.4 k / 25.0 t, Ind 5/5, 0 deaths -> new default on dev (gate PASS 2026-12-05: fresh 33.5, late 61.0).

