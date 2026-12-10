# Era plan: why we stall short of 130 kittens (analysis 2026-12-10)

Sources: 0.9.5 long run (tools/harness/out/long-1205-081941.txt, y300 save, seeds 1-3), 2026-12-05 probes,
EXPERIMENTS.md; game facts as file:line in `../nuclear-unicorn/kittensgame`. 1 year = 4000 ticks = 800 s.
Full detail (era table notes, per-era script review, full P1-P5 and P2 design text):
docs/archive/ERA_PLAN-2026-12-10-p2.md (and older docs/archive/ERA_PLAN-2026-12-10-full.md).

## 1. Summary
- Kittens = housing: huts (2 each, price x2.5), log houses (1, x1.15), mansions (1, x1.15) (buildings.js:485-560).
  y550: 16 huts + 53 log houses + 15 mansions = 100. The last 30 need **mansions, Concrete Huts, Fascism**, i.e.
  **titanium** plus Industrialization -> Mechanization. The optimizer cannot plan this (section 5).
- **Flag:** "Fascism adopted by y200" is impossible. Fascism unlocks only after a factory (science.js:1061-1063);
  the factory needs Mechanization (science.js:412-421) and 2000 titanium + 2500 plates + 15 concrete
  (buildings.js:1538-1544); we reach Mechanization ~y550. Culture storage still helps Cultural Exchange (4k
  culture) and Zebra Appeasement (5k culture, ~+22% zebra titanium), but its metric must change (user's call).

## 2. Eras (ours, 0.9.5)
| Era | Years / kittens | Limits growth | Unlock to next |
|---|---|---|---|
| E0 Bootstrap | y0-3 | catnip, then wood | Calendar 30 -> Agriculture 100 |
| E1 Huts | y3-~15, ~15 | wood; happiness -2%/kitten above 5 (village.js:931-936) | Mining 500, Animal 500 -> Construction 1300 |
| E2 Log houses | y15-~150; 33 y50, 54 y100 | wood/minerals, storage, food, happiness | Writing -> Philosophy 9.5k -> Theology 20k + 35 manuscripts |
| E3 Paper chain | ~y60-250; 70 y200 | science storage; culture/furs -> manuscripts -> compendiums | Astronomy -> Navigation 35k+100 man -> Architecture 42k+10 comp (mansions) |
| E4 Mansions/Ti | ~y200-450; 74 y300, 81 y400 | **titanium** (zebras: gold, ships), steel, science storage | Electricity 75k+85 comp, Industrialization 100k+25 bp -> Mechanization 115k+45 bp |
| E5 Industrial | y450+; 90 y450, 100 y550 | titanium (factory 2000, Concrete Huts 3000), 15k culture for Fascism | 130: ~15 more mansions + 4 huts + Fascism |

Hut ratio 2.5; Ironwood -0.5, Concrete Huts -0.3 (workshop.js:597-622) via getLimitedDR (game.js:2726): 2.5 ->
2.0 -> 1.7. At 1.7 huts #17-20 = **+8 kittens for ~254k wood**; at 2.0 hut #17 alone costs 328k.

## 3-5. Why we are short (binding constraints and optimizer failures)
1. **Housing route.** Log houses exhausted (43 y200, 53 y550); huts frozen at 15-16 y200-y550. Every kitten after
   ~90 needs titanium.
2. **Titanium/gold.** Ti only from zebra trades (15 gold + 50 slabs + 50 catpower). Ti per trade =
   (1.5+0.03s)(0.15+0.0035s), s = ships: ~1.2 at 62 ships, 4.0 at 150, 8.8 at 243 (diplomacy.js:965-970). Next 15
   mansions = 9.7k Ti: ~670 years of gold at 62 ships, ~94 at 243. **Ships are the biggest lever, gold next**
   (Geodesy geologists +0.0008 gold/tick, village.js:120-122; Gold Ore smelters +0.001, buildings.js:1094).
3. **Late techs.** Industrialization ~y450, Mechanization ~y550 gate factory -> Fascism, concrete -> Concrete Huts.
4. **Optimizer is blind:** one-purchase horizon (chooseTarget, kittens-auto.js:1300, (ETA+5)/weight); hand weights
   ignore unlocks; planHousing (592) values only hut/log-house upgrades; no chain cost, techPath hand-written; valueWS
   (716) counts only wood/minerals/science/catnip; ships capped (maxShips 60); jobs follow the bottleneck. Weight
   tuning gave nothing beyond noise (EXPERIMENTS "Tuning sweep", "Night tuner").

## 6. Structural proposals (ranked)
- **P1. Time-to-130 estimator** (`timeTo130(mod)`, value = T(now) - (own cost time + T(after))). Step A read-only
  probe `probes/t130.js`; step B `valueMode: 't130'` (default off). Proof: y450 >= 95, y550 >= 110, 0 deaths, gate.
- **P2. Milestone chain planner** replacing techPath (section 8). Proof: Mechanization < y450, Concrete Huts and
  Fascism < y500.
- **P3. Titanium/gold supply:** ships as payback investments, count gold producers, replace maxShips. Proof: ships
  >= 150 by y400, Ti income x3, mansions >= 15 by y450.
- **P4. Complete value function:** all resources + happiness in valueWS. Proof: y400 >= 84.
- **P5. Plan-driven jobs** from the next ~3 planned purchases. Proof: y400 not worse.

Not proposed: more weight tuning (exhausted); a hand-written opening book (user decision 2026-12-02, binding).

## 7. Order
P1 step A (`bash tools/runner/run.sh t130 "python tools/harness/ka.py probe t130 --load y300 --ticks 20"`), then
P3, P1 step B, P2. 2026-12-10: next step set to P1 step A; culture storage parked (alt. metric: Appeasement +
Cultural Exchange by y300).

## 8. P2 design (planner, 2026-12-10)
**Facts.** Electricity -> Industrialization (100k sci, 25 bp) -> Mechanization (115k sci, 45 bp; factory, concrete,
strenghtenBuild). Factory = 2000 Ti + 2500 plate + 15 concrete. Fascism = 15000 culture; unlocked by Monarchy,
usable only once factory val > 0 (science.js:1049-1063); blocks liberalism/communism. strenghtenBuild (100k sci, 50
concrete) -> Concrete Huts (3000 Ti, 125k sci, 45 concrete). Concrete = 2500 slab + 25 steel: 110 concrete = 275k
slabs. **Why late:** t130 rescores each tech alone (dT <= 0); only the whole chain pays (probe y450: Concrete Huts
chain -54 y, Fascism -34 y); nothing builds the first factory, so Fascism never unlocks.

**Data.** Setting `milestones`:
`[{id:'fascism', goal:{type:'pol',name:'fascism'}, also:[{type:'bld',name:'factory',n:1}]},
  {id:'concreteHuts', goal:{type:'upg',name:'concreteHuts'}}]`. Chain = missing steps built live from game data
(`techChain`/`upgChain` as in probes/t130.js), `also` steps after their unlocking tech, goal last. Done = goal
researched; skipped if blocked by a bought policy.

**Choosing** (`milestoneCandidate()`, only with `chainPlanner` on AND `t130On()`; under 40 kittens techPath stays,
y50 gate untouched): chain dT = `T130.delta` of the WHOLE chain, cached per t130EveryDays (key `chain:<id>`); best
milestone = highest dT, skip if dT < -`chainSlackYears` (default 0); emit ONE tier-2 candidate for the first
unlocked, storage-affordable step, with `chainKey` and `why`; `T130.rescore` uses chain dT / steps left.
techCandidate/policyCandidate skip chain steps and 'fascism' (no doubles); storageFor treats chain steps as techs.
DEFAULTS: `chainPlanner: false`, `milestones`, `chainSlackYears: 0`. No change to jobs, ships, economy slot.

**Bench.** `ka.py long --load y300 --seeds 1 2 3 --segments 3 --ticks 200000 --tag _p2` vs `--tag _p2base`; then
fresh `--segments 6 --tag _p2fresh`. Targets: Mechanization < y450, Concrete Huts + Fascism < y500 (all seeds);
kittens y400 >= 91.3, y500 >= 106.3; 0 deaths. Then gate; default on only after the user agrees.
**Risks:** chain dT negative until ships raise Ti (knob `chainSlackYears` 5-10); 110 concrete competes with
mansions; 15000 culture may exceed the culture cap (check `resPool.get('culture').maxValue` at y400); one factory
is enough.

**P2b (2026-12-10, user option b):** storage as chain goals - design in docs/plans/p2b-storage.md.
