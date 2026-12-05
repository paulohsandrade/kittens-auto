# Handover — Kittens Auto (read after CLAUDE.md)

## Now (2026-12-05)
- **main = dev = 0.9.5** (gold/titanium pricing nonJobShare 0.2 + minStaySec 100; gate PASS y50 33.25, late 61.5).
- User plays 0.9.5 from main (reload the game page). Saved settings keep the old Interval (2000 ms): the user should
  set Interval 4000 or press reset to get the 20-tick cycle.
- nonJobShare fix, y300->y550, 3 seeds (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7; 0 deaths.
- Night tuner built (`ka.py tune`, harness only). Run 1: no clear winner (EXPERIMENTS); the next night run
  re-centres on the new defaults.

- Docs cleaned up and playbooks moved to the plain-git workflow (2026-12-05); committed on dev, not pushed.
  The packaged kittens-* skills may still describe the old method: docs/PLAYBOOKS.md is current.

## Next
1. docs/NEXT_PROMPT.md "culture storage" (user's choice 2026-12-05; BACKLOG item 4).
2. Titanium/gold producers (BACKLOG 2-3): titanium wall (ships stuck at 62); valueWS ignores
   iron/gold/titanium/oil producers.
3. Night run (PLAYBOOKS "Night run"), then NEXT_PROMPT "Night review". Rules: BACKLOG 0b,
   DECISIONS "Night tuner rules".
- Related wall: culture -> manuscripts (BACKLOG).

## Session setup (on the PC; plain `git push` works)
1. Project: `D:\claude-projects\kittens-auto`. `python tools/harness/ka.py status` (versions, git, last gate, runner).
2. Simulations go through the runner: `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]`.
   The user starts `tools\runner\start_runner.bat` (restart after watcher.ps1 changes; the allowlist is read at start).
3. Game source for mechanics: `D:\claude-projects\nuclear-unicorn\kittensgame`.

## Tools
Full reference (ka.py subcommands, START, fixtures, runner, night tuner, costs): docs/TOOLS.md.
- `python tools/harness/ka.py <sub>`: status, gate, bench, long, probe, ledger, run, fixture, speed, profile, tune.
- gate.py (baselines.json — never `--update` on the PC).
- A/B long runs in parallel: `ka.py long --set k=v --tag NAME` (save folders long-s<seed><tag>).

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
