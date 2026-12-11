# Backlog

Top = next. Each item: what, why, metric. Finished items → CHANGELOG.md; old details and history →
docs/archive/BACKLOG-2026-12.md. Questions for the user go under "Open questions".

## Priority by impact (user decision 2026-12-10) — top = next
Goal: shortest total time to 130 kittens, T(130) (user 2026-12-10). Ordered by expected T(130) gain per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Old "Now"
numbers in brackets (details in the archive).
0. **Night tuner runs** [Now 0b]. Tune settings now that the structural ideas (P5 jobs, opening book, culture storage) are all tried (tuning first would have been
   wasted). Tuner built: `ka.py tune --hours N | --until HH:MM` (rules in DECISIONS; design in the archive).
   Mode 3 (opening book) not built.
Done (details in CHANGELOG/EXPERIMENTS): tried, no gain, flags stay OFF 2026-12-11: P5 `planJobs` (idle 14%->4.5% but T(130) +21 y; parked, needs a new idea), opening book `openingWoodFirst`/`constructionEarly`/`openingFoodCap` (sim jump 100, y50 31.0/32.25/30.0 vs 32.25 ref; real runner not used), culture storage `cultureGoalDT` (T(130) +24 y); gold + flag matrix 2026-12-11 (goldValue sim 620 vs base 588; all combos no gain; flags stay off; gold binds at y300-400); simulator Phase 3 ranking test 2026-12-11 (sim picks right winner 4/5 incl. censored bundle; planJobs pair wrong way, 41 y off: user accepts as PASS, sim = screening only, close calls go to real runner); simulator Phases 0-2 (251874e: `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400/y600/T(130) within ~5% of real; simdiff N=100 1-2% off on wood/minerals/catpower accepted). P3 ti/gold (`shipInvest` off), P1 A+B (t130 mode on), praise while
blocked, tooling speed, P2/P2b/3b/3c (`chainPlanner`, `storageBoosters`, `firstFactory`, `ffSaveHuts` all ON;
T(130) 584 avg), research stall, P4 `fullValue` (off; 3 variants 587/589/587 vs 584, no gain).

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
