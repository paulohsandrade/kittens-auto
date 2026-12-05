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
