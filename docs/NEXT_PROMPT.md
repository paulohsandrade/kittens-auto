# Prompts: first message of a new chat, and subagent prompts (the main chat fills one in for the Agent tool)

## First message of a new chat (the user pastes this)
Project Kittens Auto. Read D:\kittens-sim\kittens-auto-git\CLAUDE.md, then docs\HANDOVER.md; other docs only when a
task needs them. Device tools: load device_bash with ToolSearch; ask for folder access to D:\kittens-sim and delete
permission there. You are the coordinator (CLAUDE.md "Coordinator + subagents"): give the big task in
docs\NEXT_PROMPT.md "Tooling" to a fresh general-purpose subagent, then bring me its report in plain words with the
decisions I need to make. Before it starts, tell me in two lines what it will do and roughly how long. I keep
tools\runner\start_runner.bat open.

## Template (subagent)
Read D:\kittens-sim\kittens-auto-git\CLAUDE.md, then docs\HANDOVER.md, then only: <docs the task needs>.
Device tools: load mcp__remote-devices__device_bash with ToolSearch. D:\kittens-sim is connected (device
~/mnt/kittens-sim; delete permission granted). Git: bash tools/runner/g.sh. Every simulation through the PC runner
(tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]; several: max 0 + wait.sh N1 N2).
TASK: <what to find / build>
START STATE: <fresh game | tools/harness/saves/local/long-s1/yNNN.txt>
GOAL / STOP: <condition>; give up and report if <limit>.
HARD RULES: never push to main or release (the main chat does that with the user); keep gate.py passing on dev;
short outputs; you are the only agent editing the docs now.
WHEN DONE: one line per result in EXPERIMENTS; CHANGELOG/BACKLOG/HANDOVER if things changed; commit with g.sh.
REPORT (max ~15 lines, plain words): results with numbers, what changed, decisions for the user, open questions.

## Night tuner (next task; design + rules: BACKLOG item 0b, DECISIONS "Night tuner rules")
Read CLAUDE.md, HANDOVER, BACKLOG 0b, DECISIONS "Night tuner rules", HANDOVER "Tools" (ka.py, fixtures, runner).
TASK: build `python tools/harness/ka.py tune --hours N` (mode 1: settings; mode 2 techPath moves if time allows):
declared ranges per setting, one-at-a-time sweep first, staged y50 → y200 → y400 on the same seeds (fixtures),
deaths disqualify, results appended to a file, morning summary ≤ 10 lines, stops cleanly when the runner closes.
Only settings/orders; never code changes, never main. Test with a short run (--hours 0.2) and log it in EXPERIMENTS.
GOAL / STOP: a short run gives a sensible summary; report the expected number of variants per night.

## Tooling (2026-12-04) — DONE 2026-12-04 (ka.py + new runner; speed numbers: job tooling-speed, BACKLOG -1)
Read CLAUDE.md, docs\HANDOVER.md ("Tools", "Gotchas"), docs\ARCHITECTURE.md only if needed. Model to copy:
D:\Stuck in Time speedrunning\sim (ask folder access; read its CLAUDE.md, docs\SPEC.md "One command" and
"PC job runner", claude\tools\run.sh + wait.sh, claude\watcher.ps1; read only, never change that project).
GOAL A — tokens: make one command `python tools/harness/ka.py <sub>` (like engine/sit.py there) with short outputs
(≤ ~10 lines; full output to a file): status (versions, git, last gate), gate, bench (variants inline, JSON safe),
long (from fresh or a save), probe NAME (tools/harness/probes/*.js) on a save after N ticks, ledger. Runner: copy the
heartbeat ("RUNNER CLOSED" warning), queue-only mode (max 0), wait for several jobs in one call, and start python
directly without a shell so JSON/quotes survive (then retire the variants-file workaround). Update CLAUDE.md, HANDOVER,
PLAYBOOKS and the kittens-* skills' text in docs\PLAYBOOKS.md to use ka.py.
GOAL B — speed: measure first (profile.py / timers): browser start, game.tick, script cycle, effect cache. Then try,
keeping results the same (compare per-seed kittens/techs at y50 fresh and y300→y400 from the long-s1 save):
(1) cheaper per-tick work (skip UI/render, cache-every, cycle-every 10→20/50 only if results hold);
(2) several games per browser / a process pool instead of one browser per game;
(3) checkpoint fixtures with a fingerprint (hash of kittens-auto.js + harness + settings) like Stuck in Time's stage
snapshots: fresh→y50/y100/y200/y300 saves rebuilt only when the code changed, so mid-game tests start from them;
(4) running the game without a browser (Node + a minimal DOM shim) if the game code allows it — estimate the work
first and report before a big rewrite; (5) the game's own bulk/offline catch-up (e.g. redshift/offline progress
code) to skip ticks while the script is only waiting — only if exact enough.
GOAL / STOP: stop after the clear wins are in and measured; report bigger options with an estimate instead of
building them. Speed numbers: ticks/s for one game, and wall time of gate.py and of a 2-seed y300→y400 run.
HARD RULES: as in the template. kittens-auto.js behaviour must not change in this task (gate.py identical numbers).
REPORT: before/after speeds, new commands, what the user must do (e.g. restart the runner), options needing a decision.
