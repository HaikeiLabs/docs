---
title: How a request is evaluated
description: "How Kei collects the policies that match a request, and where each kind of call is decided."
type: reference
product: kei
nav_group: Write policies
nav_order: 101
nav_parent: kei/reference/how-kei-decides
---

# How a request is evaluated

This page adds detail to [How Kei decides](/kei/reference/how-kei-decides).

## The rule, step by step

Kei collects the enabled policies whose source applies and whose destination matches the requested target. Then it checks in this order:

1. If any enabled matching policy has the **deny** effect, the decision is deny.
2. Otherwise, if any enabled matching policy has the **allow** effect, the decision is allow.
3. Otherwise nothing matched:
   - **Desktop coding agent** (Claude Code, Codex, OpenCode): the coding agent makes its own native decision, usually **ask**.
   - **SDK (Agentware)** integration or **connector** operation: the runtime fails closed, and the call is denied.

## Where the decision is made

For `kei-proxy authorize`, the runtime evaluates its current, verified, versioned policy bundle locally. If the bundle expires or cannot be validated, the runtime fails closed.

Desktop shell, skill, and path policies render into local coding agent settings. When no rendered rule matches, the coding agent makes its own native decision. The audit hook reports activity; it does not make a decision or block a call.

A tool call can also declare several capabilities, and needs an allow for each one. See [Required capabilities](/kei/reference/required-capabilities).
