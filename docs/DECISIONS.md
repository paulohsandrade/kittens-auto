# Decisions log

Why things are the way they are. Add a dated line when a decision is made or reversed. Never silently undo one.

## Summary
User decisions still in force (details and reasons in the entries below):
- chooseTarget (12-23, plan `docs/plans/choosetarget-review.md`): target ~650-800 equivalent games/h (Part A + B3). Order A1 -> A3 -> A2 -> A4 (one commit each, revert at once if a save differs), then B1 (year-0 deaths), then the real-game check of `storageMaxSec=20000` once the gate passes. Keep bar: A1/A3/A4 >= 1% with no regression, identical saves and L5 PASS; A2 >= 3%.
- Perf step 4 (12-23, planner): DROPPED. Tested flags act before y100 (40 kittens come early), only `ff0` is late; net gain ~0 (<3% rule). `tune --core` now runs `--fast-core` instead.
- Workers (12-23): `--core` runs and benchmarks use 11 parallel workers by default (PC handles it, ~10-15% more games/h than 6-7). Compare speeds only at the same --par.
- Run 1 goal (12-01): 130 kittens (>= 60 paragon); goals hardcoded for now. Religion guide below.
- Options (12-01): reset none (default)/religion only/full; skip Stained Glass & Basilica (toggle); pollution on and off supported.
- Strategy (12-01): policies reasoned from the run's goal (fallback Monstrous Advice); bootstrap gather+fields+refine, no winter gating; food forecast on events + per-cycle safety net.
- Economy (12-02): minimum farmers keeping catnip slightly above 0, reserves full, no refining after start; unneeded consumers switched off, never sold; workers must not jump around; zebras are THE run-1 titanium source.
- No hand-written opening book for now (12-02). No early luxury push; revisit with Stoicism/hunter upgrades (12-02).
- Timing/storage (12-04): cycle every 20 ticks; no storage count cap; keep storageMaxSec 40000 + storageOtherShare 0.06 (0.9.4).
- Night tuner (12-04): settings/orders only, never code or main; any death disqualifies; opening first (cap 25%); no setting off-limits.
- Workflow: backlog in markdown, agents used sparingly (12-02); push freely to dev, main only after the gate; work on the PC copy, commit per change (12-02).
- Sessions (12-04): coordinator + subagents; new chats start from HANDOVER + NEXT_PROMPT.

## User decisions (binding unless the user changes them)
- **2026-12-23 — Throughput plan approved** (`docs/plans/perf-throughput.md`): target 600+ equivalent games/h (exact JS speedups + seed racing). Steps 1b and 2 may edit `kittens-auto.js` only with identical decisions (L5 2000/2000, identical saves) and `gate.py` before any main merge. The T130 probe `maxValue` fix comes later as its own behaviour change with its own test. Order, one chat each: 3 (racing) -> 1 -> 2 (one item per commit, validated) -> 4. One heavy job at a time, 6-8 workers max (6 physical cores).
- **2026-12-22 — Native sim P3 speed goal:** 300-400k ticks/s is the final P3 goal (replaces 2M), since the script will be the main cost from P6/P8. P3c-3 may add L2 cases for calciner/mint/magneto/reactor so they do not fall on the slow path.
- **2026-12-10 — Model routing & PR release flow:** Single-task chats run on main Sonnet + `quick` (Haiku) for runner jobs, log/source greps, audits, and commits (`worker` Sonnet reserved strictly for parallel `/next auto` tasks; `planner` Opus only for design/unknown bugs). `/finish` ships via one `dev` -> `main` merge PR after `gate.py` passes and `VERSION` bumps.
- 2026-12-10: backlog is ordered by impact (gain per effort, from the t130 probe); P3 ships/gold first.
- 2026-12-01 Goal of run 1: 130 kittens (≥ 60 paragon → Engineering, Golden Ratio, Diplomacy at end of run 2).
  Hardcoded goals for now.
- 2026-12-04 Script cycle every 20 ticks (intervalMs 4000, was 2000 = 10 ticks); harness kg.py --cycle-every
  default 20 to match. Why: `ka.py speed` cut tick time 378 → 256 s with y50 kittens [34,33] vs [30,35], y300+25
  75/75 and techs equal. Gate baseline fresh 33.0 → 32.25 (late 62.0 unchanged). Note: players with saved
  settings keep their old Interval (2000) until they change it or press reset.
