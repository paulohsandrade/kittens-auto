# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: P2b storage goals (user chose option b + Basilica allowed, 2026-12-10) so Mechanization / Concrete Huts /
Fascism come earlier. Plan: docs/plans/p2b-storage.md.
Model: sonnet coordinates; worker for code + bench; quick to start jobs / read one-line results.
Read first: docs/plans/p2b-storage.md; DECISIONS "P2b storage goals"; tools/harness/probes/p2store.js.
Do: 1. run the p2store check on saved games; if the culture route costs > ~60 village-years at y450, drop Fascism
(note in DECISIONS) and go on with science / Concrete Huts only. 2. implement behind a new flag (default off).
3. bench from y300, 3 seeds, `--tag _p2s` vs saved `_p2base5`; then fresh `--segments 6`; log EXPERIMENTS; gate.
Done when: Mechanization < y450, Concrete Huts + Fascism < y500, kittens >= 0.10.0 (y400 91.3, y500 106.3),
0 deaths, gate passes; or the user decides to stop.
Do NOT: push main or release without the user; turn shipInvest on; craft compendiums only for storage (bad trade).
Ask me before: dropping Fascism; turning the new flag on by default.

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7).

## Now
- **main = 0.10.1** (gate PASS 2026-12-10): same play as 0.10.0; P2 `chainPlanner` code included but OFF (2 runs
  from y300 missed targets, cost kittens y550 115.3 vs 119.0). Limit is storage: science cap ~85-105k (need
  115k/125k), culture cap ~5.5k (Fascism 15k).
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths; ships hit cap 400 ~y500.
- On main but off: `shipInvest`, `chainPlanner`. praise-while-blocked on.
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
