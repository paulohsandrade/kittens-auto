# Experiments log

One entry per experiment: date, version, command (short), result in one or two lines, conclusion.
Newest first. Benchmarks are deterministic per seed (seeded Math.random).

## Pace reference
User finished reset 1 within 3–4 real days of casual play ≈ 1.3–1.7M ticks ≈ game year 325–430 for 130 kittens.
Our pace: ~25 kittens at year 50, ~45 at year 200 → still clearly behind. Happiness low early is expected.
Community tier list (user upload): hut upgrades S, Geodesy S, Coal Furnace/Deep Mining/Gold Ore S, barn/warehouse
upgrades A, axes B, hoes C, saws D, Printing Press D, Register F. (Most of the list is late game.)
Kitten Scientists studied: generic "build when every price resource ≥ trigger × storage" helper — not an optimizer;
our waste meter shows we never sit at caps, so copying it wouldn't help.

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
