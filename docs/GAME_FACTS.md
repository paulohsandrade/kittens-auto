# Game facts

Verified mechanics. Each fact says where it was checked (game source file, wiki, or harness run).
Unverified claims go in BACKLOG.md as questions, not here. If a fact turns out wrong, fix it here AND log it in
DECISIONS.md.

## Time and engine (source: game.js, calendar.js)
- 5 ticks/s real time; 10 ticks/day, 100 days/season, 4 seasons → 4000 ticks/year.
- Effect caches refresh every 5 ticks and after purchases. Time acceleration changes only the calendar, not production.

## Catnip and food (source: game.js calcResourcePerTick)
perTick = (catnipPerTickBase [fields] × weatherMod [season ± weather]) + job production × (1 + catnipJobRatio)
then × (1+GlobalRatio)(1+Ratio)(1+RatioReligion)(1+SuperRatio)(1+paragon)(1+pollution) + autoprod.
Season/weather only touch FIELDS. Farmers are full strength in winter. (Earlier notes saying "farmers ×0.25 in
winter" were wrong.)
- Kittens eat 0.85 catnip/tick each. Field = 0.125/tick base (×1.5 spring, ×0.25 winter, weather ±).

## Early economy (harness, fresh game)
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

## Trade (source: diplomacy.js)
- First race appears automatically at year 20. Explorers cost 1000 catpower.
- Zebras can only be found once you own ≥ 1 trade ship. Zebras buy 50 slabs; standing −0.3.
- Zebra titanium: chance 15% + 0.35% per ship; amount (1.5 + 0.03 × ships) × trade volume.
- Ship = 25 starchart + 150 plate + 100 scaffold (needs Navigation).

## Early trade economics (source: diplomacy.js tradeImpl, buildings.js smelter; analysis 2026-12-02)
- Every trade: 50 catpower + 15 gold + the race's price. Gold before Zebras comes ONLY from smelters with
  Gold Ore (0.001 gold/tick per smelter; a smelter also eats 0.05 wood + 0.1 minerals/tick).
- Lizards (standing +0.25 → bonus ×1.25 on 25%): 1000 minerals → ~500 wood (season ×0.95 spring … ×1.35 summer).
  Sharks: 100 iron → catnip (not a bottleneck). Griffins (−0.15: 15% fail): 500 wood → ~250 iron.
- Spice: 35% per trade, avg ~50 → a luxury (+10% happiness while stock > 0); 0.001/kitten/tick demand.
- Mid-early worker rates (axes +1.2 job ratio, ~6 lumber mills, ~15 mines, bow/bolas): woodcutter ~0.063 wood/tick,
  miner ~0.2 minerals/tick, hunter ~0.12 catpower/tick. Lizard trade = ~5.4k worker-ticks + 15 gold → ~600 wood
  (~9.5k woodcutter-ticks): +75% on the worker time, IF the gold would otherwise sit idle.
- With 14 smelters (~0.014 gold/tick) that is ~4 trades/year → net ≈ 4 workers' output, ~10–13% at 30 kittens,
  plus spice ~half the year (+~5% happiness). Running smelters just for gold is a loss (15 gold = 750 wood +
  1500 minerals of upkeep). Summer trades give the most wood (+35%).

 (source: buildings.js, workshop.js)
- Mansion = 25 titanium + 185 slab + 75 steel (Architecture).
- Concrete Huts = 3000 titanium + 125k science + 45 concrete. Ironwood Huts (hut price ratio −0.5; 15k wood, 3k iron,
  30k science) unlocked by Reinforced Warehouses.
- Smelter upkeep: 0.05 wood + 0.1 minerals per tick.
- Geodesy needs 250 titanium, 90k science, 500 starchart, Archeology.

## Policies (source: science.js policies)
- Fascism: log house price −50%, per-kitten unhappiness 0. Republic blocks Fascism.
- Culture has no income until amphitheatres/temples/chapels exist; amphitheatre needs parchment → furs → hunters.

## Religion (wiki: apocrypha page; source: religion.js)
- Order at reset: Transcend → Adore (faith reset) → Praise. Manual adore gives +1% vs automatic on reset.

## Science storage (source: workshop.js update(), ~line 2837–2855)
- Each held compendium adds 10 science storage, capped at the buildings' scienceMax (so compendiums can at most
  double science storage). Compendium craft = 9000 science + 55 manuscripts (workshop.js crafts).
- Electricity: 75k science + 85 compendiums; Biology 85k + 100; Industrialization 100k + 25 blueprints (science.js).
