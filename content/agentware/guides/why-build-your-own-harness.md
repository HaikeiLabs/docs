---
title: Why build your own agent?
description: "An agent with a few saved tools is easier to limit, test and pay for than a general agent with a shell and MCP servers. How Pi compares with a blank file."
type: read-and-use
product: agentware
nav_group: Guides
parts:
  - saved-tools-vs-scripts
  - why-mcp-and-a-shell-are-hard-to-limit
  - pi-or-a-blank-file
---

A general coding agent can do almost anything. That is just bloat when you need it to do one thing and do it well. An agent you build for that job carries only the tools the job needs, runs the same code every time, and is something you can put limits on and test. This guide explains the trade-off, then compares building on Pi with starting from a blank file. If Kei is new to you, read [How Kei fits your coding agent](/kei/guides/how-kei-fits-your-harness) first.

## Fewer tools, less room to go wrong

A model picks from the tools you give it. Each extra tool is another wrong choice it can make: a write tool it calls when it only needed to read, or a search it skips because another tool looked close enough. A support agent that can only look up an order, refund an order and search the FAQ has three ways to act. The same agent with a shell and a filesystem has thousands.

A short, closed tool list also makes policy simple. You can name every tool in a Kei policy, and for an Agentware agent a tool call that no policy allows is denied.

## In this guide

- [Saved functions run the same way every time](/agentware/guides/saved-tools-vs-scripts#saved-functions-run-the-same-way-every-time) {#saved-functions-run-the-same-way-every-time}, and cost [fewer tokens on every turn](/agentware/guides/saved-tools-vs-scripts#fewer-tokens-on-every-turn) {#fewer-tokens-on-every-turn}
- [Why MCP and a shell are hard to limit](/agentware/guides/why-mcp-and-a-shell-are-hard-to-limit) {#why-mcp-and-a-shell-are-hard-to-limit}
- [Choose Pi or a blank file](/agentware/guides/pi-or-a-blank-file) {#pi-or-a-blank-file}

## Next steps

- See the loop and a tool call step by step in the [Intro to tool calls course](/agentware/course/).
- Start an agent of your own: [Agentware overview](/agentware/build/overview).
- Put Kei policies on it: [Policy and audit in Agentware](/agentware/build/policy-and-audit).
- Connect Pi to Kei: [Set up your coding agent](/kei/connect-your-harness/harness-setup).
