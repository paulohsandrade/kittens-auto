# Kittens Auto — Project Rulebook

Automation userscript for Kittens Game (`https://kittensgame.com`), played via Tampermonkey. Owner: paulohsandrade (non-programmer: plain words, decide technical details yourself).

## Goal (user decision 2026-12-10)
- Minimize total time to 130 kittens, **T(130)**, with **0 deaths**. Year-milestone kittens are signals only.

## Map
- Code: `kittens-auto.js` (edit), `loader.user.js` (fetches `main`; never edit). Game source: `../nuclear-unicorn/kittensgame` (verify mechanics here before trusting wiki/memory).
- Docs: `docs/HANDOVER.md` (state + `Next step`), `docs/BACKLOG.md`, `docs/DECISIONS.md` (binding), `docs/GAME_FACTS.md`, `docs/ARCHITECTURE.md`, `docs/EXPERIMENTS.md`, `docs/CHANGELOG.md`, `docs/PLAYBOOKS.md`, `docs/TOOLS.md`.
- Tools: `python tools/harness/ka.py <sub>` (`status`, `gate`, `bench`, `long`, `probe`, `ledger`, `run`, `fixture`, `tune`). Heavy runs ONLY via PC runner: `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..."` (never in cloud workspace).

## Model & Subagent Discipline
- **Single task (`/next`):** Main Sonnet writes code; delegate runner jobs, log/source greps, and git commits to `quick` (Haiku). Use `planner` (Opus) ONLY for design/unknown bugs. Do NOT spawn `worker` for single tasks.
- **Parallel tasks (`/next auto`):** Main Sonnet coordinates up to 2 `worker` (Sonnet) agents + `quick` (Haiku). Only main Sonnet edits shared docs after workers finish.
- **Never read whole:** `docs/EXPERIMENTS.md`, `docs/CHANGELOG.md`, `docs/GAME_FACTS.md`, `docs/DECISIONS.md`, `kittens-auto.js`, `tools/harness/*.py` (grep or read top summary first).

## Git & Release (user decision 2026-12-10)
- Work on `D:\claude-projects\kittens-auto` (`dev` branch). Commit after each finished change (`author: paulohsandrade <paulohsandrade@https://github.com>`).
- Push `dev` at milestones. `/finish` opens ONE PR `dev` -> `main` and merges it (merge commit; rollback = revert PR).
- Before any `main` merge: bump `VERSION` in `kittens-auto.js`, run `gate.py` -> must PASS, update `tools/harness/baselines.json` by hand (never `gate --update`). See `docs/PLAYBOOKS.md` ("Release").

## Compact Instructions
Keep: runner job names/paths, latest benchmark numbers, `VERSION` and branch, user decisions not yet in `DECISIONS.md`, plus `~/.claude/CLAUDE.md` rules.

<!-- claude-kit:start -->
## Docs workflow (claude-kit)
- Current state: `docs/HANDOVER.md`. Next step: top section "Next step" of `docs/HANDOVER.md` (written by /finish; /next reads only it). Backlog: `docs/BACKLOG.md`.
- Never read whole: docs/EXPERIMENTS.md, docs/CHANGELOG.md, docs/GAME_FACTS.md, docs/DECISIONS.md, kittens-auto.js and tools/harness/*.py (grep first). Use grep or the summary at the top.
- Verification before /finish: `python tools/harness/gate.py` must pass before any release to main (use the kittens-release playbook/skill); benchmarks only through the PC runner.
- Security review: none.
- Finish checklist (what /finish updates): EXPERIMENTS (one entry per benchmark), DECISIONS (new user decisions, dated), CHANGELOG (finished items), BACKLOG, HANDOVER 'Now'. Push dev at milestones; main only after the gate.
- Extra rules: Claude Code runs on the PC now: plain `git push` works. Older text in this file about bundles, push.sh or the device bridge is obsolete: remove it when you migrate the rules.

# Compact instructions
Keep: runner job names and result paths, the latest benchmark numbers, VERSION and branch (dev/main), user decisions not yet in DECISIONS. Plus the generic list in ~/.claude/CLAUDE.md.
<!-- claude-kit:end -->
