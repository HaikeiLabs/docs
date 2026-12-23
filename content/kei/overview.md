---
title: What is Kei
description: "Kei adds tool-call policies, model routing and audit logs to the coding agent you already use. See its main pieces and where to start."
type: read-and-use
product: kei
---

# What is Kei

Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use: no separate router in your infrastructure.

Kei blocks unauthorized actions before they run, keeps agents on the models your administrators approved, and records what each agent did.
<!-- TODO: no docs page yet describes distributing agents and skills across a company; link it once one exists. -->

## What is what

| Name | What it is |
| --- | --- |
| **Kei** | The platform: policies, groups and the audit log for your agents. |
| **The runtime** | `kei-proxy`, the binary you distribute to wherever your agents run. It holds your policies and decides the tool calls sent to it. |
| **The kei CLI** | Kei in your terminal: sign in, connect agents, manage policies. |
| **Agentware** | Open-source tools for building your own agent. |

## Limit what your agent can run

Command policies control which shell commands, skills and file paths Claude Code, Codex or OpenCode may use. Start with [Govern coding agent commands](/kei/policies/govern-harness-commands), and see [Policies, explained](/kei/policies/policies-explained) for how the parts fit together.

To try rules first, open the [policy playground](https://playground.haikeilabs.com/policy?source=docs-kei-overview-limit-agent) and choose the **Limit what your local agent can run** preset. It denies force pushes and every `kubectl` command, allows `git commit` and `npm run dev`, and denies anything else.

## Next steps

- Connect the agent you use and see one allowed and one denied call: [Kei quickstart](/kei/get-started/bring-your-agent).
- See where Kei sits in the agent loop: [How Kei fits your coding agent](/kei/guides/how-kei-fits-your-harness).
- Read more: [why teams use Kei](/kei/overview-why-teams-use-kei) {#why-teams-use-it}, [the main pieces](/kei/overview-main-pieces) {#the-main-pieces}, and [the coding agents it works with](/kei/overview-coding-agents) {#harnesses-it-works-with}.
