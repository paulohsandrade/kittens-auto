# Changelog

Summary (newest first):
- perf 2026-12-23: `chooseTarget` Part A: A1 caps-only before what-ifs + lazy milestone prices (823bbb8), A3 titanium loop/`expand` copies (1c4bf57); A2, A4 rejected. 152 -> 159 games/h, same saves, L5 2000/2000. Not released (gate FAILs on deaths).
- docs 2026-12-23: `chooseTarget` review done (planner; `docs/plans/choosetarget-review.md`): no rewrite; A = same-decision speedups, B = behaviour fixes. Approved by user. Script untouched.
- perf 2026-12-23: 2b `planHousing` reuses building costs within a call (same saves, 147 -> 157 games/h at 11 workers); 2a (headless log) discarded, step 4 (y200 reuse) dropped; `tune --core` uses `--fast-core`.
- perf 2026-12-23: 1a `tools/core/fastcore.js` (`--fast-core`) + 1b no repeated recalc in `refresh`: same saves, 78 -> 93 games/h; core runs default to 11 workers (690892b, 4ce63b0, 9ca89ed).
- docs 2026-12-23: perf order revised (1a -> 1b -> 4 -> 2 reduced, skip 2c); 2-Rhythm refactor rejected for speed (ceiling ~1.3x, breaks L5/L6) (22f2cff). Script untouched.
- harness 2026-12-23: perf plan Step 3 done, `ka.py tune --core` (seed racing, `tools/harness/race.py`; 8952ebc, e916ffd). First search: `storageMaxSec=20000` -42.1 y, core only. Script untouched.
- harness 2026-12-23: throughput plan (`docs/plans/perf-throughput.md`, `tools/harness/perfsplit.py`): profiled a t130 run, plan approved (600+ equivalent games/h). Script untouched.
- harness 2026-12-23: death counter fixed (`game.deadKittens`), `--stop-kittens` / `--cycle-every` added, `priceCache` flag (off, no gain) (f62a1fb). Real finding: 6 kittens starve in year 0; gate FAILs, nothing released to main.
- harness 2026-12-23: native-sim P7c done (91d5c02): `ka.py coretest L6` added; L6 PASS 5/5, core ranks A/B pairs like the real game (ratios 0.75-1.17). Next DATE-FIX. Script untouched.
- harness 2026-12-23: native-sim P8 done (dca123c): sim-only `--wake N` added, off by default; result FAIL (2-3x speed, T130 moves -22/-36 y). Next P7c.
- harness 2026-12-22: native-sim P7b2 done (5c4183d): the core gap was the Dec 15-31 elderBox; L6 T(130) PASS (605.8 vs 608.7 y, 0 deaths). `tools/harness/diverge.py`; `long --stop130` / `--reuse` with saved games in `tools/harness/refs/` (95fa6fb). Script untouched.
- harness 2026-12-22: native-sim P7b run: `ka.py long --core` added (bf166b9); L6 T(130) FAIL (core 661.8 vs real 608.7 y, 0 deaths); P7b2 opened.
- harness (2026-12-22): native-sim P7a done (e9ab542): full game on the Node core with the real script (`ka.py bench/run --core`); kittens equal the real game at y50 (32.9) and y250 (62.0), 0 new deaths, 0 errors; L2, L4, L5 PASS. Script untouched.
- harness (2026-12-22): native-sim P6 done (8dc1e4f): L5 2000/2000 identical (100%, was 98.70%); recorder now saves the script's caches and kitten "moved" stamps, replayer recomputes resource caps. Script untouched.
- harness (2026-12-22): native-sim P6 (1/2) (e8152d5): L5 recorder + replayer (`ka.py coretest L5`), first report 1974/2000 identical (98.70%, goal 99.5%). Script untouched.
- harness (2026-12-22): native-sim P5b done (c72925f), L4 complete: `tools/core/l4.js` calendar + player actions PASS 300/300 (means off 0/94 and 0/194); the integrator now refreshes caches after actions between runs. L3 13/13, L2 24/24 + 11/11, median ~327k. Script untouched.
- harness (2026-12-22): native-sim P5a done (3fc6685): calendar test `tools/core/l4.js` PASS, 300 seeds x 1 year, event dates exact 300/300, means off 0/92; fixed observe countdown, map regen and event refresh in the integrator. L3 13/13, L2 24/24 + 11/11, median ~301k. Script untouched.
- harness (2026-12-22): native-sim P4 done (a32cf1c): village test `tools/core/l3.js` PASS 13/13 (max err 1.3e-12, 32 arrivals, 113 deaths); L2 PASS 24/24 + 11/11; median ~305k ticks/s. Script untouched.
- harness (2026-12-22): native-sim P3c-3 done (P3 complete): calciner/mint/magneto/reactor in the flat kernel, fresh-game fast path, fewer refreshes. L2 PASS 24/24 + 11/11; median ~210k -> ~320k ticks/s, slowest 17k -> ~261k. Script untouched.
- harness (2026-12-22): native-sim P3c-2b done (547fe22): one cache refresh per season/year, rarer UI timers, cheaper change check. L2 PASS 24/24 + 5/5; median 113k -> ~210k ticks/s (slowest 17k). Script untouched.
- harness (2026-12-22): native-sim P3c-2a done: flat per-tick kernel in `tools/core/integrate.js`, `l2.js speed` mode. L2 PASS 24/24 + 5/5; median 123k ticks/s (slowest 16k; warm s1y300 was 13.6k). Script untouched (main 0.10.10).
- harness (2026-12-22): native-sim P3b + P3c-1 done: event-driven integrator passes L2; daily cache refresh skipped (2.2x). Script untouched.
- harness (2026-12-22): native-sim P3a done: `ka.py coretest L2` = live reference in Node (`tools/core/l2.js`), identical on repeat and after a used game, 24/24. P3 split; spec `docs/plans/native-sim-p3.md`. Script untouched.
- harness (2026-12-22): native-sim P2 done: `ka.py coretest L1` PASS 116883/116883 (rel. error <=1e-9, 24 states, incl. the fields P1 left out of meta.json). Node runs the real game core (no hand ports). Script untouched, main = 0.10.10.
- harness (2026-12-22): native-sim P1 done: `ka.py coregen` -> `tools/core/meta.json` (static game data), `tools/core/{dump,coregen,loadgame,facade}.js` (Node game loader, Proxy facade: unported `game.*` throws). L0 PASS 5649/5649 vs live game. Script untouched, main = 0.10.10.
- harness (2026-12-22): native-sim P0 done: `tools/harness/p0node.js` loads the real game core + unchanged script in plain Node (no new dependency), `p0.py`, `cpuprof_top.js`. Script cycle 1.1-2.5 ms (own code ~52%, `getEffect` 14.5%); verdict conditional GO, script is the wall (EXPERIMENTS 2026-12-22). Owner answered all 5 plan §7 questions yes. No change to `kittens-auto.js` (main = 0.10.10).
- harness (2026-12-17): `ka.py --set pw.x=v` now nests dotted keys (before, the script ignored them on the real runner). ML Phase 0 closed: real-runner T(130) 0.10.9 585.3 -> 0.10.10 570.7 (-14.6 y, 0 deaths); night-2 weights 571.3 (no gain, not applied). Script unchanged (main 0.10.10).
- 0.10.10 (2026-12-15): default `pw` weights = CMA-ES night result (88 gens, 3182 games): unseen T(130) -32.8 y (+-10.7), 0 deaths. Gate PASS (fresh 32.5, late 62.5, 0 deaths). Real-runner T(130) check still open.
- 0.10.9 (2026-12-14): ML Phase 0 built: `pw` priority weights (all 0 = same behaviour, sim identical to 0.10.8) + CMA-ES in `ka.py tune --t130` (`tools/harness/cmaes.py`, `tools/runner/night_t130.bat`). Night run not done. Gate PASS.
- docs (2026-12-14): ML review; plan `docs/plans/ml-pivot.md` (CMA-ES learned priority weights) is the new top item, old queue on hold. No code change.
- harness (2026-12-11): night tuner `ka.py tune --t130` (73d9d1e, 27aadd3): sim `--sim-shim --jump 300` from `--fixture y300:1`, score = year of 130 kittens (-year stored, so gain = years saved), seeds 1-6, unseen 11-14, 10 keys. 0.5 h smoke: 26 variants, 0 deaths/crash, 58 s/game, base T(130) 631.7 (s1-3). Script unchanged.
- dev (2026-12-11): `leaderTrait` default 'wise' (sim T(130) -20 y, 0 deaths; real runner waived by user); unreleased on dev, gate still needed before main.
- docs (2026-12-11): BACKLOG 0/1/3 (P5 `planJobs`, opening book flags, `cultureGoalDT`) closed as tried, no gain, flags OFF; night tuner is now the top item; simulator Phase 4 skipped (user). No code change.
- harness (2026-12-11): simulator Phase 1 `ka.py simdiff` (real vs `--sim` N=20, same save, 1 year, no script, seed means) + `kg.py --count-msgs`; report names unique (pid). y100/y300/y600: all resources/buildings/kittens <1%; no jump.js fix needed (0c0305e). Script unchanged.
- harness (2026-12-11): sim day batching (SIMULATOR_PLAN §8, 2c777a4): daily authocracy refresh once per jump, observe inside jump, network timers off; N=20 22.5k ticks/s (4.7x real), N=100 57.3k. Script unchanged.
- harness (2026-12-11): fast simulator Phase 0 spike: `kg.py --sim [--jump N]` + `tools/harness/sim/jump.js` (fixed 20-tick jumps over real game + script); ~2x real. Planner day-batching design = SIMULATOR_PLAN §8. Script unchanged.
- docs (2026-12-11): `docs/SIMULATOR_PLAN.md` written (planner) and approved by user: event-jump over real game + script, ~10-30x, 5 phases; no code change.
- docs (2026-12-11): next step = fast simulator plan (BACKLOG 0, whole game, planner only); no code change.
- docs (2026-12-11): CLAUDE.md gets the claude-kit "Docs workflow" block (no code change).
- 0.10.6 (2026-12-11): P4 `fullValue` flag OFF (all resources + happiness + global ratios in invest value); 3 variants T(130) 587/589/587 vs 584, no gain. Defaults unchanged. Gate PASS.
- 0.10.5 (2026-12-11): `chainPlanner` ON (T(130) 584 vs 604 avg); new flags `planJobs` (P5) + `cultureGoalDT` OFF (both +21/+24 y worse); idle% meter. Gate PASS.
- 0.10.4 (2026-12-11): 3c `ffSaveHuts` (Concrete Huts saved next to first factory); `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user). T(130) from y300 604 vs 742 avg, seed 2 +21 y, 0 deaths. Gate PASS.
- 0.10.3 (2026-12-10): 3b `firstFactory` (1 factory for Fascism, OFF; +storageBoosters T(130) -21 y avg, seed 2 +139 y); k130 milestone. Gate PASS.
- 0.10.2 (2026-12-10): P2b `storageBoosters` (ziggurats + Basilica, OFF; missed targets) + `chainSplitDT` knob; runner window v2. Gate PASS.
- 0.10.1 (2026-12-10): P2 chain planner code shipped OFF (missed targets: storage-bound); P2b storage plan. Gate PASS.
- 0.10.0 (2026-12-10): valueMode 't130' default; P3 shipInvest (off); praise while blocked. y400 91.3, y600 119.3.
- 0.9.5: base for the 2026-12 era analysis (y400 81.0, y550 98.3).
- 0.9.3: compendiums count as science storage; storage budget; Industrialization by y450.
- 0.9.1-0.9.2: valuation fixes, housingWeight 8 (y50 27.5 -> 33.0).
Details below, newest first.

## 0.10.5 — 2026-12-11 (BACKLOG 1 P5 + 5 culture storage)
- `planJobs` (off): job weights from the raw-resource mix of the next 3 planned purchases; capped jobs get 0.25x base. Idle-job meter (`idle%` in `long` output).
- `cultureGoalDT` (off): culture storage steps carry the blocked goal's (Fascism) T(130) gain minus storage cost.
- Both benched worse on T(130) than current defaults -> stay off. Gate PASS.

## dev (unreleased) — 2026-12-10 (BACKLOG 3b)
- `firstFactory` (default off): after Mechanization (with Monarchy) 1 factory saved for at tier 1, ahead of
  mansions/ships, only as the Fascism key; Fascism then gets the research storage budget. Milestone log adds `k130`.

## 0.10.1 — 2026-12-10 (P2 chain planner, off)
- `chainPlanner` (default off), `chainSlackYears`, `milestones`: milestone chains (Fascism via factory, Concrete
  Huts) valued by one chain delta-T incl. storage work; techPath/upgrade slots skip the planner's step; policies can
  be bought by name (buyPolicy). Bench failed its targets (EXPERIMENTS "P2 milestone chain planner"); off = unchanged.
- Tools: probes p2 (culture/science caps, chain state), p2chain (chain dT + storage cost); `ka.py long` prints
  milestone years (ms indu/mech/fact/fasc/conc).

## Tooling (no VERSION bump) — 2026-12-10 (runner window v2)
- Runner window: live block at the bottom (one line per running job + queue line `running/waiting/done` + ETA for
  all), redrawn in place every ~3 s (falls back to printing changes every 30 s when not a console); short job
  labels instead of the full command; `run.sh --desc` / `--base` (env KA_DESC/KA_BASE); `batch.sh` header; final
  100% line with total time and key numbers (long/bench/gate) and green/red `+1.2 kittens vs <base job>`; failed
  jobs in red with the first error line. Formatting lives in progress.py (`--start/--final/--live/--batch`).

## Tooling (no VERSION bump) — 2026-12-10 (runner progress bars)
- Runner jobs show progress (bar, %, game i/N, seed/segment, game year, ETA) in the runner window (every 30 s + title) and in `ka.py status`. kg.py runs ticks in 20k chunks (results verified identical) and writes tools/runner/progress/<job>/; new tools/harness/progress.py.

## 0.10.0 — 2026-12-10
- `valueMode: 't130'` is the default (user decision). Fresh 3 seeds: y400 91.3, y500 106.3, y600 119.3 kittens, 0 deaths (0.9.5: y400 81.0). Includes P3 (shipInvest, off), praise-while-blocked, t130 mode. Gate PASS.

## Script (dev, no VERSION bump) — 2026-12-10 (P3 ships/Geodesy)
- New `shipInvest` (default off): shipPlan() builds trade-ship batches when the saved titanium wait beats `shipGainFactor` (6) x their cost; Geodesy valued the same way; valueWS prices iron/Ti/gold/coal/oil (calciners). Safety cap `shipCap` 400 (also for t130 ships). Off in t130 mode. y450 105.3 kittens, 17 mansions vs 88/6.
- ka.py long prints mansion, ship and tiy (titanium per year).

## Script (dev, no VERSION bump) — 2026-12-10 (valueMode t130)
- New setting `valueMode: 't130'` (default 'eta' = unchanged): goals re-ranked by delta time-to-130 (t130 probe model), extra trade ships become a goal; from 40 kittens. y300->y550, 3 seeds: y450 104.3 vs 88.0, y550 112.0 vs 97.7 kittens, 0 deaths, ~3-4 fewer techs. Gate PASS.

## Script (dev, no VERSION bump) — 2026-12-10 (praise while blocked)
- praise(): no longer holds faith for the next religion upgrade when its other price (gold) takes longer than refilling the faith; setting `religion.praiseWhenBlocked` (default on). Same results in 6 test runs; gate PASS.

## Tools — 2026-12-10 (tooling speed follow-up)
- tooling-speed numbers read: cache-every 50/100 change results (DIFF), gain <8% → kg.py default stays 25. BACKLOG item 9 closed.

## Tools/docs — 2026-12-10 (t130 probe)
- tools/harness/probes/t130.js: read-only time-to-130 estimate, housing mix, binding resource, top actions by delta-T (y300 top 3 = ships; y450 top 4 = ships, Concrete Huts, Fascism chain).
- BACKLOG reordered by impact (P3 ships/gold first).

## Docs — 2026-12-10 (era plan)
- docs/ERA_PLAN.md: eras, why we stall at ~100 kittens (titanium/gold, one-step optimizer), structural proposals P1-P5; BACKLOG ordered.

## Docs — 2026-12-10
- Religion check: praise at 95% faith cap (holds for the next religion upgrade); BACKLOG "Praise while blocked" added.

## Docs — 2026-12-05
- Docs cleanup (budgets, summaries, docs/TOOLS.md, docs/archive/); PLAYBOOKS release steps use plain git on the PC.

## 0.9.5 — 2026-12-05 (gold/titanium pricing, minStaySec 100)
- minStaySec default 200 -> 100 (night tuner run 1 + 5-seed check; gate PASS).
- Valuation: resources no job makes (gold, iron, titanium, culture, oil...) now cost income-seconds x nonJobShare (0.2)
  x kittens in costWS, not 1 worker-second per second (temples bought with scarce gold looked 25x cheaper than
  observatories). y300 -> y550, 3 seeds: y450 80.3 -> 88.0 kittens, y550 89.7 -> 98.3 kittens, 27.3 -> 28.7 techs.
- Harness: `ka.py long --set k=v --tag NAME` (settings for long runs; separate save folders per variant);
  tuner range nonJobShare 0.05-0.5.
- Night tuner `ka.py tune --hours N | --until HH:MM` (tools/harness/tune.py; harness only, kittens-auto.js unchanged):
  resumable settings search on the PC runner, opening settings first (time cap 25%, stops when a pass gains less
  than the seed noise, best opening carried forward), then the other settings, then mutations; staged y50 → y200 →
  y400 on seeds 1-3, deaths disqualify, new bests re-checked on seeds 11-12; optional techPath moves (--mode both).
  Morning summary ≤ 10 lines. `tools\runner\night.bat [HH:MM]` queues it.

## 0.9.4 — 2026-12-04 (storage without a cap, craftables as storage)
- Storage without a count cap: storage for a goal is the cheapest mix of storage buildings and craftables (ships →
  harbors, tankers → oil, compendiums → science, manuscripts → culture), limited by a work budget (storageMaxSec,
  storageOtherShare) instead of max 15 buildings. Industrialization now reached by y450 on both test seeds (was
  never); Electricity by y400. y400 77.5 kittens / 24.5 techs (was 80 / 22), y450 80 / 25 (was 81 / 24), y550
  90.5 / 26.5 (was 86 / 24). Gate PASS. ka.py bench shows elec/indu per seed.

## 0.9.3 — 2026-12-04 (Electricity, 20-tick cycle, tooling)
- Science storage from compendiums: a price that also needs compendiums (Electricity 75k science + 85) counts the
  +10 science storage per compendium still to craft, so the tech stays a goal and compendiums get crafted instead
  of waiting forever on 1 temple. Electricity reached ~y405 (was never), 24 techs at y450 (was 22); y400 kittens
  unchanged (80). Settings compendiumCapCredit, storageChain (storage for a storage building's own price, e.g.
  wood storage → libraries; one level; no effect seen yet). Gate identical.
- Script cycle every 20 ticks by default (intervalMs 2000 → 4000; user decision): ~30% less script time, same
  results within seed noise. Harness kg.py --cycle-every default 20; gate baseline fresh 32.25.
- Tooling (harness only): `tools/harness/ka.py` one command with short outputs (status, gate, bench with inline
  variants, long, probe, ledger, run, fixture, speed, profile); fingerprinted fixtures; kg.py timing line and
  --json eval/log. Runner copied from Stuck in Time: heartbeat ("RUNNER CLOSED"), queue-only (max 0), wait for
  several jobs, Python started without a shell (job.py; JSON/quotes survive), 2 jobs at once. ledger.sh and
  longrun.sh removed.
- Mid game: research path extended past Archeology (Physics … Nuclear Fission); compendiums/manuscripts crafted
  toward the next tech from full science/culture; job boost counts only the research items still missing.
  y300→y400: 78 → 80–81 kittens, 20 → 22 techs. tools: kg.py --eval-file; longrun.py save-folder fix.

## 0.9.2 — 2026-12-02 (housing first)
- Housing weight 4 → 8: the next house wins ties more often. Gate: fresh y50 29.5 → 33.0; late game unchanged.

## 0.9.1 — 2026-12-02 (faster start)
- Faster start: new kittens fed by surplus catnip are no longer charged a farmer (huts now beat libraries early);
  log houses are priced before the first mine, so the script builds a mine instead of 1220-wood huts.
  Gate: fresh y50 27.5 → 29.5.

## 0.9.0 — 2026-12-02 (titanium strategy, runner on the user's PC)
- Titanium: zebra trade income estimate (15% + 0.35%/ship chance, (1.5 + 0.03×ships) × volume, ~70% success,
  limited by gold/slabs/catpower); ship goal when mansions or titanium upgrades are unlocked and zebras unmet;
  explorers find zebras once a ship exists; gold kept for zebra trades (it went to naga/lizard trades); extra ships
  from spare plates/scaffolds while titanium is wanted; Archeology on the research path (geologists, Geodesy).
- Job boosts only for each goal's bottleneck resource (29 miners at y200 because slabs were "missing").
- Storage cost included in economy paybacks (a hut needing 82k wood had 1,239-slab warehouses bought for it).
- Near-cap reservations protected when the price fits in storage (431k wood went to beams just below a hut price).
- Harness: effect-cache refresh every 25 ticks (verified identical, ~1.2×), profiler, longrun.py, parallel bench
  pairs; runner on the user's PC (D:\kittens-sim, 12 threads: 8 seeds × 200k ticks in 96 s).
- Long run fresh → y400 (2 seeds): y100 48/47, y200 68/69, y300 68/73, y400 73/77 kittens, 3–5 mansions
  (0.8.3: 67/68 at y400, no mansions).
- Still open: ships stay at 3 (no spare plates/scaffolds) → titanium slow; gold limits zebra trades; culture
  storage for Fascism; Archeology blocked by science storage (65k > 43k cap).

## 0.8.3 — 2026-12-02 (long run to year 400)
- Long-run tool `tools/harness/longrun.sh SEED SEGMENTS` (100-year segments, saves in tools/harness/saves/long-s*/).
- Fix stall (years 200–400 frozen at 56/63 kittens):
  - Economy slot falls back to the next reachable option (the best — a hut needing 82k wood > 48k cap — blocked
    everything while an affordable log house waited).
  - Storage chosen by TOTAL cost to reach the needed cap (count × rising prices, worker-time); goals needing
    more than `maxStorageSteps` (15) storage buildings are skipped (57 libraries were bought for culture storage).
  - Gold is "wanted" only when a goal needs it (35 smelters ran nonstop "for gold").
- Long run (2 seeds): y100 42/49, y200 56/63, y300 (old) frozen; with fixes y400 67/70. Fresh y50: 27.0 (best).
- Next wall: housing is exponential; run 1 needs titanium (mansions, Concrete Huts) → zebras appear only after
  owning ≥ 1 trade ship (Navigation; ship = scaffold + plate + starchart). Culture storage blocks Cultural Exchange
  /Fascism. Not handled yet.

## 0.8.2 — 2026-12-02 (user report: 13 farmers with +37/s catnip in winter)
- Food model fixed to the game's formula (game.calcResourcePerTick): production = (fields × season modifier +
  job output) × global ratios — the season modifier applies ONLY to fields; farmers work at full strength all year.
  Old model treated farmers as ×0.25 in winter → asked for ~4× too many winter farmers.
- Farmers = fewest that keep income ≥ +2% of consumption in the current season (user's rule), all year; the
  "fill the stock before winter" step only when winter can't be positive within the allowed share.
- Fix deadlock: farmer release was limited to −1 per rebalance and the deadband only moved kittens to jobs short
  by ≥ 2 → surplus farmers never moved. Now surplus jobs can always release (≤ 2 moves per rebalance).
- Test (y50 save with 15 farmers): spring 15 → 2–0, winter 8 with income ≈ −3/s (flat stock 12.6k), spring → 0.
- Bench: y50 4 seeds 26.0 (best so far); y100 4 seeds 43.5 (0.8.1: 48.5, seed spread 40–54) — to investigate.

## 0.8.1 — 2026-12-02
- Resource value by need: each resource's worth = goals' unmet need in seconds of income relative to the
  bottleneck (floor `usefulFloor` 0.4; full resources 0.05). Stops overvaluing plentiful resources (mines).
- Panel: legacy 130-kitten housing projection hidden in payback mode; "Best paybacks" line.
- Bench y100, 4 seeds: 48.5 (0.8.0: 47.2) — within noise (seed spread ±5); floor 0.1 → 43.5, 0.8 → 39.5.

## 0.8.0 — 2026-12-02 (user's economy review)
- Fix: goals waiting on a missing source (Iron Axe with no iron income) now count as wanted → smelters run
  (before: built "for iron" but kept switched off).
- Food, user's rule: per season, the fewest farmers that keep catnip income slightly above 0; winter is carried by
  the stock (before winter: enough farmers that the stock at winter start covers winter; in winter: enough to last).
  Farmers at year 50: 15 → 2–5.
- Refining after the bootstrap only for catnip that is literally full (a full stock carries winter).
- Worker stability: minimum stay of one season per kitten (except food), deadband (≥2 or 10%), smoothed weights,
  no instant rebalance on target change.
- Economy in kitten work-time (`economyMode: 'payback'`): cost = worker-seconds; value of production buildings =
  worker-seconds saved per second (ratio/base/autoprod, aqueduct, pasture, workshop via craft flow, minus upkeep);
  new kitten = +1 worker − farmer-time to feed it. The best payback (≤ 4 h) is the goal-level economy candidate,
  replacing the old housing plan pick and fixed support weights (legacy mode kept for comparison).
- Bench: fresh y50 4 seeds 25.0 (legacy 21.0); y100 2 seeds 49.0 (legacy 40.5; 0.4.0 ≈ 34); from y150 +50y 52.5.
  Wood income at y50: 5.69/s (was 0.54).

## 0.7.0 — 2026-12-02 (morning, user idea)
- Switchable consumers (smelters, and any building with upkeep + automatic products): run only as many as goals
  need. Off when no goal needs the products (iron/gold/coal/titanium, incl. via plates/steel) or they are full;
  while goals need wood/minerals, they may burn at most `consumerBudget` (50%) of that income.
- Smelters no longer built by habit (support/spare lists); only via production investment when a goal lacks iron.
  Producer/investment logic now recognizes automatic producers (PerTickAutoprod), not only base producers.
- Bench: fresh 4 seeds 25.2 (unchanged); from y150 +50y: 49.5 (0.6.0: 44.5, 0.5.0: 40), happiness 1.27.

## 0.6.0 — 2026-12-02 (morning)
- Housing upgrades valued by plan savings: re-plans the path to the goal with the upgrade's price ratio (game's
  diminishing returns included), gain = production-seconds saved − upgrade cost. Paying ones get top priority,
  and upgrades that unlock them inherit it (Reinforced Warehouses → Ironwood: ~198M s saved on the y150 save).
- Upkeep floor also catches empty stocks (consumers silently stop at 0): workers = building upkeep / worker output.
- Research share only while science has room (11 scholars were idle at a full science cap at year 200).
- Waste meter (`kgAuto.state.capped`), bench `--load`, saves y200.
- Bench: fresh 200k 4 seeds 25.0 (0.5.0: 24.8); from y150 +50y: 44.5 (0.5.0: 40), happiness 1.15.

- Trade module: explorers (1000 catpower reserved while races remain; one hunter kept for it), trades when goals
  need what a race sells (incl. crafted inputs) or the race's wanted resource would overflow; spare resources only.
- Hunting uses only spare catpower (huntFraction).
- Tuning sweep tool: tools/harness/variants/sweep.json. Findings in NOTES ("Tuning sweep").
- Result: fresh run meets only sharks by year 50 (catpower cap < 1000 until mid-game); from y100 save +50y:
  lizards met, 3 trades (gold-limited: 15/trade, income ~0.004/tick), 37 kittens (≈ 0.5.0).

## 0.5.0 — 2026-12-02 (overnight)
- Stage 3: religion upgrades as goal targets (user's order; Stained Glass/Basilica off unless toggled), praise saves
  faith for the next visible upgrade, Transcend → Adore → Praise routine (keeps praise bonus ≥ 10% after
  transcending), reset modes none (default) / religion only / full (backup to localStorage "kgAuto.backup" + reset),
  reset conditions (kittens ≥ 130, Apocrypha, full housing), "Prepare reset" button.
- Production investment: for far goals, buy a producer of the bottleneck resource if it brings the goal closer
  (never one that consumes the goal's own inputs).
- Crafted ETAs/crafting in batches (only one unit must fit in storage); craft toward every goal candidate with spare inputs.
- Support buildings can't take scarce resources a goal is saving; policy bought as target ignores its own reservation.
- Upkeep worker floor (wood/minerals net ≥ 0); planner rates floored at 2 workers' output.
- Harness: --save-out / --load (saves in tools/harness/saves), scenario religion-rich.
- Bench (fresh, 200k, 3 seeds): 25.7 kittens (0.4.0: 26). From the year-100 save, +50 years: policies tradition,
  monarchy, diplomacy, clearCutting; Theology researched; happiness up to 0.97; 0 deaths.

## (older dev notes)
- Policies module + policy plan (auto/off), reasoned for run 1 (see NOTES "Policy plan"); policies are goal-level targets.
- Producer substitution: a goal whose resource has no income gets a producer building (non-circular, soonest)
  and/or forced workers (e.g. Tradition → culture → amphitheatre → parchment → furs → 2 hunters).
- Craft toward the target (`craftFor`): exactly the missing crafted items when inputs are in stock.
- Hunting counts as fur/ivory income; hunts when a goal needs furs; staged-building effects read correctly.
- Debug hook `kgAuto.dbg` (planner internals).
- 200k ticks: 24 kittens (seed noise vs 0.4.0's 26). 400k ticks (year 100): 34 kittens, 2 policies, 0 deaths.
  Open issue: minerals at 0 while wood piles up at year 100 (log houses need both).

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

## 2026-12-11 harness: sim Phase 2 (251874e)
Variable jump N=min(max, season end, festival end, kitten, catnip); one script cycle per jump; `kg.py --sim-shim` (job-weight EMA alpha=1-0.8^(N/20), per-cycle meters scaled by N/20); first-jump priming (no measurable effect). Sim-only; script/real path unchanged.

## 2026-12-11 harness: sim Phase 3 (244720a)
`ka.py simcheck` (real vs sim long reports, SIMULATOR_PLAN §5 thresholds) and `long --sim [--jump --sim-shim]`. y300 sim vs real p5off: PASS (kittens <=2%, k130 588 vs 584, 0 deaths). Ranking test still open. Dev-only; script unchanged.

## 2026-12-11 sim Phase 3 ranking test
5 past A/B pairs replayed in sim (jobs simrk_*, 3 seeds, 0 deaths): 3 pass, planJobs wrong winner (41 y off), bundle censored (ff0 128/126/124 kittens at y750); accepted as PASS by user. Added project hook `.claude/settings.json` + `.claude/hooks/block_runner.py` (runner commands only via `quick`). Details: EXPERIMENTS "Sim ranking test".

## 2026-12-11 gold measured + goldValue flag matrix (0.10.7)
`goldValue` flag added (default off, 0.10.7): gold measured and binds at y300-400, but sim +32 y worse. Flag matrix (fullValue/shipInvest/planJobs/cultureGoalDT): no gain; all flags stay off.

## 2026-12-11 strategic review before first reset (docs only)
Planner review: 0.10.7 safe (0 deaths), not yet optimal. BACKLOG now holds 7 ordered steps (from-zero baseline, `leaderTrait`, tuner on T(130)+sim, plateau diagnosis, chainPlanner 6-seed retest, doc fixes, pre-reset checklist). No code change.

## 2026-12-11 B1 from-zero baseline + B5 chainPlanner retest (no code change)
Sim from zero (0.10.7, 6 seeds): T(130) 630.2 avg, 0 deaths, kittens y100 47 / y200 68 / y300 79; y300 saves via `--fixture y300:1|2`. `chainPlanner` 6 seeds from y300: ON 590.5 vs OFF 632+; stays ON. BACKLOG renumbered (next = `leaderTrait`).

## 2026-12-11 release 0.10.8 (leaderTrait default wise)
VERSION 0.10.8: leaderTrait default `wise` (sim -20 y, user decision 2026-12-11); gate run for release to main.

## 2026-12-17 docs
- Native simulator plan written (`docs/plans/native-sim.md`, P0-P8 + Rust/WASM stage); BACKLOG 2 active first. Docs only, main still 0.10.10.
