# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: build the read-only time-to-130 probe (ERA_PLAN P1 step A) and learn which route to 130 kittens is cheapest.
Model: sonnet (worker subagent) - defined tooling + probe task, no behaviour change.
Read first: docs/ERA_PLAN.md §4, §6 (P1) and §7; grep kittens-auto.js for planHousing, costWS, kgAuto.dbg; one existing probe (tools/harness/probes/goals.js) as a template.
Do:
1. Write `tools/harness/probes/t130.js`: T(now), planned housing mix (huts/log houses/mansions), binding resource, titanium-via-zebras rate, top 10 actions by delta-T.
2. Run: `bash tools/runner/run.sh t130 "python tools/harness/ka.py probe t130 --load y300 --ticks 20"`, same with the y450 save (long-s2).
3. Log the result in EXPERIMENTS (one entry) and compare with ERA_PLAN's hand analysis.
Done when: the probe prints for both saves and ships / Mechanization chain / Concrete Huts rank near the top (or we learn why not).
Do NOT: change kittens-auto.js behaviour; run benchmarks or the gate; push main.
Ask me before: starting P3 code changes.

## After that
- P3: ships + gold producers as payback investments (drop maxShips). Proof: ships >= 150 by y400, mansions >= 15 by y450.
- P1 step B (`valueMode: 't130'`, default off), then P2 milestone planner; P4/P5 later (order in BACKLOG).
- Culture storage (old next step) is parked; "Fascism by y200" is impossible.

## Now
- **main = 0.9.5** (gate PASS y50 33.25, late 61.5); dev = main + docs only. User plays 0.9.5.
- 0.9.5, 3 seeds (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7; 0 deaths.
- 2026-12-10: era analysis in docs/ERA_PLAN.md: we stall near 100 because cheap housing ends and the rest needs
  titanium (62 ships -> ~1.2 Ti/trade); the optimizer is one-step greedy, fixed techPath, values 4 resources only.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- None.

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
