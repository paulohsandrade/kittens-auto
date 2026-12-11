import sys, json
d = json.load(sys.stdin)
c = (d.get("tool_input") or {}).get("command", "")
is_sub = bool(d.get("agent_id") or d.get("agent_type"))
if ("tools/runner/run.sh" in c or "tools/runner/wait.sh" in c) and not is_sub:
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse",
        "permissionDecision": "deny",
        "permissionDecisionReason": "Runner jobs must go through the quick (Haiku) subagent."}}))
