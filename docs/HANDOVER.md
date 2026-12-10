# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-10

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 3b - build exactly 1 factory right after Mechanization (only as the key that unlocks Fascism), then
adopt Fascism (user 2026-12-10: "very much worth it": log houses -50%, no per-kitten unhappiness).
Model: sonnet coordinates; worker for code + bench; quick to start jobs / read one-line results.
Read first: BACKLOG 3b; DECISIONS "P2b storage goals" (last line); EXPERIMENTS "P2b" (grep); GAME_FACTS Fascism line.
Do: 1. new flag (default off): after Mechanization, reserve titanium/plates/concrete for factory #1 ahead of
mansions/ships; adopt Fascism when culture allows (try with and without `storageBoosters`).
2. bench from y300, 3 seeds, vs `_p2base5`, runner `--desc`/`--base` (TOOLS "Runner window"); log EXPERIMENTS; gate.
Done when: factory + Fascism soon after Mechanization, T(130) sooner than base (main goal; year kittens are signals), 0 deaths, gate passes.
Do NOT: build factories for crafting; turn storageBoosters, chainPlanner or shipInvest on by default; push main.
Ask me before: turning the new flag on by default.

## After that
- P5: plan-driven jobs. P4: full value function. Opening book (item 7).

## Now
- **main = 0.10.2** (gate PASS 2026-12-10): same play as 0.10.0. Off by default: `shipInvest`, `chainPlanner`,
  `storageBoosters` (P2b: culture route to Fascism now ~10 y, but 2 runs missed: factory never built, y550
  116.3/115.3 vs 119.0), `chainSplitDT` knob. praise-while-blocked on.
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
