# Backlog

Top = next. Each item: what, why, metric. Finished items → CHANGELOG.md; old details and history →
docs/archive/BACKLOG-2026-12.md. Questions for the user go under "Open questions".

## Priority by impact (user decision 2026-12-10) — top = next
Goal: shortest total time to 130 kittens, T(130) (user 2026-12-10). Ordered by expected T(130) gain per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Old "Now"
numbers in brackets (details in the archive).
Source: strategic review 2026-12-11 (before the first reset; main 0.10.7 is safe: 0 deaths, gate PASS). Do in this order.
0. **ACTIVE FIRST: year-0 starvation (S, bug; blocks release to main).** 6 kittens starve in year 0 per fresh game at interval 20 (core and real; 0 at interval 100, 11 at 150). `gate.py` FAILs on 2026-12-23 (24 deaths, only failing check). Metric: 0 deaths, gate PASS. After it: DATE-FIX.
0b. **(user 2026-12-23) More games/hour for searches** (plan `docs/plans/perf-throughput.md`; approved 2026-12-23; one chat each; DECISIONS). Step 3 DONE + approved by user 2026-12-23: seed racing `ka.py tune --core` 27x4 -> 9x12 -> 3x36 (fb7c98c). Remaining order: 1 -> 2 -> 4.
1. **(user 2026-12-17) Native fast simulator + decision search** (plan `docs/plans/native-sim.md`; Node engine, Rust/WASM later §8; wake switch + all-core runs approved). P0-P2 DONE 2026-12-22 (L0 + L1 PASS, Node runs the real game core). P6 DONE 2026-12-22 (8dc1e4f, L5 2000/2000 = 100%). P8 wake switch DONE 2026-12-23 = FAIL (kept off, dca123c; EXPERIMENTS). After item 0: DATE-FIX, then P7d.
   - Open: check storageBoosters default (L6: off looks 32-38 y faster, ~2 se).
   Done: P7a (core = real game), P7b + P7b2 (L6 T(130) 605.8 vs real 608.7, 2026-12-22, 5c4183d), P7c (L6 PASS 5/5 on 2026-12-23; chainPlanner pair swapped for nonJobShare=0, user approved).
   P7 split (2026-12-22, `big`; in order, one chat each; P7c passed 2026-12-23):
   - P7d (M) `tune --core` + process pool + sparser script cadence (EMA/meter scaling from kg.py `SIM_RUN_JS`). Done when: P7a-c core side still passes at that cadence; `tune --t130 --core` one-generation smoke run; speed recorded.
   - DATE-FIX (S, open, only after P8 is done and core retests are fast): make harness and core independent of the Dec 15-31 Eldermass bonus (fixed date outside the window), then redo fixtures, gate baselines and the `refs/` games.
   P3 split (spec `docs/plans/native-sim-p3.md`): P3a live reference + self-test DONE 2026-12-22 (L2 REF 24/24); P3b integrator DONE 2026-12-22 (c4e28e5). P3c speed (big, split; final goal 300-400k ticks/s no script, user 2026-12-22): P3c-1 skip the daily cache refresh DONE 2026-12-22 (2.2x, L2 PASS); P3c-2a flat per-tick kernel DONE 2026-12-22 (L2 PASS, median 123k ticks/s, slowest 16k); P3c-2b one refresh per season/year + rarer timers DONE 2026-12-22 (L2 PASS, median ~210k, slowest 17k); P3c-3 converters + slowest state DONE 2026-12-22 (L2 PASS 24/24 + 11/11, median ~320k, slowest ~261k). P3 complete. P4 village DONE 2026-12-22 (a32cf1c, L3 PASS 13/13). P5a calendar DONE 2026-12-22 (3fc6685, L4 calendar PASS 300/300). P5b actions DONE 2026-12-22 (c72925f, L4 complete, 300/300). P6 real script in Node + decision recorder/replayer (L5) DONE 2026-12-22. **Next P7** end-to-end (L6).
