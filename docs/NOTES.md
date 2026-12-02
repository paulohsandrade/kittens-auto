# Findings and game facts (verified in the real game via the harness unless marked)

## Early economy (fresh game, 40k ticks ≈ 10 game years ≈ 2.2 h real time)
- Kittens eat 0.85 catnip/tick each; ~400k catnip eaten in 10 years vs ~85k spent on everything else.
  Early game is a FOOD economy: about half the kittens must farm.
- Field = 0.125 catnip/tick (×1.5 spring, ×0.25 winter). Model matched the game exactly in winter (−6.37/tick).
- Wood is the bottleneck for housing: only ~2.8k wood produced in 10 years. Refining (100 catnip → 1 wood) gave ~600.
- Smelters consume wood 0.05 + minerals 0.1 per tick → never build them early (upkeep rule now blocks this).
- Hut prices ×2.5 each: hut #6 = 488 wood, #7 = 1220. Log houses need Construction (1300 science).
- Research was starved: slow research never became the target, so it never got scholars → fixed with researchShare.
- Happiness falls 2%/kitten above 5 (0.58 at 26 kittens) and multiplies all job output. Luxuries are NOT cheap early:
  furs use 0.01/kitten/tick; with only Bolas ~9 hunters are needed for 25 kittens (hunter output is also × happiness).
  Hunting Armor (+2 hunterRatio, 750 iron) and tradeposts (−4% fur demand each) make it pay. Amphitheatres need parchment (furs).
- Academies were the biggest wood+mineral sink (science storage for Machinery/Steel) → trimmed path, academy weight 0.3.

## Model decisions
- Housing gate uses a steady-state food check (yearly balance + winter deficit fits storage, with max farmer share),
  NOT the stock forecast (that one blocked housing forever right after winter).
- Stock forecast (through end of next winter) only sets farmer counts.
- Targets by tier: urgent food → goal (next house / its food or storage, path tech, workshop upgrade) → support.
  Support may jump ahead only if the goal is > maxWaitSec away AND costs < supportShareMax of shared resources.
- Reserve resources for every reachable goal-level candidate, not only the current target.

## User's religion guide (run 1)
1. Buy religion upgrades as they unlock (skip Stained Glass/Basilica by default). No faith reset yet.
2. Buy Transcendence at 125k faith; then Solar Chant, Golden Spire, Sun Altar first.
3. At reset: transcend if praise bonus allows (first time: keep ~10%, ~15% for two), adore (faith reset), then reset.
Wiki (apocrypha page): order is Transcend → Adore → Praise; manual adore gives +1% vs auto on reset.

## Policy plan (run 1, reasoned from game data — differs from Monstrous Advice where numbers say so)
- tradition (not liberty): manuscripts 20 parchment/300 culture (theology, astronomy, temples need them).
- monarchy: leader effects ×1.95; republic would block fascism.
- diplomacy: −5 catpower per trade (zebra titanium for mansions).
- stoicism (NOT epicureanism): luxury demand −50% → half the hunters to keep furs/ivory; epicureanism is only +1 per luxury.
- clearCutting: +30% wood (housing bottleneck); costs 2% happiness and 5% pollution.
- mysticism: +5% faith/culture (religion goals); culturalExchange: +5% culture (policies cost culture).
- zebraRelationsAppeasement: titanium trades. fascism: log houses −50% AND per-kitten unhappiness set to 0.
- sustainability (+5 happiness), openWoodlands (+12.5% wood/minerals) later.
- Culture has NO income until amphitheatres/temples/chapels exist; amphitheatre needs parchment → furs → hunters.

## Tuning sweep (fresh, 200k ticks, 2 seeds) — 2026-12-02 morning
Base 26 kittens. No knob beat it; most within ±2 (seed noise). Worse: foodMargin 0 (21), supportShareMax 0.4 (22.5),
researchShare 0.45 (22), demandBoost 3 (22.5), investAfterSec 300 (23.5). Flat: housing/tech/upgrade weights,
field payback, maxWaitSec 1800, policies off, religion off. → Defaults are near a local optimum; growth is limited
STRUCTURALLY: at year 50 wood income 0.54/s vs minerals 1.79/s and catnip +29.7/s (spring). Next log house
1070 wood + 1338 minerals; four goals compete for wood. Levers must add wood or cut housing cost, not reshuffle.

## Pace reference (user, 2026-12-02)
User finished reset 1 within 3–4 real days of casual play ≈ 1.3–1.7M ticks ≈ game year 325–430 for 130 kittens.
Our pace: ~25 kittens at year 50, ~45 at year 200 → still clearly behind. Happiness low early is expected.
Community tier list (user upload): hut upgrades S, Geodesy S, Coal Furnace/Deep Mining/Gold Ore S, barn/warehouse
upgrades A, axes B, hoes C, saws D, Printing Press D, Register F. (Most of the list is late game.)
Kitten Scientists studied: generic "build when every price resource ≥ trigger × storage" helper — not an optimizer;
our waste meter shows we never sit at caps, so copying it wouldn't help.

## Catnip formula (verified in game.js calcResourcePerTick, 2026-12-02)
perTick = (catnipPerTickBase [fields] × weatherMod [season ± weather]) + job production × (1 + catnipJobRatio)
then × (1+GlobalRatio)(1+Ratio)(1+RatioReligion)(1+SuperRatio)(1+paragon)(1+pollution) + autoprod.
Season/weather only touch FIELDS. Farmers are full strength in winter. (Earlier notes saying "farmers ×0.25 in
winter" were wrong.)
