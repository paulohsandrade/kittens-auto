# Tools reference (moved from HANDOVER 2026-12-05; current since the Tooling task 2026-12-04)

- ONE command: `python tools/harness/ka.py <sub>` (≤ ~10 lines; full output in tools/harness/out/, git-ignored):
  `status` (versions, git, last gate, fixtures, runner open?),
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
- Runner window (v2 2026-12-10): job start line `name (1/2) - description: short label (vs base)`; at the bottom a
  live block redrawn in place every ~3 s: `  long1 [#####-----] 50% game 3/6 | s1 seg 2/3 y152 | 4m so far | ETA 5m`
  per job + `queue: running 1, waiting 2, done 5 | all done in ~9m`; at the end a green `100% done in 5m37s | kittens
  y350 91.7 y400 102 ... | dead 0 | +1.2 kittens vs p2base5 (y550)` (long/bench/gate numbers parsed from the output)
  or a red `FAILED (exit 1)` + first error line + log path. Options: `run.sh NAME "CMD" [max] [lines] --desc "plain
  words" --base EARLIERJOB` (or env KA_DESC / KA_BASE; stored in results/NAME.meta); batch header BEFORE queueing:
  `bash tools/runner/batch.sh "what and why" N1 N2 ...` (queue line then counts that batch; prints `batch done`).
  Source: kg.py writes tools/runner/progress/<job>/<pid>.json every ~3 s (KA_PROGRESS set by job.py); bench/long
  write plan.json; formatting in `progress.py --start/--final/--live/--batch` (testable without the runner;
  plain `progress.py` = status lines, also in `ka.py status`). Runner restart needed after updating watcher.ps1.
