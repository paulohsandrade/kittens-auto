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

## Working rules
- Budget first: the user is on the Pro plan and credits are expensive. One step per reply. Read only the docs you
  need. Batch experiments into one job. Short tool output (tail, one line per variant). No polling loops.
- Subagents only when they clearly save credits (e.g. reading a huge wiki page or source file for one fact).
  Never spawn agents for things the main session can do in a few calls.
- Heavy runs go to the PC runner (`tools/runner/run.sh`), not the cloud workspace.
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
