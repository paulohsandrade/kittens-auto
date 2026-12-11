# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 3c - firstFactory + storageBoosters reached Fascism and T(130) -21 y on average, but seed 2 lost
139 y because Concrete Huts came late. Also save concrete for Concrete Huts.
Model: sonnet coordinates; worker for code + bench; quick to start jobs / read one-line results.
Read first: BACKLOG 3b/3c; EXPERIMENTS "3b first factory" (grep); GAME_FACTS Fascism lines.
Do: 1. with firstFactory + storageBoosters on, keep concrete for Concrete Huts (after factory #1, or both together).
2. bench from y300, 3 seeds, 9 segments + k130, vs ffbase/ffsb (extend to y950 if 130 not reached); log; gate.
Done when: T(130) sooner than base on all 3 seeds, 0 deaths, gate passes.
Do NOT: build factories for crafting; push main.
Ask me before: turning flags on by default.

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7).

## Now
- **main = 0.10.2** (gate PASS 2026-12-10): same play as 0.10.0. Off by default: `shipInvest`, `chainPlanner`,
  `storageBoosters` (P2b: culture route to Fascism now ~10 y, but 2 runs missed: factory never built, y550
  116.3/115.3 vs 119.0), `chainSplitDT` knob. praise-while-blocked on.
- dev 3b `firstFactory` (off): alone no Fascism, T(130) +29 y; with storageBoosters Fascism y543-570, T(130)
  721 vs base 742 (s1 -131, s3 -70, s2 +139 y: Concrete Huts late). Gate PASS. Next: 3c.
- 0.10.0 fresh, 3 seeds (kittens): y400 91.3, y500 106.3, y600 119.3; 0 deaths.
- Runner window v2 (reopen start_runner.bat): live progress, short labels, `--desc`, `--base`, batch.sh headers.
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts
  `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: docs/TOOLS.md.

## Gotchas
- The script log keeps only 80 lines: use the spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with an explicit refspec.
- wait.sh gives up after 170 s by default: use `--max 590` for long runs.
- Packaged kittens-* skills may describe the old method: docs/PLAYBOOKS.md is current.

## Open questions
- (none)

History up to 0.9.5: CHANGELOG, EXPERIMENTS, docs/archive/HANDOVER-2026-12.md.
