# Backlog

Top = next. Each item: what, why, metric. Finished items → CHANGELOG.md; old details and history →
docs/archive/BACKLOG-2026-12.md. Questions for the user go under "Open questions".

## Priority by impact (user decision 2026-12-10) — top = next
Goal: shortest total time to 130 kittens, T(130) (user 2026-12-10). Ordered by expected T(130) gain per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Old "Now"
numbers in brackets (details in the archive).
1. [x] **P3 — titanium/gold supply** — done 2026-12-10 (dev, `shipInvest` default off): y400 ships 265, Ti/y 121
   vs 6, y450 mansions 17, kittens 105.3 vs 88; user decides default on (or t130 mode, same level).
2. [x] **P1 step B — delta-T ranks goals** (`valueMode: 't130'`) — done 2026-12-10; ON by default since 0.10.0
   (user 2026-12-10).
3. **P2 — milestone chain planner** — built 2026-12-10 (dev, `chainPlanner` default off), targets MISSED in 2 runs
   (y550 115.3 vs base 119.0; Mechanization ~y485-525 either way). Real limit: storage. Science cap ~85-105k vs
   115k/125k; culture cap ~5.5k vs Fascism 15k. User chose (b) 2026-12-10: P2b storage goals, plan
   docs/plans/p2b-storage.md. P2b built 2026-12-10 (`storageBoosters`: ziggurats + Basilica, default off):
   culture route now ~10 y of work, but 2 runs still MISSED (y550 116.3/115.3 vs 119.0; factory never built,
   Mechanization y458-513). New limit: factory titanium/plates vs mansions, and science. EXPERIMENTS "P2b".
   3b. **First factory for Fascism** (user 2026-12-10: "Fascism is very much worth it", expects this to get in).
   Rule: once Mechanization is in, save titanium/plates/concrete for exactly 1 factory (only to unlock Fascism,
   not for crafting), ahead of mansions/ships; then adopt Fascism when culture allows (`storageBoosters` helps).
   Proof: factory + Fascism soon after Mechanization, y550/y600 kittens > base, 0 deaths.
   Status 2026-12-10: built (`firstFactory`, off). Alone: no Fascism (culture cap), T(130) +29 y. With
   storageBoosters: Fascism y543-570, T(130) 721 vs 742 (-21 y) but s2 +139 y (lost Concrete Huts). EXPERIMENTS "3b".
   3c. **firstFactory + storageBoosters + save concrete for Concrete Huts.** Proof: T(130) sooner than base on
   all 3 seeds, 0 deaths. The user decides the defaults.
   Status 2026-12-10: built (`ffSaveHuts`, off). T(130) 604 vs base 742 avg (-137 y), 0 deaths; s1 -288, s3 -145,
   s2 +21 y (607 vs 586). EXPERIMENTS "3c". ON by default since 0.10.4 (user 2026-12-11).
4. [x] **Praise while blocked** — done 2026-12-10 (dev), gate PASS.
5. **P5 — plan-driven jobs.** Probe: fixed jobs make T(130) ~6x worse than free jobs, so job choice matters.
   Proof: fewer cap/limit stalls, y400 kittens not worse.
6. **P4 — full value function** (all resources + happiness). Proof: y400 kittens >= 84.
7. **Opening book (early speed)** [Now 1]. y50 33 kittens; settings sweep is exhausted, needs structural changes
   (e.g. earlier Construction/lumber mills, wood upgrades sooner). Metric: gate `fresh` (y50 kittens), years to
   50 kittens. Happiness ~0.57 at y50 is accepted (DECISIONS).
8. **Night tuner runs** [Now 0b]. Tune settings after the structural changes above land (tuning first would be
   wasted). Tuner built: `ka.py tune --hours N | --until HH:MM` (rules in DECISIONS; design in the archive).
   Mode 3 (opening book) not built.
9. [x] **Tooling speed follow-up** — done 2026-12-10: cache-every default stays 25.
10. **Culture storage** [Now 4] — reopened 2026-12-10 (user, option b) as part of P2b (item 3):
   ziggurats (need 1 megalith to unlock) + Basilica. Built as `storageBoosters` (off; see item 3).
11. **Gold: Geodesy/geologists, calciners** [Now 3]. Geologists make gold after Geodesy (village.js ~120); oil
   wells/calciners never built (valueWS counts only wood/minerals/science/catnip). Metric: Geodesy reached,
   zebra trades/year.
Done: P1 step A — t130 probe (2026-12-10); research stall [Now 0] mostly done (0.9.3).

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
