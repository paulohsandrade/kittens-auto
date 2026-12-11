# Fast simulator plan (BACKLOG 0) — planner 2026-12-11, awaiting user approval

Model = **screening only**. Gate and final benches stay on the real game (DECISIONS).

## 1. Decision in plain words
Keep the real game code and the real `kittens-auto.js`; replace only the **tick loop**.
Today the harness calls `game.tick()` once per tick (0.2 s game time) and the script every 20 ticks.
The simulator instead **jumps**: it computes per-tick rates once, adds `rate × N` to every resource,
handles what happens at the jump boundary, then runs one script cycle. N is chosen so nothing
"interesting" happens inside the jump (a resource fills or empties, a season ends, a kitten arrives…).

The game already ships this idea: `game.time.applyRedshift(days)` (offline progress, `js/time.js:191`)
calls `resPool.fastforward`, `village.fastforward` (kitten arrivals + skills in bulk via
`sim.update(kittensPerTick, times)`), `bld/workshop/space/religion.fastforward`. We reuse those pieces,
but NOT `applyRedshift` as-is, because it has gaps that matter for us (verified in source):
- `resPool.fastforward` skips catnip when its rate is negative (no winter deficit, no starvation) and adds
  only `perTickCached`, not converter consumption (`getResourcePerTickConvertion`: smelters eat wood/minerals).
- `calendar.fastForward` only moves whole years; days/seasons/festivals/daily events are not advanced.

### Options considered
| Option | Work | Drift risk | Speed |
|---|---|---|---|
| A. Fake `game` object (rules rewritten) | months: script uses UI controllers, `getEffect`, prices, unlocks of the whole game | high | best |
| B. Policy port (script rewritten in Python) | every script change ported twice | very high | best (could reach 500x) |
| **C. Real game + jump integrator (chosen)** | one new page script + harness flag | low: all static rules are the game's own | 10-30x (see §5) |

C wins: zero copies of game data or script logic, runs inside the existing Chromium harness, same saves,
seeds, fixtures and runner. Cost: the script cycle (~0.8 ms, measured as 4.9k vs 6.1k ticks/s) becomes the
floor, so 500x is not reachable without B. We accept that.

## 2. Rule inventory (whole game) and triage
**Reused unchanged (game code does it, nothing to model):** all prices and price ratios, effects and caches
(`updateCaches`, `getEffect`), unlocks of techs/upgrades/buildings/jobs, buying through UI controllers,
crafting and craft ratios, trade/explore/hunt/praise outcomes, policies, religion upgrades/ziggurat/RU,
space/time/void buildings, challenges, prestige/reset, storage caps, happiness formula, leader effects.

