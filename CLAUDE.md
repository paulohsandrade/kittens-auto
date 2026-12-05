# Kittens Auto — project rulebook

Automation userscript for Kittens Game (kittensgame.com/web). Owner: paulohsandrade (not a programmer: explain
results in plain words, decide technical details yourself). User plays in the browser via Tampermonkey.

## Where things are
- `kittens-auto.js` — the script. `loader.user.js` — Tampermonkey loader (fetches the script from `main`; never edit).
- `docs/BACKLOG.md` — what to do next (start here). `docs/DECISIONS.md` — why things are as they are; the user's
  decisions are binding. `docs/GAME_FACTS.md` — verified mechanics with sources. `docs/ARCHITECTURE.md` — how the
  script works. `docs/EXPERIMENTS.md` — every benchmark. `docs/CHANGELOG.md`. `docs/HANDOVER.md` — setup/tools.
- `tools/harness/ka.py` — ONE command for everything (status, gate, bench, long, probe, ledger, run, fixture, speed;
  ≤ ~10 lines out, full output in tools/harness/out/). It drives kg.py (the real game headless in Chrome).
  `tools/runner/` — job runner on the user's PC (12 threads): `run.sh NAME "python tools/harness/ka.py ..."`.

## Where we work (user decision 2026-12-02)
- Work directly in the user's PC copy `D:\Claude Projects\kittens-auto` (device shell: `$HOME/mnt/kittens-sim/...`).
  The cloud workspace is only a fallback when the PC is off.
- START OF EVERY SESSION: ask the user for access to `D:\Claude Projects` (device_request_folder_access) AND for
  delete permission there (device_request_delete_permission; git needs it). Without them, stop and ask.
- Git: local operations in the device shell with `bash tools/runner/g.sh <args>` (Windows line endings + author).
  The device shell can't reach GitHub (same as the TFWR project): `bash tools/runner/push.sh` writes
  tools/runner/xfer/dev.bundle; stage it (device_stage_files), then in a cloud clone:
  `git fetch BUNDLE dev:pc && git push origin pc:dev` (release: also `pc:main`, see PLAYBOOKS).
- Commit after each finished change (cheap, it is the undo button). Push at milestones: a better version,
  a batch of results, or before the conversation gets long. No PRs: dev → main is a fast-forward after the gate.

## Coordinator + subagents (user decision 2026-12-04, same as the Stuck in Time project)
- The main chat is a thin coordinator: talks with the user, decides with him, passes on results in plain words.
- Big tasks (~10+ tool calls: experiments, investigations, tooling) → a fresh general-purpose subagent (Agent tool)
  with a self-contained prompt (docs/NEXT_PROMPT.md template). Small tasks (1–3 calls) → directly in the main chat.
- The subagent reads only CLAUDE.md + HANDOVER + what the task needs, writes findings to the docs, commits, reports
  ≤ ~15 lines. It can't ask the user: it decides technical details and brings his decisions back. Only one agent
  edits the docs at a time. Releases and pushes to main stay in the main chat.
- Warn the user when the main chat gets long (~40+ tool calls or an unrelated next task); then update HANDOVER and
  NEXT_PROMPT and suggest a new chat. Not after a single normal task (a new chat re-reads the docs).

## Working rules
- Budget first: the user is on the Pro plan and credits are expensive. One step per reply. Read only the docs you
  need. Batch experiments into one job. Short tool output (tail, one line per variant). No polling loops.
- Tests run through the PC runner (`tools/runner/run.sh`, several jobs: max 0 + `wait.sh N1 N2`); never in the
  cloud workspace. `python3 tools/harness/ka.py status` runs directly in the device shell (no game).
- Check mechanics in the game source (`../nuclear-unicorn/kittensgame`) before relying on the wiki or memory.
  New verified facts → GAME_FACTS.md with the source.
- Branches: work and push on `dev` freely. `main` = what the user plays: merge only after `gate.py` passes
  (use the release playbook). Bump `VERSION` in kittens-auto.js on every release.
- After a change: log the experiment in EXPERIMENTS.md, decisions in DECISIONS.md, finished items in CHANGELOG.md,
  update BACKLOG.md. Docs are the memory between sessions; chat history is not.
- Commits: author paulohsandrade <paulohsandrade@users.noreply.github.com>; end messages with the attribution
  lines the session gives you.

## Playbooks (docs/PLAYBOOKS.md; also installed as skills)
- Run an experiment → `kittens-experiment`. Release to main → `kittens-release`. Look into a save/bug report →
  `kittens-investigate`.

<!-- claude-kit:start -->
## Docs workflow (claude-kit)
- Current state: `docs/HANDOVER.md`. Next step: `docs/NEXT_PROMPT.md` (written by /finish). Backlog: `docs/BACKLOG.md`.
- Never read whole: docs/EXPERIMENTS.md, docs/CHANGELOG.md, docs/GAME_FACTS.md, docs/DECISIONS.md, kittens-auto.js and tools/harness/*.py (grep first). Use grep or the summary at the top.
- Verification before /finish: `python tools/harness/gate.py` must pass before any release to main (use the kittens-release playbook/skill); benchmarks only through the PC runner.
- Finish checklist (what /finish updates): EXPERIMENTS (one entry per benchmark), DECISIONS (new user decisions, dated), CHANGELOG (finished items), BACKLOG, HANDOVER 'Now'. Push dev at milestones; main only after the gate.
- Extra rules: Claude Code runs on the PC now: plain `git push` works. Older text in this file about bundles, push.sh or the device bridge is obsolete: remove it when you migrate the rules.

# Compact instructions
Keep: runner job names and result paths, the latest benchmark numbers, VERSION and branch (dev/main), user decisions not yet in DECISIONS. Plus the generic list in ~/.claude/CLAUDE.md.
<!-- claude-kit:end -->
