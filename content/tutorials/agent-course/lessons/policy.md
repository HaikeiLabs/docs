---
id: policy
num: 4
title: "Who decides? Your local policy"
mins: 4
lede: "The model can ask for anything. A policy in your code decides before the tool runs, with a rule name and a reason."
quiz:
  q: Who decides whether a tool runs?
  opts:
  - The model
  - Your policy code
  - The Hacker News API
  - The response validator
  a: 1
  why: The model can ask for anything. evaluate decides, before the tool runs.
---

## The evaluate function

`withPolicy` [[1]] checks every call. Only `hn_top_stories` is allowed [[2]]. Each decision names the rule that made it [[3]] and gives a reason the user can read [[4]].

```typescript title="agent.ts" marks="1=1;2=2;3=3;5=4"
  }).withPolicy({ evaluate(name) {
    const allowed = name === 'hn_top_stories';
    const rule = name === 'hn_post_comment' ? 'deny-comments' : allowed ? 'read-stories' : 'deny-other-tools';
    return { action: allowed ? Action.ALLOW : Action.DENY, rule,
      reason: allowed ? 'Reading stories is allowed' : 'Only reading stories is allowed', timestamp: new Date() };
  } });
```

`hn_post_comment` is not registered with the model, so only your code can call it, and the policy still stops it. The check happens in your code, not in the model. That is the point: the decision belongs to you.

Add its name to `evaluate` and return `Action.DENY` with a rule and a reason.
