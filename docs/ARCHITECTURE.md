# Architecture of kittens-auto.js

One IIFE, loaded once (`window.__kgAutoLoaded`). Settings in localStorage `kgAuto.settings.v2`.
Every cycle (game-time clock) runs the modules in order; each can be toggled in the panel.

## Flow: goal → planner → executor
1. **Observe**: income per resource (`getResourcePerTick`), plus estimated zebra titanium.
2. **Food**: catnip model (fields × season + farmers + other), minimal farmers that keep income > 0;
   sticky emergency mode if stock runs low. Recomputed on events (memoFood).
3. **Planner tiers**: urgent food → goal level (economy slot, path techs, upgrades, policies, religion, ship)
   → support/investments. Reserves protect resources for every reachable goal candidate (`spendable`).
4. **Economy slot**: options ranked by payback in worker-seconds (`costWS` / `valueWS`, `housingPayback`), storage
   cost included; first reachable option wins, fallbacks if blocked.
5. **Jobs**: bottleneck resource of the current goal gets workers; EMA-smoothed weights, minimum stay,
   deadband, upkeep floor, forced jobs for missing sources.
6. **Consumers**: smelters etc. switched on only if their products are wanted and within a budget of wood/minerals.
7. **Trade**: explore, zebras first (titanium), gold kept for zebra trades; hunting for furs/ivory.
8. **Religion/reset**: buy religion upgrades, praise, reset routine (none / religion only / full).

## Debug
`window.kgAuto.dbg.*` exposes planner pieces (bottleneck, economyOptions, candidate, etaFor…). The harness can
`--eval` any expression at the end of a run.
