# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: P2 — milestone chain planner replacing the fixed techPath (BACKLOG item 3).
Model: planner for the design (how chains Mechanization / Concrete Huts / Fascism are planned), then worker.
Read first: docs/ERA_PLAN.md (P2); BACKLOG item 3; EXPERIMENTS "t130 probe" and "valueMode t130 as default";
grep kittens-auto.js for techPath, t130On, chooseTarget.
Do:
1. planner agent: design the chain planner on top of valueMode 't130' (now default). Show the user, ask before coding.
2. worker: implement on dev; bench from y300 (3 seeds, `ka.py long --load y300 --seeds 1 2 3 --segments 3 --ticks
   200000 --tag _p2`) vs `_p2base`; fresh check `ka.py long --seeds 1 2 3 --segments 6`; log EXPERIMENTS; gate.
Done when: 3 seeds reach Mechanization before y450 and Concrete Huts + Fascism before y500; kittens not below 0.10.0
(y400 91.3, y500 106.3); 0 deaths; gate passes.
Do NOT: push main or release without the user; turn shipInvest on (t130 already covers ships).
Ask me before: starting the code changes (P2 changes behaviour).

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7) after P2.

## Now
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
- None.

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
