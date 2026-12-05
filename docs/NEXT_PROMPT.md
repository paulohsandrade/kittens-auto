# NEXT_PROMPT (written 2026-12-05 by /finish)

Old and finished prompts: docs/archive/prompts.md.

## Next step: culture storage (user's choice 2026-12-05)
Goal: give the script enough culture storage to buy Cultural Exchange and Fascism (BACKLOG item 4).
Model: sonnet (worker) - defined code and experiment task.
Read first: CLAUDE.md, HANDOVER, BACKLOG item 4 and "User requests 2026-12-04"; grep GAME_FACTS "Manuscript" and "Fascism";
grep kittens-auto.js "culture" (craftStorage ~89, craft rule ~864, producer pick ~1020); grep DECISIONS "fascism".
Do:
1. Probe why the policies are not bought: `bash tools/runner/run.sh cult "python tools/harness/ka.py probe goals --load y300 --ticks 4000"`
   (also probe storage). Find the culture price against the culture cap, and which storage options exist in the game source.
2. Fix on dev; compare long runs, 3 seeds:
   `python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 5 --ticks 200000 --start-year 300 --tag _cult`
3. `python tools/harness/ka.py gate` through the runner; log EXPERIMENTS/CHANGELOG.
Reference 0.9.5 (kittens/techs): y400 81.0/25, y450 88.0/25.3, y550 98.3/28.7; 0 deaths.
Done when: Fascism adopted by y200 (BACKLOG metric; check from fresh) or the blocker is proven and reported;
kittens/techs not worse than the reference; gate PASS.
Do NOT: pick Republic (blocks Fascism); run `gate --update`; push main.
Ask me before: releasing to main.
After: run /finish

## After that
- Titanium/gold producers (BACKLOG items 2-3; full prompt in docs/archive/prompts.md).
- Night run (PLAYBOOKS "Night run"), then "Night review" below.
- BACKLOG -1: tooling speed follow-up.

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
