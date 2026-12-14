---
title: Where Kei sits in the agent loop
description: "Follow one tool call through the agent loop: where Kei decides, what happens on an allow or a deny, and when it is recorded."
type: read-and-use
product: kei
section: guides
---

Part of [How Kei fits your coding agent](/guides/how-kei-fits-your-harness/). An agent loop repeats the same steps until the model answers without asking for a tool. Kei adds one step before a tool runs and one after.

```text
model asks for a tool call
            │
            ▼
       Kei decides
            │
     ┌──────┴───────┐
   allow           deny
     │               │
agent runs     the tool never runs;
 the tool      the agent gets a reason
     │               │
     └──► audit ◄────┘
            │
            ▼
  back to the model
```

1. The coding agent sends the conversation and the tool definitions to the model.
2. The model replies with a tool call: a tool name and arguments.
3. Before running it, the coding agent asks Kei. For an Agentware app or Pi, that question goes to `kei-proxy` over a local socket. For Claude Code, Codex, OpenCode and Cursor, Kei has already written your policies into the coding agent's own permission settings, and the coding agent applies them.
4. On allow, the coding agent runs the tool. On deny, the tool does not run, and the coding agent gets a reason code instead of a result.
5. The decision is recorded for audit, and the loop continues.
