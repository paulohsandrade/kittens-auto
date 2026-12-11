# Fast simulator plan (BACKLOG 0) — planner 2026-12-11, approved by user 2026-12-11

Model = **screening only**. Gate and final benches stay on the real game (DECISIONS).

## 1. Decision in plain words
Keep the real game code and the real `kittens-auto.js`; replace only the **tick loop**.
Today the harness calls `game.tick()` once per tick (0.2 s game time) and the script every 20 ticks.
The simulator instead **jumps**: it computes per-tick rates once, adds `rate × N` to every resource,
handles what happens at the jump boundary, then runs one script cycle. N is chosen so nothing
"interesting" happens inside the jump (a resource fills or empties, a season ends, a kitten arrives…).

The game already ships this idea: `game.time.applyRedshift(days)` (offline progress, `js/time.js:191`)
calls `resPool.fastforward`, `village.fastforward` (kitten arrivals + skills in bulk via
`sim.update(kittensPerTick, times)`), `bld/workshop/space/religion.fastforward`. We reuse those pieces,
but NOT `applyRedshift` as-is, because it has gaps that matter for us (verified in source):
- `resPool.fastforward` skips catnip when its rate is negative (no winter deficit, no starvation) and adds
  only `perTickCached`, not converter consumption (`getResourcePerTickConvertion`: smelters eat wood/minerals).
- `calendar.fastForward` only moves whole years; days/seasons/festivals/daily events are not advanced.

**Options:** C chosen = real game + jump integrator (10-30x). C has zero copies of game data or script logic and runs in the existing Chromium harness (same saves, seeds, fixtures, runner). Rejected A (fake `game` object: high drift) and B (policy port in Python: very high drift; only route to ~500x). Option table: archived.

## 2. Rule inventory (summary; full per-tick table and `game.*` grep archived)
- **Reused unchanged (game does it):** prices, effects/caches, unlocks, UI-controller buying, crafting, trade/explore/hunt/praise, policies, religion, space/time/void, challenges, prestige, storage caps, happiness, leader effects.
- **High impact, jump must reproduce:** resource production + converters + caps; seasons (step never crosses a season); starvation (step ends when catnip hits 0); kitten arrivals and skills (`sim.update`, bulk); `updateCaches` after each script cycle.
- **Medium:** happiness and luxury upkeep; festivals and daily events (`calendar.tick()` ×N); ambassadors; building, workshop and pollution fast-forwards.
- **Low:** space, chronoforge, void, necrocorns, crypto, antimatter, etc.: call the existing fast-forwards; validate only if a run reaches them.
- **Script needs:** the jump keeps `game.ticks` (script clock `gameNow()`), the calendar and `perTickCached` (`updateResources()`) current.
- **Sim-only shim (default off):** job-weight EMA `prev*0.8 + new*0.2` (L2287) becomes `alpha = 1-0.8^(N/20)`; waste/idle meters weighted by N.

