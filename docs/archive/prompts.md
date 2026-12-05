# Archived prompts

## docs/NEXT_PROMPT.md as of 2026-12-05 (verbatim, before cleanup; device-bridge instructions in it are obsolete)

# Prompts: first message of a new chat, and subagent prompts (the main chat fills one in for the Agent tool)

## First message of a new chat (the user pastes this)
Project Kittens Auto. Read D:\Claude Projects\kittens-auto\CLAUDE.md, then docs\HANDOVER.md; other docs only when a
task needs them. Device tools: load device_bash with ToolSearch; ask for folder access to D:\Claude Projects and delete
permission there. You are the coordinator (CLAUDE.md "Coordinator + subagents"): give the big task in
docs\NEXT_PROMPT.md "Night review" to a fresh general-purpose subagent, then bring me its report in plain words with the
decisions I need to make. Before it starts, tell me in two lines what it will do and roughly how long. I keep
tools\runner\start_runner.bat open.

## Template (subagent)
Read D:\Claude Projects\kittens-auto\CLAUDE.md, then docs\HANDOVER.md, then only: <docs the task needs>.
Device tools: load mcp__remote-devices__device_bash with ToolSearch. D:\Claude Projects is connected (device
~/mnt/kittens-sim; delete permission granted). Git: bash tools/runner/g.sh. Every simulation through the PC runner
(tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]; several: max 0 + wait.sh N1 N2).
TASK: <what to find / build>
START STATE: <fresh game | tools/harness/saves/local/long-s1/yNNN.txt>
GOAL / STOP: <condition>; give up and report if <limit>.
HARD RULES: never push to main or release (the main chat does that with the user); keep gate.py passing on dev;
short outputs; you are the only agent editing the docs now.
WHEN DONE: one line per result in EXPERIMENTS; CHANGELOG/BACKLOG/HANDOVER if things changed; commit with g.sh.
REPORT (max ~15 lines, plain words): results with numbers, what changed, decisions for the user, open questions.

## Fixes (user requests 2026-12-04) — DONE on dev 2026-12-04 (CHANGELOG Unreleased; y400 kittens -2.5 trade-off
   for Industrialization by y450 waits for the user's OK, DECISIONS)
Read CLAUDE.md, docs\HANDOVER.md, BACKLOG "User requests 2026-12-04", the storage code in kittens-auto.js
(storageFor, storage chain, compendiumCapCredit) and GAME_FACTS on storage. Check mechanics in the game source.
TASK 1 — no hard cap on storage buildings (today max 15; Industrialization needs 100k science = 17 observatories,
so it is skipped). Replace the count cap with a payback rule: build storage when it unlocks a goal on the path
(tech/building) and its price is worth less than the time it saves; any remaining limit is one tunable
"max payback time" that scales with income (the night tuner will set it later).
TASK 2 — count every bonus craftable items give, like compendiums → science storage (done): read the full list
of craftables with effects from workshop.js (ships, etc.), add them to GAME_FACTS with sources, and let the
planner treat crafting as an option next to buildings for storage/production when it is cheaper.
START STATE: tools/harness/saves/local/long-s1/y300.txt → y450 (2 seeds), plus a fresh y50 gate.
Today (0.9.3): y400 80 kittens / 22 techs; y450 81 / 24 techs; Electricity ~y405; Industrialization never.
GOAL / STOP: Industrialization reached, y400/y450 kittens and techs at least as good, gate PASS, no deaths.
Report after ~3 failed designs. HARD RULES and WHEN DONE: as in the template (no VERSION bump, no main).
REPORT: before/after numbers, which craftables now count, any user decision.

## Night review (after a night run; the main chat can do steps 1-2 itself)
Read CLAUDE.md, HANDOVER (Tools), PLAYBOOKS "Night run", DECISIONS "Night tuner build choices".
TASK: 1. `bash tools/runner/wait.sh night --max 5 --lines 14` (or `python3 tools/harness/ka.py tune --summary`).
2. For each top candidate marked REAL or likely real: verify with one bench job from fresh to y400 on seeds 1-4
   (`ka.py bench --ticks 1600000 --seeds 4 base 'best={...}'`, JSON from best.json) and the gate with the new
   defaults on a branch copy; if it holds, change the DEFAULTS in kittens-auto.js on dev (this is the only code
   change), gate PASS, EXPERIMENTS/CHANGELOG/DECISIONS. A new default changes the fingerprint: the next night
   starts a fresh tuner state around the new defaults.
