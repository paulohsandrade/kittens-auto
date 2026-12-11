# Backlog

Top = next. Each item: what, why, metric. Finished items → CHANGELOG.md; old details and history →
docs/archive/BACKLOG-2026-12.md. Questions for the user go under "Open questions".

## Priority by impact (user decision 2026-12-10) — top = next
Goal: shortest total time to 130 kittens, T(130) (user 2026-12-10). Ordered by expected T(130) gain per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Old "Now"
numbers in brackets (details in the archive).
Source: strategic review 2026-12-11 (before the first reset; main 0.10.7 is safe: 0 deaths, gate PASS). Do in this order.
1. **From-scratch baseline of the current version.** The official T(130)=584 starts from an OLD y300 save; 0.10.x was never measured from zero (est. 620-680).
   Do: `long --sim --sim-shim --jump 300 --seeds 1 2 3 4 5 6 --segments 15 --ticks 200000`, fresh, via the runner; optionally 1 seed on the real runner.
   Done when: mean from-zero T(130), deaths (=0) and kittens at y100/y200/y300 are logged in EXPERIMENTS, and a y300 save of the CURRENT version is stored.
2. **Flag `leaderTrait`** (default OFF; values scientist / merchant / metallurgist / wise). The script buys Monarchy for "leader x1.95" but never names a leader
   (`village.leader` stays null). Name one after Civil Service. scientist = -9.75% science cost on all techs/workshop (science stock is the measured bottleneck).
   Expected 10-30 y; ~no death risk. Test: sim from the task-1 y300 save, 6 seeds, one variant per trait.
   Done when: best trait gains >=10 y mean in sim with 0 deaths, confirmed on the real runner (3 seeds), gate PASS; user decides the default.
3. **Re-point the night tuner to T(130) + sim, run 1 night.** `tune.py` scores kittens+techs at y50/200/400 on the slow real game (~45 variants/h, no `--sim`): wrong metric.
   Change: add `--sim --sim-shim --jump 300`; score = mean year of 130 kittens (not reached by y750 counts 750; any death disqualifies); start from the task-1 save.
   Search ~10 keys: t130K, t130ScaleYears, t130MinKittens, chainSlackYears, storageMaxSec, storageOtherShare, housingWeight, paybackMaxSec, luxuryHunterMaxShare,
   nonJobShare (+ leaderTrait if task 2 exists); drop legacy maxShips. 6 seeds (1-6); top 3 re-run on unused seeds 11-14, then confirmed on the real runner.
   ~8 h PC at 4 parallel = ~250 variants. Anti-overfit: gain >=15 y mean, no seed worse than +10 y, repeat on new seeds, real runner is the judge.
   Done when: winner gains >=15 y on new seeds AND on the real runner, 0 deaths, gate PASS. No default change without user approval.
4. **Plateau diagnosis y100-300** (measurement, no flag). `probe t130` on from-zero saves of the current version at y150 and y250: which actions have the largest delta-T.
   Done when: a ranked list of the biggest slack in y100-300 is in EXPERIMENTS. Only then decide on new ideas.
5. **Retest `chainPlanner` with 6 seeds** (584 vs 604 = -20 y is a technical tie by the project's own <=20 y rule).
   Done when: 6-seed result logged; flag stays ON only if not worse.
6. **Doc/code consistency fixes.** (a) `skipTechs: ['drama','biology']` vs `techPath` containing 'biology': decide and fix. (b) EXPERIMENTS titles "FAILED, stays off" for
   P2/P2b/3b contradict flags now ON (in combination): fix titles. (c) EXPERIMENTS top summary is stuck at 0.9.5: refresh. (d) Old flags (housingWeight 8, storageMaxSec,
   nonJobShare 0.2, minStaySec 100, feedFromSurplus...) were measured in 0.9.x with the old kittens-at-milestones metric: note it; the task-3 tuner covers their retest.
7. **Pre-reset checklist** (user, before the first reset): game shows VERSION 0.10.7 (loader pulls `main`, so later improvements arrive mid-run); automation is ON (default `enabled:false`);
   no old manual flags saved in the browser; export a save backup; `resetMode:'none'` = the script never resets, user resets by hand at 130 (decide whether to wait for
   Apocrypha / full houses per `resetWhen`); next run has paragon/karma and the script was tuned without it (see "Run 2+ goals").
Open question for the user: reset now (improvements enter mid-run) or wait for tasks 1-2?
Done (details in CHANGELOG/EXPERIMENTS): tried, no gain, flags stay OFF 2026-12-11: P5 `planJobs` (idle 14%->4.5% but T(130) +21 y; parked, needs a new idea), opening book `openingWoodFirst`/`constructionEarly`/`openingFoodCap` (sim jump 100, y50 31.0/32.25/30.0 vs 32.25 ref; real runner not used), culture storage `cultureGoalDT` (T(130) +24 y); gold + flag matrix 2026-12-11 (goldValue sim 620 vs base 588; all combos no gain; flags stay off; gold binds at y300-400); simulator Phase 3 ranking test 2026-12-11 (sim picks right winner 4/5 incl. censored bundle; planJobs pair wrong way, 41 y off: user accepts as PASS, sim = screening only, close calls go to real runner); simulator Phases 0-2 (251874e: `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400/y600/T(130) within ~5% of real; simdiff N=100 1-2% off on wood/minerals/catpower accepted). P3 ti/gold (`shipInvest` off), P1 A+B (t130 mode on), praise while
blocked, tooling speed, P2/P2b/3b/3c (`chainPlanner`, `storageBoosters`, `firstFactory`, `ffSaveHuts` all ON;
T(130) 584 avg), research stall, P4 `fullValue` (off; 3 variants 587/589/587 vs 584, no gain).

## Later
- Festivals (needs Drama, now in skipTechs; 1 yr, 5k culture + 2.5k parchment + 1.5k manpower; ~+20% job output; est. 15-40 y, high uncertainty). Too costly for the first reset (user 2026-12-11): revisit much later.
- Promoting kittens / leader rank: costs gold, already a bottleneck: dropped.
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