## 3. Design of one jump
New file `tools/harness/sim/jump.js` (injected like scenarios) defines `window.__kgJump(maxN)`:
1. `updateResources()`; read rates with conversion for every unlocked resource.
2. N = min of: `maxN`; ticks to season end; per resource ticks to cap (rate>0) or to 0 (rate<0);
   ticks to next kitten (`(1-nextKittenProgress)/kpt`); festival end; observe window open → N = 1 cycle now;
   script hint `kgAuto.state.target.eta` (Phase 4). Floor 20 ticks (today's cadence) unless catnip < 0 soon.
3. Integrate resources (incl. converters); `sim.update(kpt, N)`; `actionAmbassadors(N)`; `updateHappines()`;
   `bld/workshop/space/religion.fastforward(N/10)`; `calendar.tick()` ×N; `game.ticks += N`.
4. If catnip hit 0: one real `game.tick()` (starvation path stays exact).
5. Caller (`RUN_JS` in `kg.py` with `--sim`): loop `jump → kgAuto.cycle() → updateCaches()` until tick target.

## 4. Build order and effort (1 session ≈ one /next chat)
| Phase | Smallest useful slice | Done when | Effort |
|---|---|---|---|
| 0 Spike | `jump.js` with fixed N=20, `kg.py --sim`, `--no-script` | runs y0→y50; prints speed | 1 session |
| 1 Differential test | `ka.py simdiff SAVE`: same save, 1 year, real vs jump(N=20), no script; list every resource >1% off | diff <1% on y100/y300/y600 saves; each miss traced to a rule in §2 and fixed | 1-2 (DONE 2026-12-11: <1%, no fix) |
| 2 Event jumps | variable N (§3 step 2), EMA/meter shim (sim-only flag), script on | fresh y0→y600 runs; deaths 0; speed ≥10x | 2 |
| 3 Validation + tooling | `ka.py simcheck` (§5), `bench/long --sim` via runner | §5 thresholds pass, report in EXPERIMENTS | 1-2 |
| 4 Optional speed | target-ETA hint, profile `cycle()` cost in sim | ≥30x on y300→y600 | 1-2 |
Total 6-9 sessions (Sonnet; planner only if Phase 1 shows a gap nobody understands).

## 5. Validation (per game phase)
References already on disk: `tools/harness/out/long-*.txt` (per-50y lines: kittens, techs, huts, logH,
mansion, policies, ships, idle%, cap%, milestones `indu/mech/fact/conc/fasc/k130`), saves
`tools/harness/saves/local/long-s1*/y100…y750.txt`, `saves/keep/`, fixtures `saves/local/fix/s<seed>/`.
Method: run the model with the same script version, settings and seeds (1-3) from fresh and from y300/y400
saves; compare per 50-year mark. Real-run noise today: T(130) 570-606 (±~20 y).

"Too far off" (model mean vs real mean, same seeds):
- kittens at y100/y200/y300/y400/y500: within ±8% each;
- T(130) and milestone years (indu, fact, conc, fasc): within ±25 y or ±5%, whichever is larger;
- techs count per mark: within ±2; huts/logH/mansion: within ±15%; deaths: 0 when real is 0;
- **ranking test (the one that matters for screening):** replay 5 past A/B pairs from EXPERIMENTS
  (base vs `firstFactory+storageBoosters`, `planJobs` on/off, `cultureGoalDT` on/off, `chainPlanner` on/off,
  `fullValue` on/off). Pass = same winner in ≥4/5 and no pair where model and real disagree by >20 y.
Fail after Phase 3 fixes → user decides: fix, restrict the model to early game, or drop it.

## 6. Speed expectation
Real: ~41 ms per 200 ticks. Jump: ~0.8 ms script + ~0.5 ms per step. Step 200 → ~30x; step 20 → ~3x; step 1000 (late game) → ~100x. 500x needs option B.

## 7. Open questions for the user
1. Accept ~10-30x (not 50-500x) in exchange for no rule/script copies? **Answered** (plan approved by user 2026-12-11).
2. OK to add small sim-only switches to `kittens-auto.js` (EMA time scaling, wake hint), default off so the real game is unchanged? **Open.**
3. Accept the kill rule in §5 (ranking test fails → decide fix/restrict/drop)? **Answered** (plan approved by user 2026-12-11).

## 8. Day batching (Phase 0 follow-up, planner 2026-12-11)
Finding (`js/calendar.js`): `onNewDay` ends with `game.upgrade({policies:["authocracy"]})`, which (`game.js:6096`)
runs `updateCaches()` **twice** → ~0.55 ms/day = the whole 0.058 ms/tick. The rest of `onNewDay` is a few
`getEffect`+`rand` calls (µs). So keep every daily draw exact; drop only those two rebuilds per day. `calendar.fastForward` is NOT reused: it uses `Math.round(days×chance)`,
so short spans (20-200 ticks) always give 0 starcharts/meteors (biased), and it also moves years.

| Item (y0-y600, no prestige) | Treatment |
|---|---|
| festivalDays countdown, festival end | exact (real `onNewDay`); jump still capped at festival end (§3) |
| astro event → starchart + science | exact draw; window opened inside a jump → sim calls `observeHandler()` at once if script `observe` is on (the script clicks every 20 ticks anyway); with `--no-script` let `observeRemainingTime` run out → `observeTimeout()` (game's own auto chance) |
| meteors (minerals/science/iron), rifts, ivory meteors, alicorns | exact draw per day (cheap) |
| weather + pasture effect (`onNewSeason`), `onNewYear` | exact, real code (rare; their `game.upgrade` stays) |
| relic/void/necrocorn/pacts/blackPyramid/elders/sharkScribes/crypto/IW/pacifism/unicornTears | run as-is; all 0/no-op in our range |
| authocracy `rankLeaderBonusConversion` | recomputed once per jump, before `g.update()` (resources only change at jump granularity in the sim) |

Design steps (all in `sim/jump.js`, sim-only):
1. During the `calendar.tick()` ×N loop, temporarily replace `game.upgrade` with a filter: if the list is
   exactly `{policies:["authocracy"]}` do nothing; otherwise call the original (season/year calls stay real).
2. Once per jump, before `g.update()`: `p = science.getPolicy("authocracy"); p.calculateEffects(p, g)`.
3. In the tick loop, after each tick: if `observeRemainingTime > 0` and script observe on → `observeHandler()`.
4. Keep `calendar.tick()` ×N (~1 µs off-boundary; no calendar code copied). Cheap win: no-op the network timer
   handlers (`server.refresh`, heartbeat, bcoin, `checkForUpdates`); keep the per-jump `updateCaches` handler.

Expected speed (y0→y50, script on): jump(20) 1.47 → ~0.4 ms. N=20 ≈ 20k ticks/s (~4x real; was 2x);
N=100 ≈ 80-90k (~17x); N=200 ≈ 150k (~30x). No-script N=20 ≈ 50k. Beyond N=20 the gain needs Phase 2
(script runs once per jump, not every 20 ticks).
Risks: stale effects inside a jump (none change without a build); RNG order differs from real, so compare seed
means, never tick-by-tick; a game update adding work to `onNewDay` (re-grep it). Phase 1: simdiff adds starchart/
meteor totals (3-seed means, ±10%). Phase 2: drop "observe → N=1"; festival/season caps stay; ≥10x reachable at N≈100.
