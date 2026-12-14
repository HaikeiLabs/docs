---
title: Deny a tool in your code
description: "Use a local Agentware policy to stop a tool call before it runs, with a rule name and a reason."
type: read-and-use
product: agentware
language: typescript
---

# Deny a tool in your code

Step 1 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). You keep the agent from the previous tutorial and look at the function that decides for every tool call.

The agent holds its policy in code. In `agent.ts`, the `evaluate` function inside `withPolicy` decides for every tool call:

```typescript
    const allowed = name === 'hn_top_stories';
    const rule = name === 'hn_post_comment' ? 'deny-comments' : allowed ? 'read-stories' : 'deny-other-tools';
    return { action: allowed ? Action.ALLOW : Action.DENY, rule,
      reason: allowed ? 'Reading stories is allowed' : 'Only reading stories is allowed', timestamp: new Date() };
```

`Action.ALLOW` lets the call run. `Action.DENY` stops it before the tool executes, with the rule that decided and a reason for the user. The example denies two kinds of calls: `hn_post_comment` under `deny-comments`, and any other tool under `deny-other-tools`. The model never sees `hn_post_comment`, because it is not registered, so only your code can call it, and the policy still stops it.

To deny a tool of your own, add its name to `evaluate` and return `Action.DENY` with a rule and a reason.
