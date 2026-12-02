# Changelog

## dev (unreleased) — overnight 2026-12-02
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

Benchmark (fresh, 40k ticks): v0.3.0 stalled at 0 kittens; now 12–13 kittens, 6 huts, first log house, no deaths.
