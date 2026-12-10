# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
P2b done but FAILED (2026-12-10, EXPERIMENTS "P2b storage boosters"): `storageBoosters` (ziggurats + Basilica as
culture storage, default off) makes Fascism's culture cheap (~10 y of work at y450), yet in 2 runs from y300 the
factory was never built and Mechanization came y458-513; kittens y550 116.3/115.3 vs 119.0. Nothing to release.
Waiting for the user (see Open questions): next is P5/P4 or a factory/titanium step for the chain.
Do NOT: turn storageBoosters, chainPlanner or shipInvest on by default.

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7).

## Now
- **main = 0.10.1** (gate PASS 2026-12-10): same play as 0.10.0; P2 `chainPlanner` code included but OFF (2 runs
  from y300 missed targets, cost kittens y550 115.3 vs 119.0). Limit is storage: science cap ~85-105k (need
  115k/125k), culture cap ~5.5k (Fascism 15k).
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths; ships hit cap 400 ~y500.
- On main but off: `shipInvest`, `chainPlanner`. On dev only, off: `storageBoosters`, `chainSplitDT` knob. praise-while-blocked on.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- wait.sh gives up after 170 s by default: use `--max 590` for long runs.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- After P2b (2026-12-10): culture is no longer the wall (Fascism kept, route ~10 y). The chain stalls at the factory
  (titanium/plates go to mansions) and on science. Try a factory push next, or drop the milestone chain and go to P5/P4?

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
