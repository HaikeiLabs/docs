---
title: Saved tools or generated scripts
description: "Why a saved function is steadier, easier to test and cheaper in tokens than a script the model writes again each time."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why build your own agent?](/agentware/guides/why-build-your-own-harness). A general agent writes its steps again each time; an agent you build calls functions you saved.

## Saved functions run the same way every time

When a general agent needs to do a task, it often writes a script, runs it and reads the output. Next time it writes the script again, a little differently. The steps drift, a flag changes, an edge case is handled one run and missed the next.

A tool is a saved function. You write `refund_order` once, review it, test it, and the model only chooses when to call it and with which arguments. The code that touches your systems is the same on every run, and your agent can check the arguments against the tool's schema before it runs. That is also what makes the agent testable: an eval can check that the model called `refund_order` with the right order ID, which is much easier to pin down than whether a generated script did the right thing. See [Describe a tool](/agentware/build/describe-a-tool).

## Fewer tokens on every turn

The agent sends every tool definition with every model request. A handful of short definitions costs little. A general agent with several MCP servers can send dozens of tool descriptions on each turn, most of which the task never uses, and pays for them on every step of the loop.

The same goes for the work itself. A saved function returns only the fields the model needs. A script the model wrote, or a command it ran, tends to return whatever the program printed, and all of it goes back into the context.