- 2026-12-01 Reset automation: none (default) / religion only / full.
- 2026-12-01 Stained Glass & Basilica: skipped by default, toggle to buy.
- 2026-12-01 Policies: reason from the run's goal (incl. what each blocks/unlocks); fallback Monstrous Advice.
- 2026-12-01 Pollution: support both on and off.
- 2026-12-01 Bootstrap: gather + fields + refine until woodcutters out-produce refining; no winter gating there.
- 2026-12-01 Food forecast runs on events (new kittens, capacity, season…), plus a cheap per-cycle safety net.
- 2026-12-02 Food: farmers = minimum that keeps catnip income slightly above 0. Keep catnip reserves full;
  no catnip refining after the start.
- 2026-12-02 Consumers (smelters etc.) are switched OFF when their output isn't needed, never sold.
  Wood and minerals are precious early; consumers must be justified.
- 2026-12-02 Workers must not jump around (min stay, deadband, smoothing).
- 2026-12-02 Zebras are THE titanium source in run 1; more ships = better zebra trades.
- 2026-12-02 Project workflow: backlog as a markdown file; agents used sparingly (Pro plan, credits are expensive).
- Push freely to `dev`; merge to `main` only after the quality gate passes. The user tests in-game and resets often.

- 2026-12-02 Opening: user has no build order → no hand-written opening book for now; the start is fixed by
  correcting the planner's valuation (feedFromSurplus, potentialSources). A scripted book stays an option if
  parameter search shows the planner can't get there.

- 2026-12-02 Happiness early: user says each kitten is worth its happiness cost, luxuries are hard early, and
  Fascism later removes the per-kitten penalty. Checked (village.js): any uncommon/rare resource with stock > 0
  gives +10%; furs need 0.01/kitten/tick. At 30 kittens a steady fur supply needs ~7 hunters for +10% of 30
  kittens' output ≈ break-even before hunter upgrades → no luxury push early. Unicorns (never consumed) already
  give +10%. Revisit when Stoicism/hunter upgrades are in.

- 2026-12-02 Workflow: work directly on the PC copy (edit, test, commit there); cloud only as fallback.
  Each session asks for folder + delete permission on D:\kittens-sim. Commit per change, push at milestones
  via a git bundle staged to the cloud (same method as the TFWR project; runner has no git push).

- 2026-12-04 Coordinator + subagents workflow (like Stuck in Time); new chats start from HANDOVER + NEXT_PROMPT.
  Next priority: tooling for fewer tokens and faster simulations, then the science-storage chain.

## User's religion guide (run 1)
1. Buy religion upgrades as they unlock (skip Stained Glass/Basilica by default). No faith reset yet.
2. Buy Transcendence at 125k faith; then Solar Chant, Golden Spire, Sun Altar first.
3. At reset: transcend if praise bonus allows (first time: keep ~10%, ~15% for two), adore (faith reset), then reset.
Wiki (apocrypha page): order is Transcend → Adore → Praise; manual adore gives +1% vs auto on reset.

## Policy plan (run 1, reasoned from game data)
- tradition (not liberty): manuscripts 20 parchment/300 culture (theology, astronomy, temples need them).
- monarchy: leader effects ×1.95; republic would block fascism.
- diplomacy: −5 catpower per trade (zebra titanium for mansions).
- stoicism (NOT epicureanism): luxury demand −50% → half the hunters to keep furs/ivory; epicureanism is only +1 per luxury.
- clearCutting: +30% wood (housing bottleneck); costs 2% happiness and 5% pollution.
- mysticism: +5% faith/culture (religion goals); culturalExchange: +5% culture (policies cost culture).
- zebraRelationsAppeasement: titanium trades. fascism: log houses −50% AND per-kitten unhappiness set to 0.
- sustainability (+5 happiness), openWoodlands (+12.5% wood/minerals) later.
- Culture has NO income until amphitheatres/temples/chapels exist; amphitheatre needs parchment → furs → hunters.

## Model decisions
- Housing gate uses a steady-state food check (yearly balance + winter deficit fits storage, with max farmer share),
  NOT the stock forecast (that one blocked housing forever right after winter).
