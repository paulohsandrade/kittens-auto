# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: user decides what follows P2 (built, failed its targets, `chainPlanner` stays off). Options:
(a) park P2, go to P5 plan-driven jobs (BACKLOG 5); (b) a storage plan: science cap 115k/125k and culture 15k as
explicit goals (culture needs ~40 chapels: likely not worth it, Fascism dropped); (c) Concrete Huts only, with a
bigger storage budget for its chain. Read first: EXPERIMENTS "P2 milestone chain planner"; probes p2, p2chain.
Do NOT: push main or release without the user; turn shipInvest on.

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7) after P2.

## Now
- P2 chain planner on dev (4656d0f, fc196ec), `chainPlanner` default OFF: 2 runs from y300 missed the targets and
  cost kittens (y550 115.3 vs 119.0). Limit is storage: science cap ~85-105k (need 115k/125k), culture cap ~5.5k
  (Fascism needs 15k). Base Mechanization ~y490-500. Gate not run (default unchanged, VERSION 0.10.0).
- **main = 0.10.0** (gate PASS y50 33.25, late 61.0): valueMode 't130' default (user decision 2026-12-10).
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths; ships hit cap 400 ~y500.
- Runner progress bars done (2026-12-10): runner window + `ka.py status` show % / seg / year / ETA. Restart
  start_runner.bat to see them; kg.py changed, so fixtures rebuild once (~5 min/seed). Window display not yet seen live.
- On dev/main but off: `shipInvest` (P3 ship plan, same level as t130); praise-while-blocked on (no test effect).
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- wait.sh gives up after 170 s by default: use `--max 590` for long runs.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- After P2: which option (a/b/c in Next step)? Keep Fascism as a goal at all (culture wall)?

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