**Per-tick dynamics the jump must reproduce** (impact on T(130) to ~y600):
| Impact | Rule | Source | How the jump handles it |
|---|---|---|---|
| High | Resource production + converters + caps | `resPool.update`, `calcResourcePerTick`, `getResourcePerTickConvertion`, `resConsHackForResTable` | `rate(withConversion) × N`, clamp to [0, max(value,cap)]; step ends when a cap is hit or an input runs dry |
| High | Seasons/weather change catnip rate | `calendar.tick`, `onNewSeason`, `getWeatherMod` | step never crosses a season; calendar advanced exactly |
| High | Starvation / deaths | `village.update` L430-456 | step ends when catnip reaches 0; then real `village.update()` for 1 tick |
| High | Kitten arrivals, max kittens, job limits | `sim.update(kpt, times)`, `calculateSimMaxKittens`, `getJobLimit` | step ends at next arrival; bulk `sim.update(kpt, N)` |
| High | Kitten skills/exp (production bonus) | `sim.update` L3270+ | bulk via `times=N` (game's own fast-forward path) |
| High | Effect caches after purchases | `updateCaches` | call after every script cycle |
| Med | Happiness, luxury upkeep (furs/ivory/spice) | `updateHappines`, luxury consumption | step ends when a luxury stock hits 0 |
| Med | Festivals (days left), daily events: astro events (starcharts, 300-tick observe window), meteors, unicorns | `calendar.onNewDay` | run real `calendar.tick()` N times (cheap; most return early) |
| Med | Ambassadors culture/spice | `actionAmbassadors(times)` | call with `times=N` |
| Med | Building automation (steamworks), pollution | `bld.fastforward(days)` | call it |
| Med | Workshop automation | `workshop.fastforward(days)` | call it |
| Low | Space, chronoforge/heat, void, paradox, necrocorns, crypto, antimatter, millennium paragon, map/fauna, accelerated time, challenges | `space/religion/time.fastforward`, calendar | call existing fast-forwards; validate only if a run reaches them |

**Script needs (grep of `game.*` in `kittens-auto.js`):** `bld.get/getPrices/buildingsData/getEffect`,
`workshop.getCraft/craft/get/getPrices/upgrades`, `science.get/getPolicy/techs/getPrices`,
`diplomacy.*` (trade volume/costs/standing), `village.happiness/jobs/sim/assignJob/unassignJob/getKittens/maxKittens/huntAll`,
`calendar.season/day/year/ticksPerDay/getWeatherMod`, `getResourcePerTick`, `getEffect`, `getResCraftRatio`,
`resPool.get/resources/energyProd/energyCons`, `religion.praise/faith/getRU`, `ticks`, `ticksPerSecond`,
`ui.*Controller`, `updateCaches`, `getLimitedDR`. With option C all exist for free; the jump must keep
`game.ticks` (script clock `gameNow()`), the calendar and `perTickCached` (`updateResources()`) current.

**Script parts that count cycles, not time** (shim needed, sim-only, default off): job-weight EMA
`prev*0.8 + new*0.2` (L2287) → scale to `alpha = 1-0.8^(N/20)`; waste/idle meters (`state.cycles`, `capped`,
`idleKC`) → weight by N. Everything else already uses `gameNow()`.

## 3. Design of one jump
New file `tools/harness/sim/jump.js` (injected like scenarios) defines `window.__kgJump(maxN)`:
1. `updateResources()`; read rates with conversion for every unlocked resource.
2. N = min of: `maxN`; ticks to season end; per resource ticks to cap (rate>0) or to 0 (rate<0);
   ticks to next kitten (`(1-nextKittenProgress)/kpt`); festival end; observe window open → N = 1 cycle now;
   script hint `kgAuto.state.target.eta` (Phase 4). Floor 20 ticks (today's cadence) unless catnip < 0 soon.
3. Integrate resources (incl. converters); `sim.update(kpt, N)`; `actionAmbassadors(N)`; `updateHappines()`;
   `bld/workshop/space/religion.fastforward(N/10)`; `calendar.tick()` ×N; `game.ticks += N`.
4. If catnip hit 0: one real `game.tick()` (starvation path stays exact).
5. Caller (`RUN_JS` in `kg.py` with `--sim`): loop `jump → kgAuto.cycle() → updateCaches()` until tick target.

## 4. Build order and effort (1 session ≈ one /next chat)
| Phase | Smallest useful slice | Done when | Effort |
|---|---|---|---|
| 0 Spike | `jump.js` with fixed N=20, `kg.py --sim`, `--no-script` | runs y0→y50; prints speed | 1 session |
| 1 Differential test | `ka.py simdiff SAVE`: same save, 1 year, real vs jump(N=20), no script; list every resource >1% off | diff <1% on y100/y300/y600 saves; each miss traced to a rule in §2 and fixed | 1-2 |
| 2 Event jumps | variable N (§3 step 2), EMA/meter shim (sim-only flag), script on | fresh y0→y600 runs; deaths 0; speed ≥10x | 2 |
| 3 Validation + tooling | `ka.py simcheck` (§5), `bench/long --sim` via runner | §5 thresholds pass, report in EXPERIMENTS | 1-2 |
| 4 Optional speed | target-ETA hint, profile `cycle()` cost in sim | ≥30x on y300→y600 | 1-2 |
Total 6-9 sessions (Sonnet; planner only if Phase 1 shows a gap nobody understands).

## 5. Validation (per game phase)
References already on disk: `tools/harness/out/long-*.txt` (per-50y lines: kittens, techs, huts, logH,
mansion, policies, ships, idle%, cap%, milestones `indu/mech/fact/conc/fasc/k130`), saves
`tools/harness/saves/local/long-s1*/y100…y750.txt`, `saves/keep/`, fixtures `saves/local/fix/s<seed>/`.
Method: run the model with the same script version, settings and seeds (1-3) from fresh and from y300/y400
saves; compare per 50-year mark. Real-run noise today: T(130) 570-606 (±~20 y).

"Too far off" (model mean vs real mean, same seeds):
- kittens at y100/y200/y300/y400/y500: within ±8% each;
- T(130) and milestone years (indu, fact, conc, fasc): within ±25 y or ±5%, whichever is larger;
- techs count per mark: within ±2; huts/logH/mansion: within ±15%; deaths: 0 when real is 0;
- **ranking test (the one that matters for screening):** replay 5 past A/B pairs from EXPERIMENTS
  (base vs `firstFactory+storageBoosters`, `planJobs` on/off, `cultureGoalDT` on/off, `chainPlanner` on/off,
  `fullValue` on/off). Pass = same winner in ≥4/5 and no pair where model and real disagree by >20 y.
Fail after Phase 3 fixes → user decides: fix, restrict the model to early game, or drop it.

## 6. Speed expectation
Real: ~41 ms per 200 ticks. Jump: ~0.8 ms script + ~0.5 ms jump per step. Average step 200 ticks → ~30x;
20 ticks (Phase 0/1) → ~3x; late game with long waits (step 1000) → ~100x. 500x needs option B.

## 7. Open questions for the user
1. Accept ~10-30x (not 50-500x) in exchange for no rule/script copies?
2. OK to add small sim-only switches to `kittens-auto.js` (EMA time scaling, wake hint), default off so the real game is unchanged?
3. Accept the kill rule in §5 (ranking test fails → decide fix/restrict/drop)?