- Stock forecast (through end of next winter) only sets farmer counts.
- Targets by tier: urgent food → goal (next house / its food or storage, path tech, workshop upgrade) → support.
  Support may jump ahead only if the goal is > maxWaitSec away AND costs < supportShareMax of shared resources.
- Reserve resources for every reachable goal-level candidate, not only the current target.
- 2026-12-02 Season affects only fields (farmers full strength all year) — earlier model was wrong.
- 2026-12-02 Job boosts only for each goal's bottleneck resource.
- 2026-12-02 Storage chosen by total cost; goals needing > maxStorageSteps storage buildings are skipped.
- 2026-12-04 No count cap on storage (user request): storage is a greedy mix (cheapest storage point first,
  buildings and craftables) limited by a work budget, storageMaxSec 40000 s of whole-village work for research-path
  techs, storageOtherShare 0.06 of that (2400 s) for other goals. Trade-off accepted for now: y400 kittens 80 → 77.5
  but techs 22 → 24.5, Industrialization by y450 (was never), y550 90.5 vs 86 kittens. Crafts that eat the resource
  they store (manuscripts→culture, compendiums→science) only when a goal needs the item (else gate late fell to 59).
  Night tuner should tune storageMaxSec / storageOtherShare.
- 2026-12-02 Gold kept for zebra trades first.

## Night tuner rules (user, 2026-12-04; design in BACKLOG item 0b)
- Runs overnight on the PC runner without AI/tokens; changes only settings and orders (never code, never main);
  stops cleanly if the runner closes; morning summary ≤ 10 lines (top 3, gain vs current, real or noise).
- Score = more kittens and techs at y50, y200 and y400 vs current. Any death in any seed disqualifies a variant.
- Staged runs: to y200 only if y50 average ≥ best so far − ~1 kitten (same seeds); no upper bound; same rule
  y200 → y400. Same seeds for all variants; winners re-checked on unseen seeds.
- Settings mutate inside declared ranges (weights ×0.8/×1.25, range widens at the edge); first a one-at-a-time
  sweep, then the important 4–6 together.
- Research order mode: small techPath moves, prerequisites always first; no hard price rule.
- Opening-book mode (later): fixed first ~20–30 purchases; metric = time to milestones (10/15/20 kittens, first key
  techs); 2–3 seeds; hard limit year 50; winners get a y50 check.

## Night tuner build choices (subagent + user, 2026-12-04)
- User: opening settings first (y50 is cheapest, early gains compound; they still must pass y200/y400); opening
  phase capped at 25% of the run (--opening-share); it stops when a full pass gains less than the seed noise
  (--noise; 0 = measured, min 0.5); the best opening is the center for later phases. No setting is off-limits.
- The script has no fixed opening list: "opening" = tune.OPENING (housingWeight, bootstrapFieldPayback,
  paybackMaxSec, usefulFloor, base job weights, food shares, job timing, support weights, techWeight, boosts,
  luxury hunters, capTrigger). The start of techPath is the early research order (mode 2 can move it).
- Score m = avg kittens + avg techs (1 tech = 1 kitten); stage gate m >= best so far - 1.0; every variant plays
  from fresh on seeds 1-3 and continues from its own saves; new bests re-checked on seeds 11-12 (with current).
- Sweep x0.5/x2 (shares +-2 steps) to find what matters; later passes and mutations x0.8/x1.25 (+-1 step).
- techPath moves: a tech is unlocked by ANY of its unlockers (science.js); a move may not add a tech placed before
  all its in-path unlockers (the current path already has animal before archery; the script skips it until then).
- One long runner job (the runner has no job time limit); state saved after every game, so a stop loses at most
  the games in flight; a code change (fingerprint) starts a new state.

## Storage budget default (user, 2026-12-04)
- Keep storageMaxSec 40000 + storageOtherShare 0.06: accept ~2.5 fewer kittens at y400 for +2-3 techs,
  Industrialization by y450 and more kittens by y550 (vs 20000: 82 kittens at y450, Industrialization ~y550).
  Released as 0.9.4. The night tuner may tune both settings later.

