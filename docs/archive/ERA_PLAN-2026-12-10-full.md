# Era plan: why we stall short of 130 kittens and what to change (analysis 2026-12-10)

Analysis only (no code changed). Numbers come from the 0.9.5 long run (tools/harness/out/long-1205-081941.txt,
y300 save, seeds 1-3), the probes of 2026-12-05 and EXPERIMENTS.md. Game facts are cited as file:line in
`../nuclear-unicorn/kittensgame`. 1 year = 4000 ticks = 800 s at 5 ticks/s.

## 1. Summary
- Kittens = housing: huts (2 each, price x2.5), log houses (1, x1.15), mansions (1, x1.15) (buildings.js:485-560).
  At y550 we have 16 huts + 53 log houses + 15 mansions = 100 kittens. 30 are missing.
- The cheap housing is used up. Log house #54 costs ~329k wood + 411k minerals; 17 more cost ~21M wood + 27M
  minerals. The last 30 kittens must come from **mansions, Concrete Huts and Fascism**. All three need
  **titanium**, and the Industrialization -> Mechanization techs (factory, concrete).
- Titanium comes only from zebra trades (15 gold + 50 slabs + 50 catpower each). With 62 ships a trade gives
  ~1.2 titanium on average (diplomacy.js:961-970). Gold income is 0.22/s, so mansion #20 (409 Ti) takes
  ~28 game-years of gold.
- The optimizer looks one purchase ahead: score = (ETA + 5) / hand-set weight. It has no idea that Mechanization
  leads to +8 kittens through Concrete Huts, or that ships multiply titanium. So it cannot plan the route.
- **Recommended first step:** a read-only "time-to-130" probe (P1 step A). It shows, at y300 and y450, which route
  to 130 is cheapest and which resource limits it. It changes no behaviour and costs one short runner job.
- **Flag (HANDOVER next step):** "Fascism adopted by y200" cannot happen. Fascism unlocks only after a factory is
  built (science.js:1061-1063). The factory needs Mechanization (science.js:412-421) and 2000 titanium + 2500
  plates + 15 concrete (buildings.js:1538-1544). We reach Mechanization around y550. The culture-storage task is
  still useful for Cultural Exchange (4k culture) and Zebra Appeasement (5k culture, about +22% zebra titanium).
  Its success metric needs to change. That is the user's call.

## 2. Eras (what unlocks each jump, from science.js techs and buildings.js)

