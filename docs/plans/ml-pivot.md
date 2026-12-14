# Plan: learned priority weights (CMA-ES)

Summary: the bot keeps food, death avoidance and execution; learning only picks the next goal
(score = sum of weight x feature). Full neural RL rejected for now (needs 10k-100k games; PC does ~300-600 per night).
Replaces the previous BACKLOG queue (user, 2026-12-14).

## Phase 0 - cheap test (1-2 Sonnet sessions + 1 night)
- ~30 priority weights in the planner (bonus per building/research type and per feature: time cost,
  production gain, housing, unlocks, current bottleneck). All weights neutral = current behaviour (check this first).
- Replace the random search in `ka.py tune --t130` with CMA-ES (`cma` library, approved).
- Night runs only (`--until 07:00`); save state every generation and resume next night (up to 3 nights).
- First measure noise: baseline spread across unseen seeds. Success bar is decided from that, not fixed at
  30 y: the gain must clearly beat the noise on unseen seeds AND hold on the real runner, 0 deaths.
  Show the user gain vs noise; the user decides whether it is worth it.
- No gain: the limit is missing mechanics (festivals, Drama, build order) -> plateau diagnosis y100-300.

## Phase 1 - only if Phase 0 gains
Richer features in the linear score (2-3 sessions, 2-3 nights). Retrain one night per new reset type.

## Phase 2 - only if stuck with >100 y still to gain
Masked PPO, warm-started by imitating the script (needs PyTorch: ask first).

## Facts (2026-12-14)
T(130) from zero ~630 y (sim, 6 seeds); user's casual run 325-430 y (no saves or notes).
Sim ~10x real, ~5% error. PC: i5-10400F, 32 GB, RTX 3050; used by the user during the day.
