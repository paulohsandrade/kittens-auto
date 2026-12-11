# Plan: gold check (BACKLOG 4) + combined default-off flags (2026-12-11, planner)

Win rule (both parts): T(130) avg lower, 0 deaths, y400 not lower. Sim = screening only; real runner judges.
Noise: real T(130) seeds spread ~25 y (573-598), so a real win needs avg <= 574 (base 584) on 3 seeds.

## Part A - Gold: measure first, build only if gold binds
Facts (grep, no full read): default is t130 mode with `shipInvest` off, so `p3On()` (kittens-auto.js ~1745) is
false: `geodesyPays` (~1814) and the P3 block in `valueWS` (~788) never run. The T130 model (~1505) already
counts gold as a zebra-trade input. Open question: is gold ever the limit on zebra trades after y300?

1. (quick, runner) Gold ledger + probe, zero code:
   `bash tools/runner/run.sh goldled "python tools/harness/ka.py ledger --load y300 --ticks 400000 --res gold"`
   `bash tools/runner/run.sh goldprobe "python tools/harness/ka.py probe \"({gold:game.resPool.get('gold').value,goldMax:game.resPool.get('gold').maxValue,goldTick:game.getResourcePerTick('gold',true),tradeGold:game.diplomacy.getGoldCost(),geodesy:game.workshop.get('geodesy').researched,geologists:game.village.getJob('geologist').value,year:game.calendar.year})\" --load y300 --ticks 400000"`
   Done: one line each. Gold binds if gold sits near 0 (not at cap) and gold/year < trades/year x tradeGold.
2. Decision: if gold does NOT bind -> close BACKLOG 4 ("measured, not a bottleneck"), log in EXPERIMENTS, stop.
3. If gold binds (worker/main Sonnet): add flag `goldValue: false` in settings next to `geoShare` (~139):
   - `valueWS` ~788: change `if (S.shipInvest && !S.fullValue)` to `if ((S.shipInvest || S.goldValue) && !S.fullValue)`
     (prices calciner/smelter/oil-well output of iron/Ti/gold/coal/oil).
   - job weights (grep `baseJobWeights` uses): when `S.goldValue` and Geodesy researched and gold < 20% of cap,
     geologist weight x `goldGeoBoost` (new setting, 4).
   Commit `goldValue flag (off): ...`.
4. (quick) Sim screen:
   `bash tools/runner/run.sh goldsim "python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000 --sim --jump 300 --sim-shim --set goldValue --tag _goldsim"`
   Compare with the base sim run from Part B step 1. If sim T(130) >= 10 y better, run the same without
   `--sim --jump 300 --sim-shim` and tag `_goldreal`. Else stays off.

## Part B - All default-off flags together (6 sim runs, then 1-2 real)
Flags: y300+ economy: `shipInvest`, `planJobs`, `cultureGoalDT`, `fullValue`. Opening (fresh only):
`openingWoodFirst`, `constructionEarly`, `openingFoodCap` (already screened fresh, A+B+C 31.5 vs 32.25, no gain).
Base command (quick, one job each, ~80 s each):
`bash tools/runner/run.sh mxN "python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000 --sim --jump 300 --sim-shim --set <SET> --tag _mxN"`

| job | SET |
|---|---|
| mx1 | (no --set: base) |
| mx2 | fullValue,shipInvest |
| mx3 | fullValue,planJobs |
| mx4 | fullValue,cultureGoalDT |
| mx5 | shipInvest,planJobs,cultureGoalDT,fullValue |
| mx6 (fresh) | drop `--load y300`, use `--segments 6 --ticks 400000 --jump 100`, SET = openingWoodFirst,constructionEarly,openingFoodCap + best of mx2-mx5 |

Reason for pairs: `fullValue` was the only near-neutral loser (+3 y); the others may need its wider valuation.
Steps: 1. quick runs mx1-mx5 one by one (runner is serial), reports T(130)/y400/deaths per seed.
2. Any run with sim T(130) >= 10 y better than mx1 and 0 deaths -> mx6 and a real confirm (same line, no sim
args, tag `_mxNreal`). Close calls (<= 20 y) always go to real. 3. Nothing wins -> log one EXPERIMENTS entry
"combined flags no gain", flags stay off; consider deleting dead flags later (ask user).
If a job fails: rerun once; if again, report the last 10 lines of the runner log, do not debug in main chat.

## Questions for the user
- Part A: OK to run the 2 measuring jobs first and only code if gold is a real limit?
- Part B: OK to spend ~6 sim runs (~10 min) + up to 2 real runs (~15 min each)?
