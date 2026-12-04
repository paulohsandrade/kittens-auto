# Handover — Kittens Auto (read after CLAUDE.md)

## State 2026-12-04 (end of the first long chat)
- **main = 0.9.2** (what the user plays). **dev = 0.9.2 + mid-game fixes** (commit 9d11fc5, gate PASS, not released).
- Done in that chat (details: CHANGELOG, EXPERIMENTS, DECISIONS):
  - Start of the game: housing valuation (surplus catnip feeds new kittens; log houses priced before the first mine),
    housingWeight 4→8 after a 13-setting sweep. Fresh y50: 27.5 → **33.0** kittens (released 0.9.1, 0.9.2).
  - Luxuries/hunting early ≈ break-even (DECISIONS). Early Lizard trading already done by trade(); math in GAME_FACTS.
  - Long run 0.9.2: y100 50–54, y200 69–70, y300 74, y400 78–79. Wall = research stall.
  - Mid game (dev): techPath extended past Archeology; compendiums crafted toward the next tech from full
    science/culture; job boost counts only missing research items. y300→y400: 78 → **80–81** kittens, 20 → 22 techs.
  - Workflow: work on the PC copy, git via g.sh, push via bundle (CLAUDE.md "Where we work").
- **Blocked now:** Electricity needs 75k science storage (cap 72.6k). storageFor() picks temples: libraries cost 95k
  wood > 90k wood cap and it never plans "wood storage first, then libraries"; academies cost 71k science.
  The user says libraries/academies matter for storage.

## What the user plays
0.9.2 from main, a fresh run (run 1 goal: ~130 kittens / 60 paragon). Nothing to give him until 0.9.3.

## Next (in order) — see docs/NEXT_PROMPT.md
1. Tooling first (user request 2026-12-04): fewer tokens per task and faster simulations. Prompt "Tooling".
2. Then BACKLOG "Now" item 0: storage chain for science (wood storage → libraries/academies), release 0.9.3.

## Session setup
1. Folders: `D:\kittens-sim` (device_request_folder_access) + delete permission there (git lock files).
2. `cd ~/mnt/kittens-sim/kittens-auto-git && bash tools/runner/g.sh status --short && bash tools/runner/g.sh log --oneline -3`
3. The user starts `tools\runner\start_runner.bat` (restart after watcher.ps1 changes; the allowlist is read at start).
4. Game source for mechanics: `D:\kittens-sim\nuclear-unicorn\kittensgame` (device: `~/mnt/kittens-sim/nuclear-unicorn/kittensgame`).

## Tools (current)
- `tools/harness/kg.py` — the REAL game headless in Chromium (Playwright), `game.tick()` fast-forward ≈3.6–4.2k ticks/s
  (1 year = 4000 ticks). `--load SAVE`, `--save-out`, `--every N`, `--settings JSON`, `--eval JS`, `--eval-file F`.
- `bench.py` (variants × seeds, one line each; `--variants-file`), `gate.py` (release check: fresh y50, late +50y,
  deaths, version; baselines.json — never `--update` on the PC), `longrun.py` (segments with saves → saves/local/).
- `tools/harness/probes/*.js` — reusable `--eval-file` diagnostics: storage (storage prices vs caps, open techs),
  jobs (job targets/weights, goal candidates), goals (candidate eta/score/block), research_chain (furs → compendium),
  techs_later (tech list with prices/unlocks).
- Saves: `tools/harness/saves/local/long-s1/y100..y400.txt` (0.9.2 long run, git-ignored; y300 = mid-game test start).
- Runner: `bash tools/runner/run.sh NAME "python tools/harness/..." [max_s] [lines]` (NAMES must be new; ≤170 s
  per call, then `wait.sh NAME`). Runner jobs can't take JSON or long JS on the command line (PowerShell eats quotes):
  use `--variants-file` / `--eval-file` with files under saves/local/ or probes/.
- Costs seen: 8 seeds × 200k ticks ≈ 96 s; 2 seeds × 400k ticks from a save ≈ 120 s; long run 4×100 y ≈ 450 s.

## Gotchas learned
- A tracked file changed on the PC blocks `git pull`; restore with `git show HEAD:<file>` + CRLF (now we work on the
  PC copy directly, so pulls are rare).
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace: shallow single-branch clone; fetch other branches with an explicit refspec.
