---
id: run-only-on-allow
title: "The evaluator replaces evaluate"
description: "Put the Kei policy evaluator in front of a tool so it runs only when allowed."
lede: "The evaluator is ready. Put it in front of the tool."
---

Each call goes through the evaluator [[1]], and the `echo` tool runs only on an allow [[2]]. In this example, the fake proxy denies `delete_everything`; the registered setup sends the tool name to Kei, where an admin manages the policy. For a registered agent, register the tool manifest before starting `kei-proxy serve`; then route each tool call through the evaluator before its executor runs.

```typescript title="index.ts" marks="1=1;2=2"
    const decision = await evaluator.evaluate(tool, args, caller);
    const result = decision.action === Action.ALLOW ? echo.execute(args) : undefined;
```
