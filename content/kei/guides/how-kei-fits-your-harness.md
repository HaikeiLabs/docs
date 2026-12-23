---
title: How Kei fits your coding agent
description: "Kei adds tool-call policies, model routing and audit logs to the coding agent you already run. Agentware is the open-source SDK that connects them."
type: read-and-use
product: kei
nav_group: Guides
parts:
  - what-kei-adds
  - where-kei-sits-in-the-loop
  - how-coding-agents-connect
---

Kei is the Haikei Labs layer that adds tool-call policies, model routing and audit logs to the agent you already run. You keep your coding agent and your model. Kei decides which tool calls are allowed, tells the coding agent which model to use, and records what happened. Agentware is the open-source SDK you use to connect an agent you build yourself.

## Three words to know {#harness-agent-and-kei}

| Term | What it is |
| --- | --- |
| Coding agent | The program that runs the model loop: it sends the conversation to a model, reads the tool calls the model asks for, runs the tools and sends the results back. Examples: Claude Code, Codex, OpenCode and Pi. |
| Agent | One configuration a coding agent runs: a model, a system prompt and a set of tools. Examples: a code-review agent, a support agent. |
| Kei | The policies, model profiles and audit trail around the coding agent. A small runtime, `kei-proxy`, runs beside the coding agent and makes each decision on your machine. |

Kei does not run your agent loop or replace your coding agent.

## In this guide

- [What Kei adds](/kei/guides/what-kei-adds#what-kei-adds) {#what-kei-adds}, and [what stays in your environment](/kei/guides/what-kei-adds#what-stays-in-your-environment) {#what-stays-in-your-environment}
- [Where Kei sits in the agent loop](/kei/guides/where-kei-sits-in-the-loop) {#where-kei-sits-in-the-loop}, and [how Kei decides](/kei/reference/how-kei-decides)
- [How each coding agent connects](/kei/guides/how-coding-agents-connect#how-each-coding-agent-connects) {#how-each-harness-connects}, and [whether you need Kei to start](/kei/guides/how-coding-agents-connect#do-you-need-kei-to-start) {#do-you-need-kei-to-start}

## Next steps

- Take the [Intro to tool calls course](/agentware/course/) to see the loop step by step.
- Connect a coding agent you already use: [Set up your coding agent](/kei/connect-your-harness/harness-setup), or build your own: [Agentware overview](/agentware/build/overview).
