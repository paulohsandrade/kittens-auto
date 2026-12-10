# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: P3 — ships and gold producers as payback investments, so titanium stops being the wall (BACKLOG item 1).
Model: planner for the design (how ships/geologists/calciners get valued), then worker to implement and benchmark.
Read first: docs/ERA_PLAN.md §4 and §6 (P3); EXPERIMENTS "t130 probe"; BACKLOG Details items 2 and 3; grep
kittens-auto.js for maxShips, valueWS, costWS; probe tools/harness/probes/t130.js (ships/titanium math).
Do:
1. planner agent: design how ships, geologists (Geodesy) and calciners are valued as payback investments; drop
   maxShips. Show the user the design and ask before coding.
2. worker: implement on dev, then `bash tools/runner/run.sh p3 "python tools/harness/ka.py bench ..."` (3 seeds,
   y400/y450; see docs/TOOLS.md), log EXPERIMENTS, run the t130 probe again to compare.
Done when: 3 seeds show ships >= 150 by y400, titanium income x3, mansions >= 15 by y450, 0 deaths; gate passes.
Do NOT: push main or release without the user.
Ask me before: starting the code changes (user decision: P3 changes behaviour).

## After that
- P1 step B: `valueMode: 't130'` (rank goals by time to 130).
- P2: milestone chain planner (Mechanization, Concrete Huts, Fascism).
- Praise-while-blocked fix (small). Full order: BACKLOG "Priority by impact".

## Now
- **main = 0.9.5** (gate PASS y50 33.25, late 61.5); dev = main + docs only. User plays 0.9.5.
- 0.9.5, 3 seeds (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7; 0 deaths.
- 2026-12-10: era analysis in docs/ERA_PLAN.md: we stall near 100 because cheap housing ends and the rest needs
  titanium (62 ships -> ~1.2 Ti/trade); the optimizer is one-step greedy, fixed techPath, values 4 resources only.
- 2026-12-10: t130 probe built (tools/harness/probes/t130.js; EXPERIMENTS "t130 probe"): ships rank top at y300
  and y450; y450 save = long-s2_base/y450.txt. BACKLOG reordered by impact.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- None.

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
