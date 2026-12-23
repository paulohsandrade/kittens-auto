# Archived HANDOVER text

## docs/HANDOVER.md as of 2026-12-05 (verbatim, before cleanup; device-shell/bundle instructions in it are obsolete)

# Handover — Kittens Auto (read after CLAUDE.md)

**2026-12-05: main = dev = 0.9.5** (gold/titanium pricing nonJobShare 0.2 + minStaySec 100; gate PASS y50 33.25, late 61.5).
Night tuner run 1: no clear winner (EXPERIMENTS). Next: NEXT_PROMPT "Titanium/gold producers"; a night run re-centres on the new defaults.

## State 2026-12-04 (end of the second chat)
- **main = dev = 0.9.3** (released 2026-12-04, gate PASS; commit 5e5e948 + backlog d8d1d8f). Script cycle 20 ticks.
- Done in that chat (details: CHANGELOG, EXPERIMENTS, DECISIONS):
  - Start of the game: housing valuation (surplus catnip feeds new kittens; log houses priced before the first mine),
    housingWeight 4→8 after a 13-setting sweep. Fresh y50: 27.5 → **33.0** kittens (released 0.9.1, 0.9.2).
  - Luxuries/hunting early ≈ break-even (DECISIONS). Early Lizard trading already done by trade(); math in GAME_FACTS.
  - Long run 0.9.2: y100 50–54, y200 69–70, y300 74, y400 78–79. Wall = research stall.
  - Mid game (dev): techPath extended past Archeology; compendiums crafted toward the next tech from full
    science/culture; job boost counts only missing research items. y300→y400: 78 → **80–81** kittens, 20 → 22 techs.
  - Workflow: work on the PC copy, git via g.sh, push via bundle (CLAUDE.md "Where we work").
- 2026-12-04 (subagent): Electricity block fixed on dev — held compendiums count as science storage (+10 each,
  workshop.js); storage chain added (wood storage → libraries; no effect yet). Electricity ~y405, y450 24 techs,
  y400 80 kittens unchanged, gate PASS identical. Night tuner design saved (BACKLOG 0b, DECISIONS).
  Next walls: Industrialization 100k science (too many observatories) and culture → manuscripts.

- 2026-12-04 (subagent, Fixes): storage count cap replaced by a work budget + greedy mix incl. craftables
  (ships, tankers, compendiums, manuscripts). Industrialization by y450 both seeds (was never), y550 90.5 kittens /
  26.5 techs (was 86 / 24); y400 kittens 77.5 (was 80) — trade-off for the user. Gate PASS. Not released.

- 2026-12-05 (subagent): gate PASS with minStaySec 100. Wall after Industrialization = gold/titanium: costWS priced
  non-job resources (gold, iron, titanium...) at 1 worker-second per income-second, so temples (scarce gold) won
  science storage and gold never reached zebra trades. Fix nonJobShare 0.2 (dev): y300->y550 3 seeds: y400 77.3 -> 81.0,
  y450 80.3 -> 88.0, y550 89.7 -> 98.3 kittens; techs 25/25/27.3 -> 25/25.3/28.7; 0 deaths; gate PASS. Not released.
  New: `ka.py long --set k=v --tag NAME` (A/B long runs in parallel; save folders long-s<seed><tag>).
  Next walls: titanium (ships stuck at 62), valueWS ignores iron/gold/titanium/oil producers (no oil wells/calciners).

## What the user plays
0.9.3 from main (reload the game page). Saved settings keep the old Interval (2000 ms): the user should set
Interval 4000 or press reset to get the 20-tick cycle.

## Next (in order) — see docs/NEXT_PROMPT.md
0. Night tuner BUILT 2026-12-04 (dev, harness only). Main chat queues a night run (PLAYBOOKS "Night run");
   in the morning: NEXT_PROMPT "Night review".
