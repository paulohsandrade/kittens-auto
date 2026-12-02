# Changelog

## 0.7.0 — 2026-12-02 (morning, user idea)
- Switchable consumers (smelters, and any building with upkeep + automatic products): run only as many as goals
  need. Off when no goal needs the products (iron/gold/coal/titanium, incl. via plates/steel) or they are full;
  while goals need wood/minerals, they may burn at most `consumerBudget` (50%) of that income.
- Smelters no longer built by habit (support/spare lists); only via production investment when a goal lacks iron.
  Producer/investment logic now recognizes automatic producers (PerTickAutoprod), not only base producers.
- Bench: fresh 4 seeds 25.2 (unchanged); from y150 +50y: 49.5 (0.6.0: 44.5, 0.5.0: 40), happiness 1.27.

## 0.6.0 — 2026-12-02 (morning)
- Housing upgrades valued by plan savings: re-plans the path to the goal with the upgrade's price ratio (game's
  diminishing returns included), gain = production-seconds saved − upgrade cost. Paying ones get top priority,
  and upgrades that unlock them inherit it (Reinforced Warehouses → Ironwood: ~198M s saved on the y150 save).
- Upkeep floor also catches empty stocks (consumers silently stop at 0): workers = building upkeep / worker output.
- Research share only while science has room (11 scholars were idle at a full science cap at year 200).
- Waste meter (`kgAuto.state.capped`), bench `--load`, saves y200.
- Bench: fresh 200k 4 seeds 25.0 (0.5.0: 24.8); from y150 +50y: 44.5 (0.5.0: 40), happiness 1.15.

- Trade module: explorers (1000 catpower reserved while races remain; one hunter kept for it), trades when goals
  need what a race sells (incl. crafted inputs) or the race's wanted resource would overflow; spare resources only.
- Hunting uses only spare catpower (huntFraction).
- Tuning sweep tool: tools/harness/variants/sweep.json. Findings in NOTES ("Tuning sweep").
- Result: fresh run meets only sharks by year 50 (catpower cap < 1000 until mid-game); from y100 save +50y:
  lizards met, 3 trades (gold-limited: 15/trade, income ~0.004/tick), 37 kittens (≈ 0.5.0).

## 0.5.0 — 2026-12-02 (overnight)
- Stage 3: religion upgrades as goal targets (user's order; Stained Glass/Basilica off unless toggled), praise saves
  faith for the next visible upgrade, Transcend → Adore → Praise routine (keeps praise bonus ≥ 10% after
  transcending), reset modes none (default) / religion only / full (backup to localStorage "kgAuto.backup" + reset),
  reset conditions (kittens ≥ 130, Apocrypha, full housing), "Prepare reset" button.
- Production investment: for far goals, buy a producer of the bottleneck resource if it brings the goal closer
  (never one that consumes the goal's own inputs).
- Crafted ETAs/crafting in batches (only one unit must fit in storage); craft toward every goal candidate with spare inputs.
- Support buildings can't take scarce resources a goal is saving; policy bought as target ignores its own reservation.
- Upkeep worker floor (wood/minerals net ≥ 0); planner rates floored at 2 workers' output.
- Harness: --save-out / --load (saves in tools/harness/saves), scenario religion-rich.
- Bench (fresh, 200k, 3 seeds): 25.7 kittens (0.4.0: 26). From the year-100 save, +50 years: policies tradition,
  monarchy, diplomacy, clearCutting; Theology researched; happiness up to 0.97; 0 deaths.

## (older dev notes)
- Policies module + policy plan (auto/off), reasoned for run 1 (see NOTES "Policy plan"); policies are goal-level targets.
- Producer substitution: a goal whose resource has no income gets a producer building (non-circular, soonest)
  and/or forced workers (e.g. Tradition → culture → amphitheatre → parchment → furs → 2 hunters).
- Craft toward the target (`craftFor`): exactly the missing crafted items when inputs are in stock.
- Hunting counts as fur/ivory income; hunts when a goal needs furs; staged-building effects read correctly.
- Debug hook `kgAuto.dbg` (planner internals).
- 200k ticks: 24 kittens (seed noise vs 0.4.0's 26). 400k ticks (year 100): 34 kittens, 2 policies, 0 deaths.
  Open issue: minerals at 0 while wood piles up at year 100 (log houses need both).

## 0.4.0 — 2026-12-02 (overnight)
- Headless harness on the real game source (`tools/harness`), benchmark and ledger tools.
- Game-time clock (throttles work in fast-forward / background tabs); `window.kgAuto` debug hook; `KGA_MANUAL` mode.
- Bootstrap phase: gather + fields by payback + refine catnip → wood until woodcutters out-produce refining.
- Forecast cached and recomputed only on events; per-cycle safety net bounded by farmer cap + hysteresis.
- Steady-state food model for housing; food buildings scored by shortfall reduction (barns included).
- Research path techs and workshop upgrades are goal-level targets; research share of workers.
- Upkeep rule (no buildings that eat > half a resource's income); generic storage lookup (libraries for science…).
- Focused worker boosts (target ×6, other goal candidates ×1); reserves for all goal candidates.
- Refine catnip beyond the coming winter's reserve whenever the target needs wood.
- Spending ledger (`kgAuto.state.spent`).
- Fixed: refine rounding stall; empty housing plan with no woodcutters; farmer ratchet; NaN job sort.

- Luxury hunters (only when keeping furs in stock needs ≤ 12% of kittens as hunters).
- Upgrades weighted by value (housing price cuts ×3; job/hunting/storage/craft multipliers ×2).
- Run-1 research path trimmed to the housing/production chain (Construction … Architecture).
- Sticky food emergency + no same-pass job swaps (much less worker churn).
- Harness: deterministic randomness (`--seed`), `bench.py --seeds N` averages.

Benchmark (fresh, 200k ticks ≈ 11 h real, 2 seeds): 26 kittens, 12 log houses, 14 techs, 0 deaths.
Benchmark (fresh, 40k ticks): v0.3.0 stalled at 0 kittens; now 12–13 kittens, 6 huts, first log house, no deaths.
