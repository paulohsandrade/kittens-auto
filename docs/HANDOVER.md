# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: give the script enough culture storage to buy Cultural Exchange and Fascism (BACKLOG item 4, user's choice 2026-12-05).
Model: sonnet (worker subagent) - defined code and experiment task.
Read first: docs/NEXT_PROMPT.md "Next step: culture storage" (full steps, commands, reference numbers); nothing else first.
Do:
1. Probe the blocker: `bash tools/runner/run.sh cult "python tools/harness/ka.py probe goals --load y300 --ticks 4000"`.
2. Fix on dev; 3-seed long runs with `--tag _cult` (command in NEXT_PROMPT).
3. Gate through the runner; log EXPERIMENTS/CHANGELOG.
Done when: Fascism adopted by y200 (or blocker proven); kittens/techs not worse than 0.9.5 (y550 98.3/28.7); gate PASS.
Do NOT: pick Republic (blocks Fascism); run `gate --update`; push main.
Ask me before: releasing to main.

## After that
- Titanium/gold producers (BACKLOG 2-3): titanium wall (ships stuck at 62); valueWS ignores iron/gold/titanium/oil producers.
- Night run (PLAYBOOKS "Night run"), then NEXT_PROMPT "Night review".
- Small: BACKLOG Later "Praise while blocked" (praise faith while a religion upgrade waits on gold).

## Now
- **main = 0.9.5** (gate PASS y50 33.25, late 61.5); dev = main + docs only. User plays 0.9.5; old saved Interval
  2000 ms: set 4000 or press reset.
- 0.9.5, 3 seeds (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7; 0 deaths.
- 2026-12-10: religion reviewed: praise at 95% faith cap, holding faith for the next religion upgrade; gap logged in BACKLOG.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- None.

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