1. Fixes DONE on dev (see above). User decides on the y400 trade-off; then release 0.9.4 (main chat).
2. Night tuner (NEXT_PROMPT "Night tuner"; design BACKLOG 0b, DECISIONS "Night tuner rules").
Done 2026-12-04: tooling (ka.py, new runner, speed job: script 13% early / 26% mid of tick time; browser start
1–2 s; cache-every not worth it), cycle 20 ticks, Electricity fix, release 0.9.3.
GitHub from the cloud works again (add_repo paulohsandrade/kittens-auto + bundle; PLAYBOOKS "Release").

## Session setup
1. Folders: `D:\Claude Projects` (device_request_folder_access) + delete permission there (git lock files).
2. `cd ~/mnt/Claude Projects/kittens-auto && python3 tools/harness/ka.py status` (versions, git, last gate, runner).
3. The user starts `tools\runner\start_runner.bat` (restart after watcher.ps1 changes; the allowlist is read at start).
4. Game source for mechanics: `D:\Claude Projects\nuclear-unicorn\kittensgame` (device: `~/mnt/kittens-sim/nuclear-unicorn/kittensgame`).

## Tools (current, since the Tooling task 2026-12-04)
- ONE command: `python tools/harness/ka.py <sub>` (≤ ~10 lines; full output in tools/harness/out/, git-ignored):
  `status` (versions, git, last gate, fixtures, runner open?; runs directly in the device shell),
  `gate` (release check; result kept for status), `bench [START] [--ticks N] [--seeds K] base name:k=v,k=v 'n={json}'`
  (one line per variant: avg kittens/techs/deaths + per seed), `long [START] [--seeds 1 2] [--segments 4]`,
  `probe NAME|'JS' [START] [--ticks N]` (probes/*.js: storage, jobs, goals, research_chain, techs_later),
  `ledger [--res wood]`, `run [START] [--set k=v] [--log N]` (one game), `fixture [y50 y100 y200 y300]`, `speed`,
  `profile`. START = `--load SAVE` | `--load y300` (= saves/local/long-s1/y300.txt) | `--fixture y300[:seed]`.
- Fixtures: fresh→y50→y100→y200→y300 chains per seed in saves/local/fix/s<seed>/, stamped with a fingerprint of
  kittens-auto.js + kg.py + scenarios/fresh.js; `--fixture yN` rebuilds only when that code changed (~5 min/seed).
- Under ka.py: kg.py (one game in Chrome via Playwright, `game.tick()` fast-forward ≈3.6–4.2k ticks/s, 1 year =
  4000 ticks; script cycle every 20 ticks = intervalMs 4000 since 2026-12-04; prints a `timing` line: launch/boot/ticks/script ms), gate.py (baselines.json — never `--update`
  on the PC), profile.py. bench.py/longrun.py are legacy (kept working; use ka.py).
- Runner (new watcher 2026-12-04, copied from Stuck in Time): `bash tools/runner/run.sh NAME "python tools/harness/ka.py
  ..." [max_s] [lines]` waits ≤170 s; max_s 0 = queue only; `wait.sh N1 N2 ... [--max S]` waits for several jobs.
  NAME may be reused (old result overwritten). Heartbeat tools/runner/runner.alive → "RUNNER CLOSED" warning.
  Python is started without a shell (tools/harness/job.py splits the job like bash), so JSON and quotes survive.
  Accepts only `python tools/harness/<script>.py ...`; 2 jobs at once (each already uses all threads).
- Night tuner `ka.py tune --hours N | --until HH:MM [--mode settings|path|both] [--summary]` (tune.py): one long
  runner job, resumable state in saves/local/tune/<fingerprint>/ (state.json, results.jsonl, summary.txt,
  best.json); opening settings first (cap 25%, stop below seed noise, best opening carried forward), then the
  others, then mutations of the top 5; y50→y200→y400 on seeds 1-3, cut below best−1, deaths out, new bests
  re-checked on seeds 11-12. Stops at the end time or when runner.alive is >60 s old. Playbook "Night run".
  Speed (11 games at once): y50 game ~95 s, y200 ~370 s → ~45 variants/h, ~400 per 9 h night.
- Costs seen (cycle 20): gate ≈ 87 s; 2 seeds × 400k ticks from a save ≈ 110 s; long run 4×100 y ≈ 450 s.

## Gotchas learned
- A tracked file changed on the PC blocks `git pull`; restore with `git show HEAD:<file>` + CRLF (now we work on the
  PC copy directly, so pulls are rare).
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace: shallow single-branch clone; fetch other branches with an explicit refspec.


## Moved from HANDOVER Now (2026-12-17)
- 2026-12-11: night tuner `--t130` built (73d9d1e, 27aadd3, dev): sim from y300:1, score = year of 130, seeds 1-6 / unseen 11-14, 10 keys. 0.5 h smoke: 26 variants, 0 deaths, base T(130) 631.7 (s1-3), best +12 y (noise). Night run NOT started.
- 2026-12-11: `leaderTrait` default 'wise' (sim T(130) y300:1 641.7->616.2, y300:2 640.5->625.8; 0 deaths; real runner waived by user). Released in 0.10.8.
- 2026-12-11: B1 from-zero baseline (sim): T(130) 630.2 avg (645/633/642/616/632/613), 0 deaths, kittens y100 47 / y200 68 / y300 79. Real from-zero is ~630, not 584 (584 = old y300 save). B5: `chainPlanner` ON 590.5 vs OFF 632+ (6 seeds, y300): stays ON. y300 saves of 0.10.7: `--fixture y300:1|2` (tools/harness/saves/local/fix/). Uncommitted until /finish.
- 2026-12-11: strategic review before first reset: 0.10.7 safe, not optimal; T(130)=584 starts from an old y300 save (from-zero est. 620-680). BACKLOG 1-7 set; festivals parked (user). Docs-only, main still 0.10.7.
- 2026-12-11: BACKLOG 0/1/3 closed as tried, no gain (all flags OFF, defaults unchanged); gold + flag matrix no gain (goldValue sim 620 vs 588). Docs-only change since main 0.10.7.
- 2026-12-11: Sim ranking test done, accepted as PASS by user (4/5 winners incl. censored bundle; planJobs pair 41 y off). Sim = screening; close calls (<=20 y) go to real runner. Hook `.claude/hooks/block_runner.py` blocks run.sh/wait.sh in main chat (only `quick` may run them).
- 2026-12-11: Sim Phase 3 simcheck PASS (dev, 244720a): `ka.py simcheck` + `long --sim`; y300 sim vs real p5off kittens within 2%, k130 588 vs 584, 0 deaths, 76 s. Ranking test still open.
- 2026-12-11: Sim Phase 2 done (dev, 251874e): `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400 100-103 vs 101, T(130) ~y590 vs 584; simdiff N=100 1-2% off wood/minerals/catpower accepted. Use `--sim-shim --jump 300` for screening.
- 0.10.8: (gate PASS 2026-12-11): `goldValue` OFF (0.10.7), P4 `fullValue` OFF (0.10.6, T(130) 587/589/587 vs 584). Simulator work is dev-only (harness, script unchanged).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` built OFF (T(130) +21/+24 y worse). Current defaults from y300: T(130) 584 avg, y400 101.0, idle% 14.4.
- 0.10.4: `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user 2026-12-11).
- 2026-12-14: **main = 0.10.9** (gate PASS 33.25 / 62.0, 0 deaths). ML Phase 0 built: 33 `pw` weights (all 0 = old behaviour) + CMA-ES `tune --t130`; smoke only (+28.5 y on 2 unseen seeds, not conclusive). Night run NOT started (user starts it with `night_t130.bat`).
- 2026-12-14: ML pivot planned (`docs/plans/ml-pivot.md`), nothing implemented. Docs-only; main is 0.10.8 with leaderTrait wise.
- 2026-12-22: native-sim P7b2 PASS: core T(130) 605.8 vs real 608.7. `long --stop130 --reuse`; saved games in `tools/harness/refs/`.
