---
title: Coding agents Kei works with
description: "How Kei policies apply in Claude Code, Codex, OpenCode, Cursor, Pi, Open WebUI and an agent you build."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 242
---

# Coding agents Kei works with

This is part of [What is Kei](/kei/overview).

| Agent | How Kei policies apply |
| --- | --- |
| Claude Code, Codex, OpenCode | `kei harness sync` writes your policies into the coding agent's native permission settings. The coding agent makes its own allow, deny or ask decision, and a Kei hook reports the activity for audit. |
| Cursor | The same native-first approach, written to the Cursor CLI's permission settings. |
| Pi | The `kei-lime-pi` extension asks `kei-proxy` over a local socket before Pi's built-in tools run. |
| Open WebUI | The `openwebui-kei` image with Kei's tool integration. |
| An agent you build | Agentware's `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. Anything other than an explicit allow is a deny. |

For how a policy reaches each coding agent, read [How Kei applies policies to coding agents](/kei/reference/how-it-works).

To connect one, start with [Connect your coding agent](/kei/get-started/bring-your-agent).
