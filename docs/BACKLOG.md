# Backlog

## Priority by impact (user decision 2026-12-10) — top = next
Ordered by expected gain in kittens/techs per effort, using the t130 probe (EXPERIMENTS "t130 probe"). Details of
each item are in the sections below (old numbers in brackets).
1. [x] **P3 — titanium/gold supply** — done 2026-12-10 (dev, `shipInvest` default off): y400 ships 265, Ti/y 121 vs 6, y450 mansions 17, kittens 105.3 vs 88; user decides default on (or t130 mode, same level). [Now 2+3]. Ships (and gold producers: geologists via Geodesy, calciners) as payback
   investments; drop maxShips. Probe: ships are the top 3 actions at y300 (up to ~630 years saved), top at y450.
   Proof: ships >= 150 by y400, titanium income x3, mansions >= 15 by y450 (now 6-7).
2. [x] **P1 step B — delta-T ranks goals** — done 2026-12-10 (dev, default off): y450 104.3, y550 112.0 vs 88/97.7; ON by default since 0.10.0 (user 2026-12-10). (setting `valueMode: 't130'`, default off). Reuses t130.js logic, so every
   later choice is ranked by time to 130. Proof: y450 >= 95 kittens, y550 >= 110, 0 deaths; gate passes.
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
4. [x] **Praise while blocked** [Later] — done 2026-12-10 (dev): praise when gold is slower than the faith refill; no change in tests, gate PASS. Small fix, quick win: faith is held at cap while a religion upgrade waits on
   gold. Metric: faith spent/year, no regression on the gate.
5. **P5 — plan-driven jobs.** Probe: fixed jobs make T(130) ~6x worse than free jobs, so job choice matters.
   Proof: fewer cap/limit stalls, y400 kittens not worse.
6. **P4 — full value function** (all resources + happiness). Proof: y400 kittens >= 84.
7. **Opening book (early speed)** [Now 1]. y50 33 kittens; settings sweep is exhausted, needs structural changes.
8. **Night tuner runs** [Now 0b]. Tune settings after the structural changes above land (tuning first would be wasted).
9. [x] **Tooling speed follow-up** [Now -1] — done 2026-12-10: cache-every 50/100 DIFF, default stays 25. No gameplay gain; saves runner time only.
10. **Culture storage** [Now 4] — reopened 2026-12-10 (user, option b) as part of P2b (item 3):
   ziggurats (need 1 megalith to unlock) + Basilica. Built as `storageBoosters` (off; see item 3).
Done: P1 step A — t130 probe (2026-12-10, EXPERIMENTS "t130 probe"); research stall [Now 0] mostly done (0.9.3).

Priority order, top = next. Each item: what, why, how we'll know it worked (metric).
Move finished items to CHANGELOG.md. Questions for the user go under "Open questions".

## Details (old "Now" list; order is set above)
-1. [x] DONE 2026-12-10 (cache-every 50/100 DIFF → default 25 kept; see EXPERIMENTS). **Tooling follow-up.** `bash tools/runner/wait.sh tooling-speed`
   → speed numbers. If cache-every 50/100 prints SAME on all seeds, make it the kg.py default and re-run
   `ka.py gate` (numbers must stay identical). cycle-every 20: done (default since 2026-12-04, user decision).
   Bigger options (not built): one browser for several games (saves start-up only, ~5–10% on gate), Node runner
   (1–2 days, start-up only).
0. **Mid-game wall = research stall (found 2026-12-02).** From y200 to y400 only 1 new tech; every stalled goal
   waits on science storage (observatories) while log houses (×1.15 price, 43 built) get too expensive.
   2026-12-03: three fixes (EXPERIMENTS "Mid-game research stall") → y400 80–81, 22 techs. Now blocked by
   Electricity's science storage (75k > 72.6k): resolver picks temples; libraries need more wood storage first
   (user: libraries/academies matter for storage). 2026-12-04 DONE on dev: compendiums count as science storage
   (Electricity ~y405, 24 techs y450) + storage chain (no effect yet). Release 0.9.3 (main chat). Next wall:
   Industrialization 100k science (DONE 2026-12-04: storage budget, reached by y450) and culture → manuscripts
   (compendium pace ~1/year). Ideas: allow more storage steps for path techs; culture buildings.
