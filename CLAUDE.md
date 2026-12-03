# Kittens Auto — project rulebook

Automation userscript for Kittens Game (kittensgame.com/web). Owner: paulohsandrade (not a programmer: explain
results in plain words, decide technical details yourself). User plays in the browser via Tampermonkey.

## Where things are
- `kittens-auto.js` — the script. `loader.user.js` — Tampermonkey loader (fetches the script from `main`; never edit).
- `docs/BACKLOG.md` — what to do next (start here). `docs/DECISIONS.md` — why things are as they are; the user's
  decisions are binding. `docs/GAME_FACTS.md` — verified mechanics with sources. `docs/ARCHITECTURE.md` — how the
  script works. `docs/EXPERIMENTS.md` — every benchmark. `docs/CHANGELOG.md`. `docs/HANDOVER.md` — setup/tools.
- `tools/harness/` — runs the real game headless (kg.py one game, bench.py variants×seeds, gate.py quality gate,
  longrun.py long runs). `tools/runner/` — job runner on the user's PC (fast, 12 threads).

## Where we work (user decision 2026-12-02)
- Work directly in the user's PC copy `D:\kittens-sim\kittens-auto-git` (device shell: `$HOME/mnt/kittens-sim/...`).
  The cloud workspace is only a fallback when the PC is off.
- START OF EVERY SESSION: ask the user for access to `D:\kittens-sim` (device_request_folder_access) AND for
  delete permission there (device_request_delete_permission; git needs it). Without them, stop and ask.
- Git: local operations in the device shell with `bash tools/runner/g.sh <args>` (Windows line endings + author).
  The device shell can't reach GitHub (same as the TFWR project): `bash tools/runner/push.sh` writes
  tools/runner/xfer/dev.bundle; stage it (device_stage_files), then in a cloud clone:
  `git fetch BUNDLE dev:pc && git push origin pc:dev` (release: also `pc:main`, see PLAYBOOKS).
- Commit after each finished change (cheap, it is the undo button). Push at milestones: a better version,
  a batch of results, or before the conversation gets long. No PRs: dev → main is a fast-forward after the gate.

## Working rules
- Budget first: the user is on the Pro plan and credits are expensive. One step per reply. Read only the docs you
  need. Batch experiments into one job. Short tool output (tail, one line per variant). No polling loops.
- Subagents only when they clearly save credits (e.g. reading a huge wiki page or source file for one fact).
  Never spawn agents for things the main session can do in a few calls.
- Tests run through the PC runner (`tools/runner/run.sh`); never in the cloud workspace.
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
