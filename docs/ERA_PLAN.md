# Era plan: why we stall short of 130 kittens (analysis 2026-12-10)

Sources: 0.9.5 long run (tools/harness/out/long-1205-081941.txt, y300 save, seeds 1-3), 2026-12-05
probes, EXPERIMENTS.md; game facts as file:line in `../nuclear-unicorn/kittensgame`. 1 year = 4000 ticks = 800 s.

## 1. Summary
- Kittens = housing: huts (2 each, price x2.5), log houses (1, x1.15), mansions (1, x1.15) (buildings.js:485-560).
  y550: 16 huts + 53 log houses + 15 mansions = 100. Log house #54 costs ~329k wood + 411k minerals; 17 more ~21M
  wood + 27M minerals. The last 30 need **mansions, Concrete Huts, Fascism**, i.e. **titanium** plus
  Industrialization -> Mechanization (section 4). The optimizer cannot plan this (section 5).
- **Flag (HANDOVER next step):** "Fascism adopted by y200" is impossible. Fascism unlocks only after a factory
  (science.js:1061-1063); the factory needs Mechanization (science.js:412-421) and 2000 titanium + 2500 plates +
  15 concrete (buildings.js:1538-1544); we reach Mechanization ~y550. Culture storage still helps Cultural Exchange
  (4k culture) and Zebra Appeasement (5k culture, ~+22% zebra titanium), but its metric must change (user's call).

## 2. Eras (from science.js and buildings.js)

| Era | Ours (0.9.5) | Housing gained | Limits growth | Unlock to the next era |
|---|---|---|---|---|
| E0 Bootstrap | y0-3 | first huts | catnip, then wood (wood refined from catnip) | Calendar 30 -> Agriculture 100 (farmers, barns) |
| E1 Huts | y3-~15, ~15 kittens | huts (hut #7 = 1220 wood) | wood; happiness -2%/kitten above 5 (village.js:931-936) | Mining 500 (mines, workshop), Animal 500 -> Construction 1300 sci (log houses, lumber mills, warehouses) |
| E2 Log houses | y15-~150, 33 at y50, 54 at y100 | log houses 200 wood + 250 min x1.15 | wood/mineral income, storage (barn/warehouse), food (aqueducts), happiness (amphitheatres, Writing 3600) | Writing -> Philosophy 9.5k -> Theology 20k + 35 manuscripts |
| E3 Paper chain | ~y60-250, 70 at y200 | log houses slow down (43 at y200), Ironwood huts | science storage; culture and furs -> parchment -> manuscripts -> compendiums | Astronomy 28k+65 man -> Navigation 35k+100 man (ships, zebras) -> Architecture 42k+10 compendiums (mansions) |
| E4 Mansions/titanium | ~y200-450, 74 at y300, 81 at y400 | mansions 25 Ti + 185 slab + 75 steel x1.15 | **titanium** (zebras: gold, ships), steel (iron+coal), science storage for Electricity 75k+85 comp / Industrialization 100k+25 blueprints | Industrialization -> Mechanization 115k+45 blueprints (factory, concrete) |
| E5 Industrial | y450+, 90 at y450, 100 at y550 | Concrete Huts (hut ratio -0.3), Fascism (log houses -50%), more mansions | titanium (factory 2000, Concrete Huts 3000), 15k culture storage for Fascism | 130 kittens: about 15 more mansions + 4 huts + Fascism |

Hut price ratio: base 2.5; Ironwood -0.5, Concrete Huts -0.3 (workshop.js:597-622), each through getLimitedDR
(game.js:2726, linear up to 1.125): 2.5 -> 2.0 -> 1.7. At 1.7, huts #17-20 cost 24k, 41k, 70k, 119k wood:
**+8 kittens for ~254k wood**. At 2.0, hut #17 alone costs 328k. Space stations (space.js:309-315): too far for run 1.

## 3. Script right/wrong by era
- **E0-E1.** Right: food model, no deaths, y50 33.25. Wrong: food over-built (y50: 58 fields +
  29 aqueducts, catnip capped); libraries took 2.7x the wood of huts in years 0-10 (EXPERIMENTS "Opening diagnosis").
- **E2.** Right: payback ranking in worker-seconds. Wrong: valueWS counts only wood, minerals, science, catnip
  (kittens-auto.js:716), not iron, coal, gold, titanium, culture, faith or **happiness**.
- **E3.** Right: storage resolver, compendium cap credit, craft-toward (techs 19 -> 25 at y200-y300). Wrong: only
  ~3-5 techs y200-y400 (fixed techPath, each tech (ETA+5)/3).
- **E4.** Wrong: ships stop at 62 (maxShips 60), 4.9k starcharts idle; gold went to temples until nonJobShare.
  y400 mansion ETA 32.5k s (~40 years). Mansions 5 at y400, 15 at y550. Calciners, oil wells never built.
- **E5.** Wrong: Fascism seen as a culture buy; Concrete Huts (+8 kittens) a plain upgrade (weight 3x6).

## 4. Why we are short of 130 kittens (binding constraints)
1. **Housing route.** Log houses exhausted: 43 at y200, 53 at y550, each +15%. Huts frozen at 15-16 from y200 to
   y550 (Concrete Huts never reached). Every kitten after ~90 needs titanium.
2. **Titanium/gold supply.** Ti only from zebra trades (15 gold + 50 slabs + 50 catpower
   each). Expected Ti per trade = (1.5+0.03s)(0.15+0.0035s), s = ships: ~1.2 at 62 ships, 4.0 at 150, 8.8 at 243 (diplomacy.js:965-970). The next 15 mansions need 9.7k Ti, 72k slabs, 29k steel. At 62
   ships: ~7.9k trades = 118k gold = ~670 years at 0.22 gold/s; at 243 ships ~94 years. Mansion #20 (409 Ti) alone ~28 years of gold.
   **Ships are the biggest lever, gold the next limit** (Geodesy geologists +0.0008 gold/tick each, village.js:120-122; smelters with Gold
   Ore +0.001, buildings.js:1094).
3. **Late industrial techs.** Industrialization ~y450, Mechanization ~y550 gate factory -> Fascism, concrete ->
   Concrete Huts, Titanium Warehouses; the y200-y400 plateau (70 -> 81) is the wait.
4. **The optimizer is blind to this** (section 5); sweep and night tuner gave no gains beyond noise (EXPERIMENTS
   "Tuning sweep", "Night tuner").

## 5. How the optimizer fails (structure, not weights)
- **One-purchase horizon:** chooseTarget (kittens-auto.js:1300) sorts one candidate per type by (ETA+5)/weight;
  ETA = time until affordable, not time saved toward 130.
- **Hand weights** (housing 8, tech 3, upgrade 3 x {0.5..6} via upgradeValue:996, policy 3) ignore unlocks.
- **planHousing (592)** totalSecs (time of all housing to 130) values only hut/log-house price upgrades
  (housingGain:970); titanium at current income, no ship model, no future unlocks.
- **investCandidate** only feeds the current target's bottleneck, only when it is >900 s away.
- **No chain cost** ("unlock X" = prerequisites + crafted inputs + storage); techPath hand-written.
- **Reserves for every goal** (cycle, kittens-auto.js:~2028) may starve near goals (hypothesis, unproven).
- **Jobs follow the bottleneck**: 33 hunters of 82 kittens at y400 (probe-goals-1205-080903).

## 6. Structural proposals (ranked by impact vs effort/risk)

**P1. Time-to-130 estimator as common currency (impact very high; 2-3 sessions; risk medium).** Generalise
planHousing into `timeTo130(mod)`: cheapest hut/log-house/mansion mix to 130; resources at *projected* income
(titanium = zebra trades limited by gold, slabs, ships; steel/slabs from inputs); future price cuts (Concrete Huts,
Fascism) once reachable. Action value = `T(now) - (own cost time + T(after action))`; `mod` = the action's effects
(ratios, storage, happiness, ships, unlocks). Replaces non-housing hand weights.
- Step A (read-only): `probes/t130.js` prints T(now), housing mix, binding resource, top 10 actions by delta-T on
  the y300 / long-s2 y450 saves. Done when ships, Mechanization, Concrete Huts rank near the top.
- Step B: rank goal candidates by delta-T (setting `valueMode: 't130'`, default off).
- Test: `ka.py long --load y300 --seeds 1 2 3` on vs off. Proof: y450 kittens >= 95 (now 88-90), y550 >= 110
  (now 100), 0 deaths. Then `ka.py gate` (fresh y50 must stay >= 32.5).

**P2. Milestone chain planner replacing techPath (impact high; 1-2 sessions; risk medium).** Milestones:
Construction, Writing, Navigation + first ship, Architecture, Industrialization, Mechanization -> factory ->
Fascism, Concrete Huts. Per milestone, chain = prerequisite techs (science.js `unlocks.tech`), crafted inputs
(manuscripts, compendiums, blueprints), storage, time. Research the next step of the best delta-T (P1) per chain
time; techPath as fallback.
- Test: long run from y300. Proof: Mechanization before y450 (now ~y550), Concrete Huts and Fascism before y500,
  y450 kittens better than now.

**P3. Titanium/gold supply planning (impact high; 1 session; risk low).** Ships as payback investments (BACKLOG 2):
marginal Ti per trade (d/ds of the formula) x trades/year. Count gold producers (Gold Ore smelters, Geodesy
geologists, Mining Drill). Replace maxShips with payback. Can precede P1.
- Test: `ka.py long --load y300` 3 seeds. Proof: ships >= 150 by y400, titanium income x3, mansions >= 15 by y450
  (now 6-7).

**P4. Complete value function (impact medium-high; 1 session; risk low-medium).** valueWS covers every resource
made (iron, coal, gold, titanium, culture, faith, oil) at the costWS worker-second price (nonJobFactor), plus
happiness: unhappinessRatio (amphitheatre -0.048, broadcast tower -0.75, diminishing returns, core.js:219-224),
`happiness` effects, luxuries; value = d(happiness) x all job output.
- Test: long run plus gate. Proof: amphitheatres, calciners, smelters chosen when they pay; y400 kittens >= 84.

**P5. Plan-driven jobs (impact medium; 1 session; risk medium: moving workers costs output).** Job shares from the
resource mix of the next ~3 planned purchases (P1/P2), keeping deadband and min-stay. Proof: fewer cap-while-limited
stalls; y400 kittens not worse.

Not proposed: more weight tuning (exhausted); a hand-written opening book (user decision 2026-12-02, binding).

## 7. Recommended first step
**P1 step A**: probe `tools/harness/probes/t130.js` reusing `kgAuto.dbg` (planHousing, costWS) plus a
titanium-via-zebras rate, on the y300 and y450 saves:
`bash tools/runner/run.sh t130 "python tools/harness/ka.py probe t130 --load y300 --ticks 20"`.
No behaviour change or gate. Then **P3** (likely largest gain), then P1 step B, P2.

2026-12-10: next step set to P1 step A; culture storage parked (alt. metric: Appeasement + Cultural Exchange by y300).

Full original text: docs/archive/ERA_PLAN-2026-12-10-full.md

## 8. P2 design (planner, 2026-12-10; not built yet)
**Facts (game source).** Electricity -> Industrialization (100k sci, 25 blueprints) -> Mechanization (115k sci,
45 bp; unlocks factory, concrete craft, upgrade strenghtenBuild). Factory = 2000 Ti + 2500 plate + 15 concrete.
Fascism policy = 15000 culture; unlocked by Monarchy, usable only once factory val > 0 (science.js:1049-1063);
blocks liberalism/communism. strenghtenBuild (100k sci, 50 concrete) unlocks Concrete Huts (3000 Ti, 125k sci,
45 concrete). Concrete = 2500 slab + 25 steel, so the two chains need 110 concrete = 275k slabs before craft ratio.
**Why it is late now.** In t130 mode each tech is rescored alone: Industrialization or Mechanization alone has
dT <= 0 (no effect on housing), so they sink; only the whole chain pays (probe y450: Concrete Huts chain -54 y,
Fascism chain -34 y). Nothing ever builds the first factory, so Fascism can never unlock.

**Data.** New setting `milestones` (ordered list, data only):
`[{id:'fascism', goal:{type:'pol',name:'fascism'}, also:[{type:'bld',name:'factory',n:1}]},
  {id:'concreteHuts', goal:{type:'upg',name:'concreteHuts'}}]` (Mechanization is a shared step of both).
Chain = missing steps, built live from game data like probes/t130.js (`techBy`/`upgBy` maps from `unlocks`,
recursive `techChain`/`upgChain`), plus `also` steps placed after the tech that unlocks them, goal last.
Steps: `{type:'tech'|'upg'|'bld'|'pol', name}`. Done = goal researched; skipped if blocked by a bought policy.

**Choosing the next step** (new `milestoneCandidate()`, only when `chainPlanner` on AND `t130On()`; before 40
kittens the opening stays on techPath, so the y50 gate is untouched):
1. For each open milestone: chain dT = `T130.delta` of the WHOLE chain (cost = sum of all step prices, effect =
   all steps applied, same apply/undo as today). Cached per milestone for t130EveryDays (key `chain:<id>`).
2. Best milestone = highest chain dT; skip if dT < -`chainSlackYears` (default 0 = must pay before 130).
3. Next step = first step whose item is unlocked and affordable in storage terms (as techCandidate does).
4. Emit ONE tier-2 candidate with the step's own kind (tech/upgrade/policy; factory via `candidate('invest'...)`
   path used for buildings), prices of that step only, `chainKey` + `why: 'milestone fascism 2/4'`.
5. `T130.rescore`: if `c.chainKey` is set use the cached chain dT instead of the step's own dT, and divide by the
   number of steps left (dT per step, so a 1-step chain is not outranked by a 5-step one with equal dT).
**Interaction.** techCandidate keeps the techPath fallback but skips names that are steps of an open chain;
policyCandidate skips 'fascism' while the planner owns it (no double candidates). storageFor gets
`isTech = true` for chain steps (science cap 115k/125k needs the same storage budget techs get). Crafted inputs
(blueprints, concrete, plates) flow through goalNeeds/craftTowardGoals as for any goal.

**Functions that change** (kittens-auto.js): DEFAULTS (`chainPlanner: false`, `milestones`, `chainSlackYears: 0`);
new `chainSteps(m)` + `milestoneCandidate()` near techCandidate (~:1593); T130: `chainOf(c)` returns `c.chain`
when present, `delta()` cache key uses `c.chainKey`, `rescore()` per-step rule; techCandidate/policyCandidate
dedupe; chooseTarget pushes `milestoneCandidate()` after tc; storageFor flag (~:1700, :1708). No change to
jobs, ships (shipInvest stays off), economy slot.

**Bench (A/B, PC runner).** 1) `ka.py long --load y300 --seeds 1 2 3 --segments 3 --ticks 200000 --tag _p2`
(chainPlanner on) vs `--tag _p2base` (off): log per seed the year of Mechanization, factory, Fascism, Concrete
Huts + kittens y400/y450. 2) If y450 >= _p2base and milestones met: fresh `ka.py long --seeds 1 2 3 --segments 6
--tag _p2fresh`. Targets: Mechanization < y450, Concrete Huts + Fascism < y500 (all 3 seeds); kittens y400 >= 91.3,
y500 >= 106.3; 0 deaths. Then gate; default on only after the user agrees.

**Risks.** (a) Chain dT may stay negative until ships raise Ti/trade (probe y300: -1186 y), starting the chain
too late for y450 -> knob `chainSlackYears` (try 5-10) before inventing new rules. (b) 110 concrete is a large
minerals/slab sink competing with mansions; the T model counts it, but craft ratio is optimistic -> watch
mansions y450. (c) 15000 culture for Fascism may exceed the culture cap (culture storage item dropped): check
`resPool.get('culture').maxValue` at y400 in the _p2base saves first; if short, the chain stalls on storage.
(d) chain delta is ~1 extra plan() per milestone per 20 days: cheap. (e) factory has no resource upkeep (+5% craft
ratio, uses energy and makes pollution, buildings.js:1538-1575): one is enough; leave further factories to t130.

**P2b (2026-12-10, user option b):** storage as chain goals - design in docs/plans/p2b-storage.md.