GOAL / STOP: winners verified or rejected; report numbers and the user's decision points.

## Night tuner — DONE 2026-12-04 (tools/harness/tune.py, `ka.py tune`; EXPERIMENTS "Night tuner short tests")
(after Fixes; design + rules: BACKLOG item 0b, DECISIONS "Night tuner rules")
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

## Titanium/gold producers (next code task, from 2026-12-05)
Read CLAUDE.md, HANDOVER, BACKLOG items 2-3, EXPERIMENTS "Wall after Industrialization", ARCHITECTURE (valuation).
Wall: titanium ~0/s at y450-550 (ships 62, gold 0.22/s). Ideas: valueWS counts iron/gold/titanium/oil/coal
(oil wells, calciners, magnetos, steamworks never built); ships as a payback investment; geodesy earlier.
Start: long-s1 y300 -> y550, 3 seeds (`ka.py long --load y300 --seeds 1 2 3 --segments 5 --ticks 200000
--start-year 300 --tag _x --set k=v`); dev reference y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7. Gate must PASS.


## Archived 2026-12-05 by /finish

# Next prompt

Old and finished prompts: docs/archive/prompts.md.

## Next step: Titanium/gold producers (code task, from 2026-12-05)
Read CLAUDE.md, HANDOVER, BACKLOG items 2-3, EXPERIMENTS "Wall after Industrialization" (grep), ARCHITECTURE (valuation).
Wall: titanium ~0/s at y450-550 (ships 62, gold 0.22/s). Ideas: valueWS counts iron/gold/titanium/oil/coal
(oil wells, calciners, magnetos, steamworks never built); ships as a payback investment; geodesy earlier.
Start: long-s1 y300 -> y550, 3 seeds, through the PC runner:
`python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 5 --ticks 200000 --start-year 300 --tag _x --set k=v`
Dev reference (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7.
Done when: titanium/gold wall improved against the reference (BACKLOG metrics: titanium/year, mansions by y300,
Geodesy reached, zebra trades/year) and gate PASS.

## Follow-ups
- Night run (PLAYBOOKS "Night run"), then "Night review" below; it re-centres on the 0.9.5 defaults.
- BACKLOG item 4: culture storage for Cultural Exchange / Fascism.

## Night review (after a night run; the main chat can do steps 1-2 itself)
Read CLAUDE.md, HANDOVER (Tools), PLAYBOOKS "Night run", DECISIONS "Night tuner build choices" (grep).
1. `bash tools/runner/wait.sh night --max 5 --lines 14` (or `python tools/harness/ka.py tune --summary`).
2. For each top candidate marked REAL or likely real: verify with one bench job from fresh to y400 on seeds 1-4
   (`ka.py bench --ticks 1600000 --seeds 4 base 'best={...}'`, JSON from best.json) and the gate with the new
   defaults on a branch copy; if it holds, change the DEFAULTS in kittens-auto.js on dev (this is the only code
   change), gate PASS, EXPERIMENTS/CHANGELOG/DECISIONS. A new default changes the fingerprint: the next night
   starts a fresh tuner state around the new defaults.
Done when: winners verified or rejected; report numbers and the user's decision points.

## Template (subagent)
Read D:\claude-projects\kittens-auto\CLAUDE.md, then docs\HANDOVER.md, then only: <docs the task needs>.
Every simulation through the PC runner (tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines];
several: max 0 + wait.sh N1 N2).
TASK: <what to find / build>
START STATE: <fresh game | tools/harness/saves/local/long-s1/yNNN.txt>
GOAL / STOP: <condition>; give up and report if <limit>.
HARD RULES: never push to main or release (the main chat does that with the user); keep gate.py passing on dev;
short outputs; you are the only agent editing the docs now.
WHEN DONE: one line per result in EXPERIMENTS; CHANGELOG/BACKLOG/HANDOVER if things changed; commit.
REPORT (max ~15 lines, plain words): results with numbers, what changed, decisions for the user, open questions.
