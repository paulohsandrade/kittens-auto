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
- Fascism costs 15000 culture; lock = (Monarchy or Autocracy) AND factory >= 1 (science.js:1044). Factory price
  2000 titanium + 2500 plate + 15 concrete, ratio 1.15, uses 2 energy, unlocked by Mechanization (buildings.js:1538).
- Culture has no income until amphitheatres/temples/chapels exist; amphitheatre needs parchment → furs → hunters.

## Religion (wiki: apocrypha page; source: religion.js)
- Order at reset: Transcend → Adore (faith reset) → Praise. Manual adore gives +1% vs automatic on reset.

## Science storage (source: workshop.js update(), ~line 2837–2855)
- Each held compendium adds 10 science storage, capped at the buildings' scienceMax (so compendiums can at most
  double science storage). Compendium craft = 9000 science + 55 manuscripts (workshop.js crafts).
- Electricity: 75k science + 85 compendiums; Biology 85k + 100; Industrialization 100k + 25 blueprints (science.js).

## Science/culture storage sources (P2b, checked 2026-12-10 in the game source)
- Science (buildings.js): library 250 x (1 + 0.02 x observatories with Titanium Mirrors, workshop.js ~1462);
  academy 500; observatory 1000, 1500 with Astrolabe (~705), x (1 + observatoryRatio, satellites); temple 400 +
  100 x Scholasticism (1996; 500 while not stackable); biolab 1500 (Biology 85k sci + 100 compendia; price needs
  plastic = oil). No scienceMaxRatio effect exists. Compendium storage = min(10 x held, buildings' scienceMax).
- Culture: temple +75 + 50 x Basilica (2013) and Basilica +0.2 culture/tick per temple; Basilica costs 750 gold +
  1250 faith, visible once worship >= 10000 (religion.js ~1160, 1956). Ziggurat cultureMaxRatio +0.08 each
  (multiplies the whole culture cap, resources.js ~945), price 50 megalith + 50 scaffold + 1 blueprint x1.25,
  unlocked by Construction + unlockRatio 0.01 (needs 1 megalith held). Megalith = 25 beam + 50 slab + 5 plate.
  Temple culture storage is 0 without Basilica (buildings.js ~2013). Blueprint = 25000 science + 25 compendium
  (workshop.js ~2300); the script already holds ~220-270 blueprints by y450.
  Tradition policy: cultureFromManuscripts +1 (manuscript storage x2, science.js ~883).
- Measured y400 (s1 _p2base5, probe p2store): science 85.7k (59 lib, 48 acad, 21 obs, 18 temples; Astrolabe,
  Titanium Mirrors, Scholasticism owned), culture 5.1k (8 chapels, 31 amphitheatres), ziggurat locked
  (0 megaliths), Basilica visible but off by setting, gold 13/2593.

## Craftables with bonuses (checked 2026-12-04 in the game source; all other crafts are only ingredients)
Crafts list: workshop.js `crafts` (wood, beam, slab, plate, steel, concrate, gear, alloy, eludium, scaffold, ship,
tanker, kerosene, plastic, microchip, parchment, manuscript, compedium, blueprint, thorium, megalith, bloodstone,
tMythril). Only the items below do something just by being held:
- Compendium: +10 science storage each, capped at the buildings' scienceMax (+ scienceMaxCompendia from
  data centers) - workshop.js fastforward ~2837-2855. Price 9000 science + 55 manuscripts, so it never pays as
  storage for science itself; it only helps when the compendiums are needed anyway (Electricity, blueprints).
- Manuscript: culture storage + getUnlimitedDR(manuscripts, 0.01) x (1 + cultureFromManuscripts) (workshop.js
  ~2857; game.js getUnlimitedDR = (sqrt(1+8v/0.01)-1)/2 ~ sqrt(200v): 1000 manuscripts ~ +447 culture). Later
  (faithFromManuscripts effect) also faith storage.
- Culture cap (buildings.js): library +10, academy +25, amphitheatre +50 (broadcast tower stage +300), chapel +200
  (price ratio 1.15, costs 250 culture base), temple 75 (+50 with basilica), ziggurat +8% ratio. Measured (0.10.0
  saves): cap 5.1-5.6k at y400-y500 vs Fascism 15000 culture; probe p2chain: the storage mix to 15k costs ~240-316
  years of the whole village's work (42 chapels + 23 amphitheatres...). Fascism also needs a factory (science.js:1049-1063).
- Tanker: +500 oil storage each (workshop.js ~2835). Price 1250 alloy + 200 ships + 5 blueprints.
- Ship (needs the Cargo Ships upgrade, harborRatio 0.01): every harbor's storage x (1 + getLimitedDR(0.01 x ships,
  limit)), limit 2.25 (+ shipLimit x reactors), first 75% of the limit undiminished (buildings.js harbor ~973-990,
  game.js getLimitedDR). Harbor base: catnip 2500, wood 700, minerals 950, coal 100, iron 150, titanium 50, gold 25
  (x barn/warehouse ratio). Also trade: zebras unlock at 1 ship; zebra titanium chance 15% + 0.35%/ship and amount
  1.5 + 0.03/ship (diplomacy.js ~963); Spiders unlock at 100 ships + 125k science storage (diplomacy.js ~510).
  Price 25 starcharts + 150 plates + 100 scaffolds.
- No held-item bonus: blueprint, megalith, beam/slab/plate/steel/gear/alloy/concrete/scaffold, kerosene, plastic,
  microchip, thorium, eludium, bloodstone, tMythril, parchment (parchment is a festival price, village.js ~5563).
- Script (0.9.4-dev): storageFor() counts ships, tankers, compendiums and manuscripts as storage options next to
  buildings, cheapest storage point first (craftStorage setting); compendiums/manuscripts only when a goal needs them. Production bonus: ships -> zebra titanium (moreShips).

## Storage cost limit (0.9.4-dev)
- Observed at y450 (dev, seed 1): Industrialization (100k science) needs 17 observatories ~ 25k worker-seconds
  per kitten (~32 game years of the whole village's work at 800 s/year); 85k science = 7 observatories ~ 6k.
