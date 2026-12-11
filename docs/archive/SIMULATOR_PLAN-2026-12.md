# Archive: docs/SIMULATOR_PLAN.md removed text (moved 2026-12-11, verbatim)

## Original line 1
# Fast simulator plan (BACKLOG 0) — planner 2026-12-11, awaiting user approval

## Original §1 Options considered + §2 Rule inventory (lines 20-63)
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

## Original §6 Speed expectation + §7 Open questions (lines 102-110)
## 6. Speed expectation
Real: ~41 ms per 200 ticks. Jump: ~0.8 ms script + ~0.5 ms jump per step. Average step 200 ticks → ~30x;
20 ticks (Phase 0/1) → ~3x; late game with long waits (step 1000) → ~100x. 500x needs option B.

## 7. Open questions for the user
1. Accept ~10-30x (not 50-500x) in exchange for no rule/script copies?
2. OK to add small sim-only switches to `kittens-auto.js` (EMA time scaling, wake hint), default off so the real game is unchanged?
3. Accept the kill rule in §5 (ranking test fails → decide fix/restrict/drop)?

