---
title: Agents that connect to Kei
description: "How each kind of agent connects to Kei: the Agentware SDK, Claude Code, Codex, OpenCode, Pi, and Open WebUI."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 141
nav_parent: agentware/build/connect-an-agent-to-kei
---

This table compares the agent types from [Build your first agent](/agentware/build/overview). | Agent type | How it connects |
|---|---|
| **SDK (Agentware)** | `KeiProxyEvaluator` → `kei-proxy authorize`, fail closed. Covers pydantic-ai, Gemini SDK, AWS AgentCore, and bespoke loops. API kind `custom`. |
| **Claude Code, Codex, OpenCode** | Native permission files and a hook. |
| **Pi** | Its own package and local-socket adapter. |
| **Open WebUI** | Its own Python library (`openwebui-kei`), not the SDK path. It reads [tool specs from a deployment-provided file](/kei/connect-your-harness/openwebui-tools-file). |

Not building your own? [Connect the coding agent you use](/kei/get-started/bring-your-agent).
