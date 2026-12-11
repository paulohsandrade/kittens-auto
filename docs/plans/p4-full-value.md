# P4 — full value function (plan, 2026-12-11)

Flag `fullValue: false` (settings, next to `shipInvest` line 123). Off = byte-identical behaviour.

## Why
`economyOptions()` (821-849) only lists an invest building if `valueWS(b) > 0` (756-787). valueWS counts wood/minerals/science/catnip (+5 non-job resources if `shipInvest`), so temples, amphitheatres, smelters, magnetos, reactors, observatories never compete with huts. The winner is then rescored by T130 delta (`rescore`, tier 2), so T(130) still decides the final pick.

## Weights (one unit everywhere: worker-seconds per second)
- price(n) = `costWS([{name:n,val:1}])` (job resource: 1/wsRate; non-job: nonJobFactor/income). Infinite -> skip n.
- shadow price u(n) = `usefulness(n)` (bottleneck of goal needs = 1, others need-time/max, capped -> 0.05), but floor `fullValueFloor` (0.1) for resources outside the old four.
- T(130) link: `needTimes()` also merges the base-resource bill of T130's cheapest housing mix to 130 (`fullValueT130Needs`, on with the flag), so resources the 130 plan lacks get u near 1.
- happiness: every employed kitten produces 1 WS/s at current happiness h; +dh gives dh/h more. Value = dh/h x sum over jobs (j.value x u(job resource)).

## Steps
1. Settings: `fullValue:false, fullValueFloor:0.1, fullValueHappyK:1, fullValueGlobalK:1, fullValueT130Needs:true`.
2. T130 (`plan` ~1467, `T0` ~1517): in `T0()` after `plan`, store `base.needs = expand(snap(), needs of the chosen mix)` (make `plan` return `{T, needs}`; keep callers using `.T`). Export `needs: () => (T0().needs || {})`.
3. `needTimes()` (719-738): if `S.fullValue && S.fullValueT130Needs && t130On()`, also `add(name, need, 0)` for each T130 need (wrap in try/catch).
4. `usefulness(name)` (739-745): add param `floor` (default `S.usefulFloor`).
5. New `happyDelta(b)` above valueWS: return 0 unless effects have nonzero `happiness` or `unhappinessRatio`. Cache per `b.name` + needTimesKey. Probe: save `val,on`; `b.val++; b.on++`; `game.updateCaches(); game.village.updateHappines()`; read `game.village.happiness`; restore in `finally` + same two calls. Return h1-h0.
6. New `valueFull(b, wanted)`: `v = valueWS(b, wanted)` (shipInvest block skipped when fullValue: change line 772 to `if (S.shipInvest && !S.fullValue)`). Then:
   - energy guard: if `e.energyConsumption > 0` and `energyProd - energyCons < e.energyConsumption` -> return 0.
   - for each name in `game.resPool.resources` not in OLD4 and not catnip: p = price(name), skip if !finite; u = usefulness(name, S.fullValueFloor);
     prod = sum of `PerTickBase, PerTickAutoprod, PerTickProd, PerTick` -> `v += prod*tps()*(1+eff(name+'Ratio'))*p*u`;
     ratio `name+'Ratio'` -> `v += ratio*max(0,perTick(name))*tps()/(1+eff(name+'Ratio'))*p*u`;
     con `PerTickCon < 0` -> `v += con*tps()*p` (no u, like today).
   - global `magnetoRatio`+`productionRatio`: `v += K_g * r/(1+eff(key)) * sum_n max(0,perTick(n))*tps()*price(n)*u(n)` (n != catnip, finite price).
   - happiness: `v += K_h * happyDelta(b)/h * sum_jobs j.value*u(res)` (res from inverted JOB_BASE, farmer->catnip, else floor).
7. `economyOptions` line 841: `const v = S.fullValue ? valueFull(b, wanted) : valueWS(b, wanted);`. Add `valueFull, happyDelta` to `dbg` (2996).
8. Commit (quick). Bench via runner: `long --load y300 --seeds 1 2 3 --segments 9 --ticks 200000` ON vs `p5off`; log EXPERIMENTS "P4 fullValue"; gate.

## Done when
T(130) < 584 avg, y400 >= 84, 0 deaths, gate PASS. If worse: retry with `fullValueT130Needs:false`, then `fullValueFloor:0.02`; log each.

## If a step fails
- Probe throws / NaN: return 0 for that term, log once.
- Slow ticks: cache valueFull per building per needTimesKey.

## Risks
Temples/amphitheatres stealing the slot from huts (rescore should catch); new consumers draining iron/oil; energy deficit; starvation unaffected (food tier 1 unchanged).

## User decisions
Turning `fullValue` on by default (after bench).
