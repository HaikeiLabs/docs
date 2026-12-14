---
title: How each coding agent connects to Kei
description: "How Kei policies reach Claude Code, Codex, OpenCode, Cursor, Pi, Open WebUI and an agent you build, and when you need Kei at all."
type: read-and-use
product: kei
section: guides
---

Part of [How Kei fits your coding agent](/guides/how-kei-fits-your-harness/). The way policies reach a tool call depends on the coding agent you run.

## How each coding agent connects

| Coding agent | How Kei policies apply |
| --- | --- |
| Claude Code, Codex, OpenCode | `kei harness sync` renders your policies into the coding agent's native permission settings. The coding agent makes its own allow, deny or ask decision, and a Kei hook reports the activity for audit. |
| Cursor | The same native-first approach, written to the Cursor CLI's permission settings. |
| Pi | The `kei-lime-pi` extension asks `kei-proxy` over its owner-only Unix socket before Pi's built-in tools run. The runtime token stays in the `kei-proxy` daemon, out of Pi. |
| Open WebUI | The `openwebui-kei` image with Kei's tool integration. |
| An agent you build | Agentware's `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. Anything other than an explicit allow is a deny, including an unreachable runtime. |

Setup steps for each one are in [Set up your coding agent](/kei/connect-your-harness/harness-setup). For an agent you build, start with [Policy and audit in Agentware](/agentware/build/policy-and-audit).

## Do you need Kei to start?

No. Agentware runs on its own. The [first-agent example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/first-agent) builds an agent with one typed tool, checks each call against a local policy and prints an audit record, with no Kei account. Add Kei when you want policies that a team manages in one place, model profiles you can switch without a deploy, and one audit trail across every agent your team uses.
