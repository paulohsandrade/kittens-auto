# Backlog

Priority order, top = next. Each item: what, why, how we'll know it worked (metric).
Move finished items to CHANGELOG.md. Questions for the user go under "Open questions".

## Now
0. **Mid-game wall = research stall (found 2026-12-02).** From y200 to y400 only 1 new tech; every stalled goal
   waits on science storage (observatories) while log houses (×1.15 price, 43 built) get too expensive.
   Next: find why science storage isn't being built (cost? wood/minerals caps? reservation?) and what the user's
   pace implies (~30 techs by y300?). Metric: techs at y300, kittens at y300/y400 (now 74 / 78).
1. **Opening book (early speed).** Run 1 is too slow at the start (27 kittens at y50; user's pace ≈ 130 kittens by
   y325–430). Write a scripted opening from the user's experience, then tune it with automated parameter search
   on the PC runner. Metric: gate `fresh` (y50 kittens) and years to 50 kittens.
   Progress 2026-12-02: valuation fixes (0.9.1) + housingWeight 8 (0.9.2) → y50 33.0 (was 27.5).
   Happiness ~0.57 at y50 is accepted (DECISIONS). Settings sweep is exhausted (EXPERIMENTS); further gains need
   structural changes, e.g. earlier Construction/lumber mills, or wood upgrades sooner. Measure years to 50 kittens.
2. **More ships as an investment.** Ships stay at 3 (only spare plates/scaffolds) → titanium slow.
   Treat ships as payback investments. Metric: titanium/year and mansions by y300.
3. **Gold + Archeology/Geodesy chain.** Archeology blocked by science storage (65k > 43k cap); gold limits zebra
   trades. Metric: Geodesy reached, zebra trades/year.
4. **Culture storage for Cultural Exchange / Fascism.** Metric: Fascism adopted by y200.

## Later
- Regression baselines from the PC (gate.py --update after each release).
- Nightly long run as a scheduled task (only if credits allow).
- Run 2+ goals (after 60 paragon).

## Open questions for the user
- (answered 2026-12-02) User has no opening build order (played once, long ago) → we design it from game data
  and tune it by parameter search. Diagnosis in EXPERIMENTS.md "Opening diagnosis".