## Pricing of non-job resources (subagent, 2026-12-05)
- costWS prices a resource with no job by seconds of its income. One such second is the whole village's flow of it,
  so it is now scaled by nonJobShare x kittens (0.2 -> x16 at 80 kittens); not when the resource sits at its cap
  (spare stock), not for furs/ivory (priced through hunters' catpower; including them made 33 hunters and delayed
  Electricity, y400 techs 25 -> 22). 0.2 chosen (0.1-0.3 equal within noise; 0.2 passed the gate).
- maxShips cap left at 60: raising it alone changed nothing (no spare plates/scaffolds). Ships as an investment stays
  in the BACKLOG.

## Era plan order (user, 2026-12-10)
- Next work follows docs/ERA_PLAN.md in the planner's order: P1 step A (t130 probe), P3, P1 step B, P2, P4, P5.
  It replaces the culture-storage step ("Fascism by y200" is impossible: Fascism needs a factory = Mechanization).

## PR flow (user, 2026-12-10)
- /finish always opens one PR dev -> main and merges it (merge commit), so PR history is the rollback path. Replaces
  "no PRs, fast-forward". Script changes still need the gate first.

## P3 ships and gold as payback investments (user approved design, 2026-12-10)
- docs/P3_DESIGN.md approved by the user 2026-12-10. Implemented behind `shipInvest` (default off until the user
  turns it on); safety cap `shipCap` 400; `shipGainFactor` 6 (benchmark: 1.5 and 3 overbuilt ships, mansions < 15).
- t130 mode and shipPlan don't stack: in valueMode 't130' shipPlan and the Geodesy rule are off (T130 values ships
  by delta-T itself); shipCap applies to both.
- 2026-12-10 (user): `valueMode: 't130'` is the default (accepts ~3-4 fewer techs for more kittens). shipInvest
  stays off (t130 already covers ships).

## P2b storage goals (user decision 2026-12-10)
- 2026-12-10 (user): option (b) after P2 failed: plan science and culture storage as explicit goals of the chain
  planner (revives BACKLOG 10, culture storage). User notes manuscripts, compendiums, Astrolabe, Biology,
  Scholasticism. Plan: docs/plans/p2b-storage.md (ziggurats + Basilica for culture; science has no new lever).
- 2026-12-10 (user): Basilica allowed in the P2b culture chain (reverses the 2026-12-01 "skip Basilica" decision).
  Fascism stays a goal only if the p2store check prices the culture route under ~60 village-years at y450.
- 2026-12-10 (user): Fascism is "very much worth it" (log houses -50%, no per-kitten unhappiness). Next test:
  a rule that builds exactly 1 factory right after Mechanization (only as the Fascism key). BACKLOG 3b.

## Main goal (user decision 2026-12-10)
- The goal is the shortest total time to 130 kittens, T(130). Kittens at year milestones (y400, y500...) are only
  progress signals, not targets: a change that costs kittens at y400 but reaches 130 sooner is a win. Judge every
  experiment, trade-off and "Done when" by T(130) (and 0 deaths). Answers the 2026-12-04 storage trade-off question.

## Fascism route on by default (user decision 2026-12-11)
- `firstFactory`, `storageBoosters` and `ffSaveHuts` are on by default (BACKLOG 3b/3c): T(130) 604 vs 742 avg,
  0 deaths, though seed 2 is +21 y. EXPERIMENTS "3c".
- 2026-12-11: `chainPlanner` ON by default (user; T(130) 584 vs 604 avg from y300, 0 deaths, s1 +22 y; EXPERIMENTS "chainPlanner on 0.10.4 defaults").