| Era | Ours (0.9.5) | Housing gained | Limits growth | Unlock to the next era |
|---|---|---|---|---|
| E0 Bootstrap | y0-3 | first huts | catnip, then wood (wood refined from catnip) | Calendar 30 -> Agriculture 100 (farmers, barns) |
| E1 Huts | y3-~15, ~15 kittens | huts (hut #7 = 1220 wood) | wood; happiness -2%/kitten above 5 (village.js:931-936) | Mining 500 (mines, workshop), Animal 500 -> Construction 1300 sci (log houses, lumber mills, warehouses) |
| E2 Log houses | y15-~150, 33 at y50, 54 at y100 | log houses 200 wood + 250 min x1.15 | wood/mineral income, storage (barn/warehouse), food (aqueducts), happiness (amphitheatres, Writing 3600) | Writing -> Philosophy 9.5k -> Theology 20k + 35 manuscripts |
| E3 Paper chain | ~y60-250, 70 at y200 | log houses slow down (43 at y200), Ironwood huts | science storage; culture and furs -> parchment -> manuscripts -> compendiums | Astronomy 28k+65 man -> Navigation 35k+100 man (ships, zebras) -> Architecture 42k+10 compendiums (mansions) |
| E4 Mansions/titanium | ~y200-450, 74 at y300, 81 at y400 | mansions 25 Ti + 185 slab + 75 steel x1.15 | **titanium** (zebras: gold, ships), steel (iron+coal), science storage for Electricity 75k+85 comp / Industrialization 100k+25 blueprints | Industrialization -> Mechanization 115k+45 blueprints (factory, concrete) |
| E5 Industrial | y450+, 90 at y450, 100 at y550 | Concrete Huts (hut ratio -0.3), Fascism (log houses -50%), more mansions | titanium (factory 2000, Concrete Huts 3000), 15k culture storage for Fascism | 130 kittens: about 15 more mansions + 4 huts + Fascism |

Hut price ratio: base 2.5; Ironwood -0.5, Concrete Huts -0.3 (workshop.js:597-622). Each cut passes through
getLimitedDR (game.js:2726), which is linear up to 1.125. So the ratio drops 2.5 -> 2.0 -> 1.7. At 1.7, huts
#17-20 cost 24k, 41k, 70k and 119k wood: **+8 kittens for ~254k wood**. At 2.0, hut #17 alone costs 328k.

Space stations (space.js:309-315) are too far away for run 1.

## 3. What the script does right and wrong, era by era
- **E0-E1. Right:** the food model (farmers keep catnip just above 0), feedFromSurplus, potentialSources, no
  deaths, y50 33.25. **Wrong:** at y50 we have 58 fields and 29 aqueducts with catnip at its cap, so food is
  over-built. Libraries took 2.7x the wood of huts in the first 10 years (EXPERIMENTS "Opening diagnosis").
  The settings sweep is exhausted.
- **E2. Right:** houses and producers are ranked by payback in worker-seconds (economyOptions). **Wrong:** valueWS
  values only wood, minerals, science and catnip (kittens-auto.js:716). It ignores iron, coal, gold, titanium,
  culture, faith and **happiness** (amphitheatre unhappinessRatio, temples, luxuries). Happiness multiplies every
  job.
- **E3. Right:** the storage resolver, compendium cap credit and craft-toward fixed the y200-y300 research stall
  (techs 19 -> 25). **Wrong:** techPath is a fixed list. Each tech scores (ETA+5)/3, whatever it unlocks. From y200
  to y400 only ~3-5 techs were researched, and Industrialization waited until ~y450.
- **E4. Wrong:** titanium is starved. Ships stop at 62 (maxShips 60), and 4.9k starcharts sit idle. Gold went to
  temples until nonJobShare was added. At y400 the mansion ETA was 32.5k s (~40 years) in probe-goals. Mansions:
  5 at y400, 15 at y550. Calciners and oil wells are never built.
- **E5. Wrong:** Fascism is treated as a culture purchase, but it is really a Mechanization + factory chain.
  Concrete Huts (+8 kittens) is just another upgrade at weight 3x6. Nothing plans toward it.

## 4. Why we are short of 130 kittens (binding constraints, with numbers)
1. **Housing route.** Log houses are exhausted: 43 at y200, 53 at y550, each one +15%. Huts are frozen at 15-16
   from y200 to y550 because Concrete Huts is never reached. Every kitten after ~90 needs titanium.
2. **Titanium/gold supply.** Expected titanium per trade is (1.5+0.03s)(0.15+0.0035s), where s = ships:
   about 1.2 at 62 ships, 4.0 at 150 and 8.8 at 243 (diplomacy.js:965-970). The next 15 mansions need 9.7k Ti,
   72k slabs and 29k steel. At 62 ships that is ~7.9k trades = 118k gold = ~670 years at 0.22 gold/s. At 243
   ships it is ~94 years. **Ships are the biggest lever, and gold is the next limit** (Geodesy geologists
   +0.0008 gold/tick each, village.js:120-122; smelters with Gold Ore +0.001, buildings.js:1094).
3. **Late industrial techs.** Industrialization arrives ~y450 and Mechanization ~y550. These gate factory ->
   Fascism, concrete -> Concrete Huts, and Titanium Warehouses. The y200-y400 plateau (70 -> 81 kittens) is the
   time spent getting there.
4. **The optimizer is blind to all of the above** (section 5), so tuning weights cannot fix it. The settings
   sweep and the night tuner found no gains beyond noise (EXPERIMENTS "Tuning sweep", "Night tuner").

## 5. How the optimizer fails (structure, not weights)
- **Horizon = one purchase.** chooseTarget (kittens-auto.js:1300) takes one candidate per type: the best economy
  option, the next path tech, the best upgrade, policy, religion and ship. It sorts them by (ETA+5)/weight. ETA is
  "time until affordable", not "time saved toward 130". An action that costs 20 years but saves 100 loses to a
  chapel that is 5 minutes away.
- **Hand weights stand in for value.** Housing 8, tech 3, upgrade 3 x {0.5..6} by category (upgradeValue:996),
  policy 3. A tech that unlocks mansions has the same weight as one that unlocks nothing we need.
- **The right tool exists but is used only once.** planHousing (592) already computes totalSecs = production time
  of all housing up to 130. Only hut/log-house price upgrades (housingGain:970) are valued by how much they cut
  totalSecs. Techs, ships, producers, policies and happiness are not. planHousing also prices titanium at current
  income: no zebra/ship model, and no future unlocks (Concrete Huts, Fascism).
- **The value function covers 4 resources.** valueWS/economyOptions ignore producers of iron, coal, gold,
  titanium and culture, and they ignore happiness. investCandidate only adds production for the current target's
  bottleneck, and only when that target is >900 s away.
- **A fixed research path.** techPath order is hand-written. non-path techs are bought only with spare science.
  Nothing computes "chain cost to unlock X" (prerequisites + crafted inputs + storage).
- **Reserves for every goal candidate** (cycle, kittens-auto.js:~2028) lock resources for far goals (mansion 40 years away)
  and can starve near ones. This is a hypothesis to measure, not proven.
- **Jobs follow the current bottleneck**, not the plan's resource mix. Example: 33 hunters out of 82 kittens at
  y400 in a 2026-12-05 probe (probe-goals-1205-080903).

## 6. Structural proposals (ranked by impact on time-to-130 vs effort/risk)

**P1. Time-to-130 estimator as the common currency (impact: very high; effort: 2-3 sessions; risk: medium).**
Generalise planHousing into `timeTo130(mod)`:
- It plans the cheapest mix of huts, log houses and mansions up to 130.
- It prices each resource at its *projected* income. Titanium = zebra trades limited by gold, slabs and ships
  (formula above). Steel and slabs come from their inputs.
- It includes known future price cuts (Concrete Huts, Fascism) once their chain is reachable.

Each action is then valued as `T(now) - (own cost time + T(after action))`. `mod` = the action's effects
(production ratios, price ratios, storage, happiness, +ships, unlocks). This replaces the hand weights for techs,
upgrades, policies, ships and producers.
- Step A (read-only): `probes/t130.js` prints T(now), the planned housing mix, the binding resource, and the top 10
  actions by delta-T on the y300 / long-s2 y450 saves. Done when the ranking matches the hand analysis above
  (ships, Mechanization chain and Concrete Huts near the top).
- Step B: use delta-T to rank goal candidates (behind a setting `valueMode: 't130'`, default off).
- Test: `ka.py long --load y300 --seeds 1 2 3` with the setting on vs off. Proof: y450 kittens >= 95 (now 88-90),
  y550 >= 110 (now 100), 0 deaths. Then `ka.py gate` (fresh y50 must stay >= 32.5).

**P2. Milestone chain planner, replacing the fixed techPath (impact: high; effort: 1-2 sessions; risk: medium).**
- Milestones from the eras table: Construction, Writing, Navigation + first ship, Architecture,
  Industrialization, Mechanization -> factory -> Fascism, Concrete Huts.
- For each milestone, compute the full chain: prerequisite techs (science.js `unlocks.tech`), crafted inputs
  (manuscripts, compendiums, blueprints), storage needed, and the chain's cost in time.
- Pick the milestone with the best delta-T (P1) per chain time. Research its next step. Keep techPath only as a
  fallback.
- Test: a long run from y300. Proof: Mechanization before y450 (now ~y550), Concrete Huts and Fascism before y500,
  kittens at y450 better than now.

**P3. Titanium/gold supply planning (impact: high; effort: 1 session; risk: low).** Treat ships as payback
investments (BACKLOG 2), using marginal titanium per trade d/ds of the formula times trades/year. Count gold
producers too: smelters with Gold Ore, Geodesy for geologists, Mining Drill. Remove maxShips in favour of
payback. This can ship before P1 with its own value rule, then fold into P1.
- Test: `ka.py long --load y300` 3 seeds. Proof: ships >= 150 by y400, titanium income x3, mansions >= 15 by y450
  (now 6-7).

**P4. Complete value function (impact: medium-high; effort: 1 session; risk: low-medium).**
- valueWS covers every resource a job or building makes (iron, coal, gold, titanium, culture, faith, oil), using
  the same worker-second price as costWS (nonJobFactor).
- It also covers happiness: unhappinessRatio (amphitheatre -0.048, broadcast tower -0.75, limited by
  diminishing returns, core.js:219-224), `happiness` effects, and luxuries. Value = d(happiness) x all job output.
- Test: long run plus gate. Proof: amphitheatres, calciners and smelters chosen when they pay; y400 kittens
  >= 84.

**P5. Plan-driven jobs (impact: medium; effort: 1 session; risk: medium, because workers moving around cost
output).** Set job shares from the resource mix the next ~3 planned purchases need (from P1/P2), with the
existing deadband and min-stay. Proof: fewer stalls where a resource caps while another limits; kittens at y400
not worse.

Not proposed: more weight tuning (exhausted); a hand-written opening book (user decision 2026-12-02, binding);
P1 should also improve the opening through better valuation.

## 7. Recommended first step
Build **P1 step A**: a read-only probe `tools/harness/probes/t130.js` that reuses `kgAuto.dbg` (planHousing,
costWS) and adds a titanium-via-zebras rate. Run it on the y300 and y450 saves:
`bash tools/runner/run.sh t130 "python tools/harness/ka.py probe t130 --load y300 --ticks 20"`.
- It changes no behaviour. It needs no gate and no benchmark.
- It tells us with numbers whether ships, Concrete Huts or Fascism is the cheapest route.
- Then do **P3** (small, low risk, likely the largest single gain), then P1 step B and P2.

Open decision for the user: replace the HANDOVER next step (culture storage -> "Fascism by y200") with P1 step A,
or keep culture storage with a new metric (Appeasement + Cultural Exchange by y300).
