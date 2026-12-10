# P3 design — titanium/gold supply (2026-12-10; implemented on dev behind shipInvest, gain factor 6 — EXPERIMENTS "P3")

**Plain words.** Titanium comes only from zebra trades; each extra ship makes every trade give more titanium.
Today ships are crafted only from leftover plates/scaffolds, which never exist, so we sit at ~62. New rule: the
script asks "if I build N more ships, how many seconds sooner do I have all the titanium the housing plan needs,
and how many seconds of village work do the ships cost?" If saved time clearly beats cost, ships become a real
goal (inputs reserved and crafted like any goal). Same question for Geodesy (geologists make gold, and gold
limits trades). Calciners/smelter gold get priced in the normal building payback (valueWS).

## 1. Ships (new `shipPlan()`, feeds `chooseTarget` like `shipCandidate`, kittens-auto.js ~1275)
- f(s) = min(1, 0.15+0.0035 s) * (1.5+0.03 s)  (diplomacy.js:960-970). R(s) = `zebraTitaniumRate()` (~255);
  give it an optional `{ships, goldAdd}` override. Ships only scale Ti per trade, so R(s+n) = R(s) f(s+n)/f(s)
  whatever limits trades (gold, slabs, catpower).
- TiLeft = Ti of remaining plan: `state.plan` mansion steps (planHousing ~593, exact prices) + titanium of unmet
  goals (`state.goalNeedsAll.titanium`) - stock; floor `S.shipTiHorizon` (10000, ERA_PLAN §4: next 15 mansions 9.7k).
- Saved(n) = TiLeft/R(s) * (1 - f(s)/f(s+n)). Cost(n) = costWS(n ship prices)/pool, pool = non-farmer kittens
  (costWS already recurses ship -> plate -> iron, scaffold -> beam -> wood; starcharts are idle, ~free).
- n in `S.shipBatches` [5,10,25,50]; pick max Saved-Cost; accept if Saved >= `S.shipGainFactor` (1.5) * Cost.
  Store `state.shipGoal = s+n`; re-check once per game year (`S.shipRecheckSec` 800 s), one batch at a time.
- Candidate: kind 'craft', name 'ship' (executeTarget ~1726 crafts 1 per call; craftFor() crafts plates/scaffolds),
  tier 2, score = best housing candidate score * 0.99 (as investCandidate does), so reservations now hold the
  plates/scaffolds instead of them "never being spare". Skip if R(s) = 0 (no gold) or ships >= `S.shipCap`.
- Replace `maxShips` with `S.shipCap` (400; Ti chance hits 100% at 243, Ti per trade still grows after).
  `moreShips()` (~1745) keeps crafting from spare inputs up to shipCap. Master switch `S.shipInvest` (default
  false until the bench proves it, then true).

## 2. Gold: Geodesy and geologists
- Geodesy (250 Ti, 90k science, 500 starcharts) unlocks geologist gold 0.0008/tick each (village.js:120; drills
  add nothing before it). In `upgradeValue` (~996): goldAdd = max(current geologists, `S.geoShare` 0.1 * kittens)
  * 0.0008 * tps * (1+geologist ratios); Saved = TiLeft*(1/R - 1/R(goldAdd)); same accept rule as ships.
- Jobs: gold already maps to geologist (~1434); check after Geodesy that gold-limited trades raise geologists.

## 3. Calciners and gold buildings (valueWS ~716)
Add non-job resources iron, titanium, gold, coal, oil to valueWS: value = d(rate) * nonJobFactor(name) /
ratePerSec(name) * usefulness(name) (same price costWS uses, ~662). Calciner: +0.15 iron, +0.0005 Ti, -1.5
minerals, -0.024 oil per tick (buildings.js:1157); oil upkeep blocked by upkeepTooHigh until oil wells exist.

## 4. Risks
- Starving housing: ships' wood/iron reserved for long. Guards: gain factor 1.5, one batch, yearly re-check,
  food candidates stay tier 1. If kittens at y400 drop >2 vs base, raise shipGainFactor to 3.
- Deaths: none expected (no food/catpower change); bench checks deaths = 0.
- TiLeft from planHousing is approximate (ERA_PLAN: it ignores trades); the floor keeps it sane.

## 5. Benchmark (PC runner)
1. Add to EVAL_LONG (ka.py ~197) `ship` count and `tiy` (Ti/year: tradesY * Ti/trade as t130.js:166) and print
   mansion/ship/tiy in the long line.
2. `bash tools/runner/run.sh p3 "python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 3 --ticks 200000 --tag _p3 --set shipInvest=true"`
   and the same with `--tag _p3base` and no --set (y350/y400/y450). Quick check first:
   `ka.py bench --load y300 --ticks 400000 --seeds 3 base p3:shipInvest=true`.
3. Done when (avg 3 seeds): ships >= 150 by y400, tiy >= 3x base, mansions >= 15 by y450, 0 deaths, kittens
   not below base. Then `gate.py`. Log in EXPERIMENTS.
- Fail: ships < 150 -> print Saved/Cost of each re-check (log line) and lower shipGainFactor to 1.0; mansions
  low with many ships -> gold binding: do §2 first and re-run.
