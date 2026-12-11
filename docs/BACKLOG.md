# Backlog

Top = next. Each item: what, why, metric. Finished items → CHANGELOG.md; old details and history →
docs/archive/BACKLOG-2026-12.md. Questions for the user go under "Open questions".

## Priority by impact (user decision 2026-12-10) — top = next
Goal: shortest total time to 130 kittens, T(130) (user 2026-12-10). Ordered by expected T(130) gain per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Old "Now"
numbers in brackets (details in the archive).
1. **P5 — plan-driven jobs.** Probe: fixed jobs make T(130) ~6x worse than free jobs, so job choice matters.
   Proof: fewer cap/limit stalls, y400 kittens not worse. Tried 2026-12-11 (`planJobs`, off): idle 14%->4.5% but
   T(130) +21 y worse (EXPERIMENTS "P5 planJobs"). Needs a different idea before retrying.
2. **P4 — full value function** (all resources + happiness). Proof: y400 kittens >= 84. Plan: `docs/plans/p4-full-value.md`. Built as `fullValue` (off), 2026-12-11: 3 variants T(130) 587/589/587 vs 584 base, not better; needs a new idea.
3. **Opening book (early speed)** [Now 1]. y50 33 kittens; settings sweep is exhausted, needs structural changes
   (e.g. earlier Construction/lumber mills, wood upgrades sooner). Metric: gate `fresh` (y50 kittens), years to
   50 kittens. Happiness ~0.57 at y50 is accepted (DECISIONS).
4. **Night tuner runs** [Now 0b]. Tune settings after the structural changes above land (tuning first would be
   wasted). Tuner built: `ka.py tune --hours N | --until HH:MM` (rules in DECISIONS; design in the archive).
   Mode 3 (opening book) not built.
5. **Culture storage** [Now 4] — ziggurats + Basilica exist as `storageBoosters` (ON since 0.10.4); remaining:
   culture cap ~5.5k vs Fascism 15k. Metric: Fascism year earlier, T(130) not worse.
   Tried 2026-12-11 (`cultureGoalDT`, off): T(130) +24 y worse; earlier Fascism alone doesn't pay.
6. **Gold: Geodesy/geologists, calciners** [Now 3]. Geologists make gold after Geodesy (village.js ~120); oil
   wells/calciners never built (valueWS counts only wood/minerals/science/catnip). Metric: Geodesy reached,
   zebra trades/year.

Done (details in CHANGELOG/EXPERIMENTS): P3 ti/gold (`shipInvest` off), P1 A+B (t130 mode on), praise while
blocked, tooling speed, P2/P2b/3b/3c (`chainPlanner`, `storageBoosters`, `firstFactory`, `ffSaveHuts` all ON;
T(130) 584 avg), research stall.

## Later
- Regression baselines from the PC (gate.py --update after each release).
- Nightly long run as a scheduled task (only if credits allow).
- Run 2+ goals (after 60 paragon).

## Open questions for the user
- (none) — answered 2026-12-10: shipInvest stays off (t130 covers ships); storage trade-offs are judged by T(130),
  not by kittens at each year milestone (DECISIONS).

## User requests 2026-12-04 (after 0.9.3)
- No hard cap on storage buildings; decide by payback (count limit = tunable "max payback time").
- Count every bonus that craftable items give (workshop.js); crafting is an option next to buildings.
- DONE on dev 2026-12-04 (both): storageMaxSec 40000 / storageOtherShare 0.06, greedy storage mix incl.
  craftables (GAME_FACTS "Craftables with bonuses"). Night tuner to tune the two settings. Full text: archive.
