---
title: Read a session's tree
description: "How to read the tree of an agent session in the Kei console: runs, subagents and spawned coding agents."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 14
---

# Read a session's tree

This page explains the tree you see when you [open an agent session](/kei/audit/agent-sessions).

Each box is a run: one agent at work. Its tool calls are listed in order, oldest first. A box inside another box is a run that the outer one started.

This session has a main run and an `Explore` subagent:

![Session tree with a main run and an Explore subagent inside it, each with its tool calls](/assets/images/agent-sessions/session-with-subagent.png)

An agent can also start another coding agent. That run has the label **spawned** and the name of the agent it started:

![Session tree of a custom agent with a spawned claude_code run inside it](/assets/images/agent-sessions/session-with-spawned-agent.png)

**linkage unknown** above the tree means that Kei knows no parent for any run in it. A session with a single run always shows it.

Next: [read the results of a session](/kei/audit/read-session-results).