## Fast simulator (user decision 2026-12-11)
- Build a rules model of the WHOLE game (all rules at once, not only early) that jumps between events; planner plans first, user approves before building.
- Validate by replaying real Chromium runs; if far off, decide fix or drop. Model = screening only; gate and final benches stay on the real game.
- 2026-12-11: plan `docs/SIMULATOR_PLAN.md` approved (user): event-jump over the real game code + real script; accept ~10-30x (not 50-500x); sim-only switches in `kittens-auto.js` allowed (off by default); stop rule: if the ranking test fails (<4/5 same winner), user decides fix / early-game only / drop.
- 2026-12-11 (user): Sim Phase 2 accepted with simdiff N=100 gap of 1-2% on wood/minerals/catpower (cause not found); sim is screening only, the real gate stays the judge.
- 2026-12-11 (user): Sim ranking test accepted as PASS: right winner 4/5 (bundle pair censored, counted as pass); planJobs pair wrong way (41 y off, over the 20 y limit). Sim = screening only; close calls (~20 y or less) go to the real runner. Runner commands (run.sh/wait.sh) blocked in main chat by hook `.claude/hooks/block_runner.py`: only `quick` may run them.
- 2026-12-11 Simulator Phase 4 (speed) skipped by user; sim stays Phases 0-3, used for screening only.
- 2026-12-11 (user): Festivals are too costly for the first reset: parked under BACKLOG "Later", revisit much later. Strategic-review steps 1-7 are the BACKLOG priority list.
- 2026-12-11 (user): `leaderTrait` default 'wise' (names a leader after Civil Service). Real-runner confirmation waived (user's own leadership expertise). Gate must still PASS before any release to main.

## ML pivot (user decision 2026-12-14)
- 2026-12-14 (user): Phase 0 of `docs/plans/ml-pivot.md` replaces the whole backlog queue. `cma` library approved; PC may run 1-3 nights (user needs it by day). The 30 y success bar is NOT fixed: measure noise first, user judges gain vs noise.
- 2026-12-17: ML Phase 1 (richer features) NOT started: real-runner gain of weights tuning is only -14.6 y (2.5%), night 2 gave none. Keep 0.10.10 weights; next = plateau diagnosis y100-300 (structural ideas).

## 2026-12-17 native simulator
- User: build a fast native simulator (>=100x, no loss vs gate) and use it for decision search. Route: standalone Node engine running the real script unchanged; Rust/WASM stage later (`docs/plans/native-sim.md` §8, after P7; ask before installing Rust). '100x' = runs per hour on all cores; sim-only 'wake' switch in the script allowed (off by default); night runs may use all 12 threads. Still open: ~12-14 chats budget + kill rules (§6) not yet explicitly accepted.

## 2026-12-22 native simulator: owner answers to plan §7
- 2026-12-22 (user): All 5 questions of `docs/plans/native-sim.md` §7 = YES: standalone Node engine (Rust/WASM only later, if P0/P7 show a real bottleneck); "100x" = overnight multi-core throughput; opt-in sim-only wake switch (off by default); night runs may use all 12 threads; the ~12-14 chat budget and the §6 kill rules are accepted.
- 2026-12-22 (user): Queue order: P0 (profile spike) first; `probe t130` at y150/y250 (plateau diagnosis y100-300) right alongside or right after. Night tuner (item 2b) stays on hold until the Node sim passes L6.
- 2026-12-22 (user): No live run is active; the user waits to play until the Run 1 script (y0 -> 130 kittens) is optimized and verified. Pre-reset checklist (item 5) is parked until then.
- 2026-12-22 (user): If native-sim P7b passes (core T(130) within +-15 y of real), reorder to P7b -> P8 wake switch -> P7c -> P7d. Until it passes, the plan order stays.
- 2026-12-22 (user, replaces the order above): P7b passed -> next is P8 (wake), then P7c, then P7d. Keep the current date behaviour until Dec 31 to reuse the saved games (real 12 seeds 608.7, core 24 seeds 605.8); fix the date outside the Eldermass window only after P8, when core retests are fast. P7c reuses saved seeds, runs only new games, and games end at 130 kittens, not y800.
- 2026-12-23 (user): next is P7c, run without the wake switch (P8 FAIL, kept off).

## 2026-12-23 seed racing results
- Perf plan Step 3 approved, although the old winner `storageBoosters=false` placed 4th.
- Check `storageMaxSec=20000` and `storageOtherShare=0.03` in the real game only after the main optimization round is closed; defaults unchanged until then.

## 2026-12-23 perf order and 2-Rhythm architecture
- 2026-12-23 (user): 2-Rhythm refactor (light layer every 20 ticks + heavy layer on events) rejected as a speed optimization: ceiling ~1.3x, close cousin `--wake` moved T(130) 605.8 -> 583.5/569.5, and it would break L5/L6 comparability. May return only as a game-quality experiment (flag off, real-game test).
- 2026-12-23 (user): Perf order is now 1a -> 1b -> 4 -> 2 reduced (skip 2c `bldPrices`) -> re-profile `chooseTarget`. Plan: `docs/plans/perf-throughput.md`.