0b. **Night tuner (`ka.py tune --hours N | --until HH:MM`)** — BUILT 2026-12-04 (tools/harness/tune.py; HANDOVER Tools,
   PLAYBOOKS "Night run"). Next: run nights, review the summary, verify winners with bench/gate, release. Mode 3
   (opening book) not built. Design approved by the user 2026-12-04 (rules in DECISIONS).
   Overnight loop on the PC runner, no AI/tokens: mutate settings, play seeds, score, keep best, repeat until the time
   limit; morning summary ≤ 10 lines (top 3, gain vs current, real or noise). Only settings/orders, never code, never
   main; stops cleanly if the runner closes.
   - Score: more kittens and techs at y50, y200, y400 vs current. Any death in any seed disqualifies the variant.
   - Staged: a variant goes to y200 only if its y50 average ≥ (best so far − ~1 kitten) on the same seeds; same rule
     y200 → y400. Same seeds for all variants; winners re-checked on unseen seeds.
   - Settings: each has a declared range (from its meaning in code); weights mutate by ×0.8/×1.25; the range widens
     if the best sits at its edge. Step 1: one-at-a-time sweep to find which settings matter; then mutate the
     important 4–6 together.
   - Mode 2, research order: move techPath entries a few places, only to positions where prerequisites come first;
     no hard price rule, the score judges.
   - Mode 3 (later), opening book: fixed first ~20–30 purchases, then normal logic. Metric: time to milestones
     (10/15/20 kittens, first key techs), sooner wins; 2–3 seeds; hard limit y50; winners get a y50 check.
   - Ideas to evaluate (user chat): two-stage screening, early stop, result cache by fingerprint, cheaper model for
     routine subagents, `ka.py experiment` auto-logging, code map, archive old EXPERIMENTS.
1. **Opening book (early speed).** Run 1 is too slow at the start (27 kittens at y50; user's pace ≈ 130 kittens by
   y325–430). Write a scripted opening from the user's experience, then tune it with automated parameter search
   on the PC runner. Metric: gate `fresh` (y50 kittens) and years to 50 kittens.
   Progress 2026-12-02: valuation fixes (0.9.1) + housingWeight 8 (0.9.2) → y50 33.0 (was 27.5).
   Happiness ~0.57 at y50 is accepted (DECISIONS). Settings sweep is exhausted (EXPERIMENTS); further gains need
   structural changes, e.g. earlier Construction/lumber mills, or wood upgrades sooner. Measure years to 50 kittens.
2. **More ships as an investment.** 2026-12-05: at y450 ships 62 (maxShips 60), 4.9k starcharts idle, titanium
   income ~0; maxShips 250 alone did nothing (plates/scaffolds never spare) -> needs ships valued as a payback
   investment (titanium per trade = (0.15+0.0035 s)(1.5+0.03 s), diplomacy.js ~965). Ships stay at 3 (only spare plates/scaffolds) → titanium slow.
   Treat ships as payback investments. Metric: titanium/year and mansions by y300.
3. **Gold + Archeology/Geodesy chain.** 2026-12-05: gold (0.22/s from smelters) is the wall after Industrialization
   (zebra trades + temples). Partly fixed: non-job resources priced properly (nonJobShare, y550 +8.6 kittens).
   Next: geodesy (titanium 250) -> geologists make gold (village.js ~120); oil wells/calciners never built
   (valueWS counts only wood/minerals/science/catnip; calciner = 0.15 iron + 0.0005 titanium per tick). Archeology blocked by science storage (65k > 43k cap); gold limits zebra
   trades. Metric: Geodesy reached, zebra trades/year.
4. **Culture storage for Cultural Exchange / Fascism.** Metric: Fascism adopted by y200.

## Later
- [x] Runner progress bars — done 2026-12-10 (tools/harness/progress.py; runner window + `ka.py status`, see TOOLS.md).
- Regression baselines from the PC (gate.py --update after each release).
- Nightly long run as a scheduled task (only if credits allow).
- Run 2+ goals (after 60 paragon).
- Praise while blocked (user request 2026-12-10): `praise()` holds faith at cap for the next religion upgrade even
  when that upgrade waits on gold (Golden Spire, Sun Altar), wasting faith. Praise anyway when a non-faith price is short.

## Open questions for the user
- (answered 2026-12-02) User has no opening build order (played once, long ago) → we design it from game data
  and tune it by parameter search. Diagnosis in EXPERIMENTS.md "Opening diagnosis".

## User requests 2026-12-04 (after 0.9.3)
- No hard cap on storage buildings (today max 15; the game will need far more). Proposal: decide by payback -
  build storage when it unlocks a goal on the path (tech/building) and its price is worth less than the time it
  saves; any count limit becomes a tunable "max payback time" that scales with income (tuner can set it).
- Count every bonus that craftable items give (compendiums -> science storage is done; also ships and any other
  craftable with effects): read the exact list from the game source (workshop.js), and treat crafting as an
  option next to buildings when planning storage/production.

- DONE on dev 2026-12-04 (both): budget storageMaxSec 40000 (techs) / storageOtherShare 0.06 (others), greedy
  storage mix incl. craftables (GAME_FACTS "Craftables with bonuses"). Industrialization by y450; y400 kittens
  80 → 77.5 (techs 22 → 24.5). User to accept the trade-off; night tuner to tune the two settings.