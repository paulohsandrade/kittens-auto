# P3 spec: event-driven integrator (planner 2026-12-22; [M] measured, [E] estimate)

Split: **P3a** reference + self-test (DONE, `tools/core/l2.js`, `ka.py coretest L2`) · **P3b** `tools/core/integrate.js`
passes L2 accuracy · **P3c** speed >=2M ticks/s. Real tick ~300 us [M]; 2M = <=2 ms per game year, borderline [E].

## Cost [M]
`updateCaches` ~350 us, `onNewSeason` ~700 us, `onNewYear` ~3600 us (2x/10x `updateCaches` via `game.upgrade`,
game.js:6096). Stubbed: season ~1 us, year ~25 us, `calcResourcePerTick` ~4 us, `sim.update(0,1000)` 6-27 us.

## Tick order (game.js:4503, 5313)
resPool.update (adds `perTickCached`) -> bld.update (converter `action()`, pollution) -> village.update (starve,
sim, happiness) -> workshop.update (`fastforward`: caps, engineers) -> diplomacy/religion/space/challenges,
cathPollution -> timer. Then calendar.tick, ticks++. Timers phase 0: production at ticks 1,11.., caches 1,6,11..;
new rates apply from the NEXT tick. Daily authocracy upgrade also refreshes caches at ticks 10,20..

## Linear vs step
- Use `res.perTickCached` (excludes `*PerTickCon`; consumption is in `action()` via `getAmtDependsOnStock`).
- Each tick per resource: `v=min(v+p, max(v,cap))`, then converters in building order, then crafts.
  Closed form over n ticks, consumption c: below cap `v0+n(p-c)`; reaches cap `min(v0+n(p-c), cap-c)`;
  above cap `v0-n*c`. Values <1e-10 -> 0; per-tick adds 0 when `calendar.day<0`.
- Steps: skill bonus (village.js:1292), happiness (village.js:970), pollution level (buildings.js:2943),
  floor(compendium*10), floor(manuscript). Smooth drift: pollution -> catnip via log(P) (buildings.js:2724):
  average catnip income at segment ends; do not refresh per drift.

## Integrator
`integrate(game, nTicks, {shadow})`:
1. Once per refresh, trace converters: wrap `getAmtDependsOnStock` to record (from, amt), change nothing, run `action()`s.
2. Next event = min(season/year, festival end, end tick, kitten arrival (village.js:3228), next skill threshold,
   luxury hits 0, converter input 0/recovers, catnip ~0, oil/uranium/thorium out, steamworks trigger,
   pollution level or P drift >1%, engineer progress 1, corruption 1, planet routeDays).
3. Jump closed form; if a resource crosses cap/zero, step it (and converter-linked ones) tick by tick.
4. Bulk `sim.update(kpt,n)`, integer days (relicPerDay, festivalDays, diplomacy).
5. Partial refresh by cause: season=catnip; skill=production+job res; kitten/festival/luxury=happiness+production+
   job res+catnip; year/building/policy=full `updateCaches`.
6. During onNewSeason/Year replace `updateCaches` with a counter, refresh once at end (restore in `finally`).
7. `shadow:true`: after each partial refresh also run the real path, assert same perTickCached/maxValue.
8. Fallback to real `game.tick()` (count `realTicks`): starvation, acceleration, heat>0, challenge, day<0,
   entangler/aiCore, oscillating converter.

## Pass rules (P3b)
`|a-b|/max(|b|,1e-3)` every resource: <=1e-6 at tick 10, <=1e-3 at tick 4000; also kittens, deaths, date,
pollution. `realTicks` = 0 on the 24 states. Fresh process per state and side (one unexplained first-run leak).
Extra L2x from s1y300 (24 states miss these paths): +5 maxKittens room, festivalDays=50, engineers on a craft,
converter input near 0, catnip near 0 in winter. Never loosen tolerance; stop after 2 failed fix chats.
Speed (P3c): 24 states x 10 years after warm-up. If short, make effect sums in `updateCaches` incremental
(~210 of 350 us). If speed stays 1-2M, ask the owner whether to accept.

Unchecked in source: `village.map.update`, `getCorruptionEffects`, pactsManager daily code.
