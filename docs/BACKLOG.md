# Backlog

Priority order, top = next. Each item: what, why, how we'll know it worked (metric).
Move finished items to CHANGELOG.md. Questions for the user go under "Open questions".

## Now
1. **Opening book (early speed).** Run 1 is too slow at the start (27 kittens at y50; user's pace ≈ 130 kittens by
   y325–430). Write a scripted opening from the user's experience, then tune it with automated parameter search
   on the PC runner. Metric: gate `fresh` (y50 kittens) and years to 50 kittens.
   Progress 2026-12-02: two valuation fixes → y50 29.5 (was 27.5). Next: happiness fell 0.89 → 0.6 at y50
   (more kittens, few hunters/luxuries) — check if luxuries now pay; then release; then parameter sweep on PC.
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