1a. **First validation in the new simulator (after native-sim P7/P8; user 2026-12-22).** 50 seeds from zero, base vs C (`shipBatchMin=150`) vs ABC (`msTier1=[concreteHuts,fascism],msSlackYears=20` + `shipBatchMin=150`). Source: EXPERIMENTS "t130z" (6 seeds on the real-runner sim: A/B/C got seed 6 to 130 before y800, means inside the ±40 y noise, ABC never run). Flags exist in `kittens-auto.js`, default OFF. Done when: mean T(130) difference with 95% CI per variant; then 6 real-runner seeds, 0 deaths, `gate.py` PASS; no default change without user approval.
1d. **Script reaches 130 sooner when it runs less often (core: -22 y at wake 100, -36 y at wake 300): find out why (M).** Possible real-script gain, unverified on the real game. Source: EXPERIMENTS 2026-12-23 (P8). 2026-12-23 fixed interval 100: core -12 y, real 6 seeds +18 y (no real gain).
1e. **Real-game check of storage settings (S; ONLY after the main optimization round is closed; user 2026-12-23).** `storageMaxSec=20000` (-42.1 y, se 7.4) and `storageOtherShare=0.03` (-34.2, se 6.9): core only, 36 seeds, defaults unchanged.
On hold (the former queue; numbers are historic; item 1b waits until the Node sim passes L6, user 2026-12-22):
1b. **Re-point the night tuner to T(130) + sim, run 1 night.** [Tool DONE 2026-12-11: `ka.py tune --t130`, smoke OK; remaining = the ~8 h night + real-runner confirmation.] `tune.py` scores kittens+techs at y50/200/400 on the slow real game (~45 variants/h, no `--sim`): wrong metric.
   Change: add `--sim --sim-shim --jump 300`; score = mean year of 130 kittens (not reached by y750 counts 750; any death disqualifies); start from the current-version y300 save (`--fixture y300:1`).
   Search ~10 keys: t130K, t130ScaleYears, t130MinKittens, chainSlackYears, storageMaxSec, storageOtherShare, housingWeight, paybackMaxSec, luxuryHunterMaxShare,
   nonJobShare (leaderTrait done: default wise); drop legacy maxShips. 6 seeds (1-6); top 3 re-run on unused seeds 11-14, then confirmed on the real runner.
   ~8 h PC at 4 parallel = ~250 variants. Anti-overfit: gain >=15 y mean, no seed worse than +10 y, repeat on new seeds, real runner is the judge.
   Done when: winner gains >=15 y on new seeds AND on the real runner, 0 deaths, gate PASS. No default change without user approval.
2. **Doc/code consistency fixes.** (a) `skipTechs: ['drama','biology']` vs `techPath` containing 'biology': decide and fix. (b) EXPERIMENTS titles "FAILED, stays off" for
   P2/P2b/3b contradict flags now ON (in combination): fix titles. (c) EXPERIMENTS top summary is stuck at 0.9.5: refresh. (d) Old flags (housingWeight 8, storageMaxSec,
   nonJobShare 0.2, minStaySec 100, feedFromSurplus...) were measured in 0.9.x with the old kittens-at-milestones metric: note it; the tuner (item 1b) covers their retest.
3. **PARKED (user 2026-12-22: no live run until Run 1 script is optimized and verified).** **Pre-reset checklist** (user, before the first reset): game shows VERSION 0.10.7 (loader pulls `main`, so later improvements arrive mid-run); automation is ON (default `enabled:false`);
   no old manual flags saved in the browser; export a save backup; `resetMode:'none'` = the script never resets, user resets by hand at 130 (decide whether to wait for
   Apocrypha / full houses per `resetWhen`); next run has paragon/karma and the script was tuned without it (see "Run 2+ goals").
Open question for the user: reset now (improvements enter mid-run) or wait for the script to be optimized (item 1)?
Done (details in CHANGELOG/EXPERIMENTS): t130 run profile + throughput plan approved 2026-12-23 (08c0fed; steps open in 0b); death counter fixed + `--stop-kittens`/`--cycle-every` (f62a1fb, 2026-12-23; price memo and interval 100 = no gain); P8 wake switch (FAIL, kept off, dca123c); plateau diagnosis y100-300 (75d4276); ML Phase 0 closed 2026-12-17 (0.10.10 real-runner T(130) 585.3 -> 570.7, -14.6 y, 0 deaths; night 2 weights 571.3 = no gain; Phase 1 NOT started, user decided stop: sim overstates gains ~2x); leaderTrait default wise 2026-12-11 (sim -20 y, 0 deaths; real-runner check waived by user; gate still needed before main); from-scratch baseline 2026-12-11 (B1: sim from zero T(130) 630.2 avg, 0 deaths, kittens y100 47 / y200 68 / y300 79; y300 saves of 0.10.7: `--fixture y300:1|2`); `chainPlanner` 6-seed retest (B5: ON 590.5 vs OFF 632+, >=55 y better, stays ON); tried, no gain, flags stay OFF 2026-12-11: P5 `planJobs` (idle 14%->4.5% but T(130) +21 y; parked, needs a new idea), opening book `openingWoodFirst`/`constructionEarly`/`openingFoodCap` (sim jump 100, y50 31.0/32.25/30.0 vs 32.25 ref; real runner not used), culture storage `cultureGoalDT` (T(130) +24 y); gold + flag matrix 2026-12-11 (goldValue sim 620 vs base 588; all combos no gain; flags stay off; gold binds at y300-400); simulator Phase 3 ranking test 2026-12-11 (sim picks right winner 4/5 incl. censored bundle; planJobs pair wrong way, 41 y off: user accepts as PASS, sim = screening only, close calls go to real runner); simulator Phases 0-2 (251874e: `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400/y600/T(130) within ~5% of real; simdiff N=100 1-2% off on wood/minerals/catpower accepted). P3 ti/gold (`shipInvest` off), P1 A+B (t130 mode on), praise while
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
