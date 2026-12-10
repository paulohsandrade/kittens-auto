# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: P2b storage goals (user chose option b + Basilica allowed, 2026-12-10). Plan: docs/plans/p2b-storage.md.
Model: worker for code; quick to start jobs / read one-line results.
Read first: docs/plans/p2b-storage.md; DECISIONS "P2b storage goals"; probe tools/harness/probes/p2store.js.
Do: 1. run the p2store check on saved games; if the culture route costs > ~60 village-years at y450, drop Fascism
(note it in DECISIONS) and continue with science/Concrete Huts only. 2. implement behind a new flag (default off).
3. bench from y300 3 seeds `--tag _p2s` vs saved `_p2base5`, then fresh 6 segments; log EXPERIMENTS.
Done when: targets of P2 met (Mechanization < y450, Concrete Huts + Fascism < y500, kittens >= 0.10.0, 0 deaths)
and gate passes, or the user decides to stop. Also: docs/ERA_PLAN.md over word budget -> /cleanup.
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
