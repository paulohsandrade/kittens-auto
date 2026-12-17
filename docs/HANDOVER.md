# Handover — Kittens Auto (read after CLAUDE.md)
Updated: 2026-12-17

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 2, native simulator phase P0 (profile spike): how much of a script cycle is the script's own logic vs `game.*` calls.
Route: sonnet+quick
Read first: `docs/plans/native-sim.md` §1-§4 (P0 row, §7 questions); grep `profile` in `docs/TOOLS.md`; `tools/harness/profile.py` top.
Do: 1. Via `quick` on the runner: `profile.py --load <y300 save> --ticks 20000` with and without script; get us/cycle and top functions. 2. Time the script in Node against a frozen dumped game object (own logic only). 3. Write the go/no-go table in EXPERIMENTS (is the game core or the script the bottleneck? decides Node-only vs Rust core, plan §8 R0).
Done when: us/cycle of pure script known and go/no-go table in EXPERIMENTS.
Do NOT: edit `kittens-auto.js` during a runner job; install Rust (ask first); judge by sim alone.
Ask me before: installing Rust, accepting the 12-14 chat budget/kill rules (§6), any release to main.

## After that
- Phase 1 ML stopped (user 2026-12-17). Revisit only with a structural idea from the diagnosis.
- Simulator Phase 4 skipped (user 2026-12-11); sim stays as is (Phases 0-3).
- Parked, revisit only with a new idea: P5 jobs, opening book (flags off), culture storage (off), goldValue (off).

## Now
- 2026-12-17: native simulator planned (`docs/plans/native-sim.md`): Node engine + real script, Rust/WASM stage after P7; user approved all-core runs and wake switch. Plateau diagnosis (BACKLOG 1) is paused behind it. Docs only; main = 0.10.10.
- 2026-12-17: ML Phase 0 closed. Real-runner T(130) (y300:1, seeds 1-3, 0 deaths): 0.10.9 585.3, 0.10.10 570.7 (-14.6 y), night-2 weights 571.3 (not applied). `ka.py --set pw.x` fixed (dev, uncommitted code = harness only). Main = 0.10.10.
- 2026-12-15: **0.10.10** (dev -> main via /finish PR): default `pw` = CMA-ES night 1 (88 gens, 3182 games): unseen T(130) 646.8 -> -32.8 y (+-10.7), 0 deaths, still rising. Gate PASS 32.5 / 62.5 (baselines.json updated by hand). Real-runner T(130) not yet checked.
- 2026-12-14: **main = 0.10.9** (gate PASS 33.25 / 62.0, 0 deaths). ML Phase 0 built: 33 `pw` weights (all 0 = old behaviour) + CMA-ES `tune --t130`; smoke only (+28.5 y on 2 unseen seeds, not conclusive). Night run NOT started (user starts it with `night_t130.bat`).
- 2026-12-14: ML pivot planned (`docs/plans/ml-pivot.md`), nothing implemented. Docs-only; main is 0.10.8 with leaderTrait wise.
- 2026-12-11: night tuner `--t130` built (73d9d1e, 27aadd3, dev): sim from y300:1, score = year of 130, seeds 1-6 / unseen 11-14, 10 keys. 0.5 h smoke: 26 variants, 0 deaths, base T(130) 631.7 (s1-3), best +12 y (noise). Night run NOT started.
- 2026-12-11: `leaderTrait` default 'wise' (sim T(130) y300:1 641.7->616.2, y300:2 640.5->625.8; 0 deaths; real runner waived by user). Released in 0.10.8.
- 2026-12-11: B1 from-zero baseline (sim): T(130) 630.2 avg (645/633/642/616/632/613), 0 deaths, kittens y100 47 / y200 68 / y300 79. Real from-zero is ~630, not 584 (584 = old y300 save). B5: `chainPlanner` ON 590.5 vs OFF 632+ (6 seeds, y300): stays ON. y300 saves of 0.10.7: `--fixture y300:1|2` (tools/harness/saves/local/fix/). Uncommitted until /finish.
- 2026-12-11: strategic review before first reset: 0.10.7 safe, not optimal; T(130)=584 starts from an old y300 save (from-zero est. 620-680). BACKLOG 1-7 set; festivals parked (user). Docs-only, main still 0.10.7.
- 2026-12-11: BACKLOG 0/1/3 closed as tried, no gain (all flags OFF, defaults unchanged); gold + flag matrix no gain (goldValue sim 620 vs 588). Docs-only change since main 0.10.7.
- 2026-12-11: Sim ranking test done, accepted as PASS by user (4/5 winners incl. censored bundle; planJobs pair 41 y off). Sim = screening; close calls (<=20 y) go to real runner. Hook `.claude/hooks/block_runner.py` blocks run.sh/wait.sh in main chat (only `quick` may run them).
- 2026-12-11: Sim Phase 3 simcheck PASS (dev, 244720a): `ka.py simcheck` + `long --sim`; y300 sim vs real p5off kittens within 2%, k130 588 vs 584, 0 deaths, 76 s. Ranking test still open.
- 2026-12-11: Sim Phase 2 done (dev, 251874e): `--sim --sim-shim --jump 300` ~10x real, 0 deaths, y400 100-103 vs 101, T(130) ~y590 vs 584; simdiff N=100 1-2% off wood/minerals/catpower accepted. Use `--sim-shim --jump 300` for screening.
- 0.10.8: (gate PASS 2026-12-11): `goldValue` OFF (0.10.7), P4 `fullValue` OFF (0.10.6, T(130) 587/589/587 vs 584). Simulator work is dev-only (harness, script unchanged).
- 0.10.5: `chainPlanner` ON. `planJobs` (P5) and `cultureGoalDT` built OFF (T(130) +21/+24 y worse). Current defaults from y300: T(130) 584 avg, y400 101.0, idle% 14.4.
- 0.10.4: `firstFactory`+`storageBoosters`+`ffSaveHuts` ON by default (user 2026-12-11).
- Setup: `python tools/harness/ka.py status`; simulations via `bash tools/runner/run.sh NAME "..."` (user starts `tools\runner\start_runner.bat`); game source `D:\claude-projects\nuclear-unicorn\kittensgame`. Tools: `docs/TOOLS.md`.

## Gotchas
- Script log keeps only 80 lines: use spending ledger (`kgAuto.state.spent`) or probes instead.
- Fallback cloud workspace (PC off): shallow single-branch clone; fetch other branches with explicit refspec.
- `wait.sh` gives up after 170 s by default: use `--max 590` for long runs.
- `ka.py --set` needs k=v (bare name silently does nothing); dotted keys (`pw.x=1`) are nested since 2026-12-17.
- Packaged `kittens-*` skills may describe the old method: `docs/PLAYBOOKS.md` is current.

## Open questions
- (none)

History up to 0.9.5: `CHANGELOG.md`, `EXPERIMENTS.md`, `docs/archive/HANDOVER-2026-12.md`.
