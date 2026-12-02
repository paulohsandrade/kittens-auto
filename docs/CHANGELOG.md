# Changelog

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
