# Findings and game facts (verified in the real game via the harness unless marked)

## Early economy (fresh game, 40k ticks ≈ 10 game years ≈ 2.2 h real time)
- Kittens eat 0.85 catnip/tick each; ~400k catnip eaten in 10 years vs ~85k spent on everything else.
  Early game is a FOOD economy: about half the kittens must farm.
- Field = 0.125 catnip/tick (×1.5 spring, ×0.25 winter). Model matched the game exactly in winter (−6.37/tick).
- Wood is the bottleneck for housing: only ~2.8k wood produced in 10 years. Refining (100 catnip → 1 wood) gave ~600.
- Smelters consume wood 0.05 + minerals 0.1 per tick → never build them early (upkeep rule now blocks this).
- Hut prices ×2.5 each: hut #6 = 488 wood, #7 = 1220. Log houses need Construction (1300 science).
- Research was starved: slow research never became the target, so it never got scholars → fixed with researchShare.
- Happiness was 0.9: no luxuries. Furs/ivory (+10% each) from hunting = cheap global boost (NEXT TO TRY).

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
