# Handover — Kittens Auto (read after CLAUDE.md)

## State 2026-12-04 (end of the first long chat)
- **main = 0.9.3** (released 2026-12-04; was 0.9.2) (what the user plays). **dev = 0.9.2 + mid-game fixes** (commit 9d11fc5, gate PASS, not released).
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

## What the user plays
0.9.2 from main, a fresh run (run 1 goal: ~130 kittens / 60 paragon). Nothing to give him until 0.9.3.

## Next (in order) — see docs/NEXT_PROMPT.md
1. Tooling: done 2026-12-04 (ka.py, new runner). The user must restart `tools\runner\start_runner.bat` once (new
   watcher). Then `bash tools/runner/wait.sh tooling-speed` (queued speed job) → BACKLOG item -1.
2. Item 0 done on dev → release 0.9.3 (main chat, kittens-release). Then the night tuner (NEXT_PROMPT "Night tuner").

## Session setup
1. Folders: `D:\kittens-sim` (device_request_folder_access) + delete permission there (git lock files).
2. `cd ~/mnt/kittens-sim/kittens-auto-git && python3 tools/harness/ka.py status` (versions, git, last gate, runner).
3. The user starts `tools\runner\start_runner.bat` (restart after watcher.ps1 changes; the allowlist is read at start).
4. Game source for mechanics: `D:\kittens-sim\nuclear-unicorn\kittensgame` (device: `~/mnt/kittens-sim/nuclear-unicorn/kittensgame`).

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
- Costs seen (cycle 20): gate ≈ 87 s; 2 seeds × 400k ticks from a save ≈ 110 s; long run 4×100 y ≈ 450 s.

## Gotchas learned
- A tracked file changed on the PC blocks `git pull`; restore with `git show HEAD:<file>` + CRLF (now we work on the
  PC copy directly, so pulls are rare).
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace: shallow single-branch clone; fetch other branches with an explicit refspec.
