---
title: Register an SDK agent and its tools
description: "Step 4 of the local runtime setup: register the Agentware SDK agent with Kei, then register its tools over the runtime socket."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 24
nav_parent: agentware/build/runtime-setup
---

This is step 4 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup). The agent type is **SDK (Agentware)**; its API kind is `custom`. Use the installation ID from the console. The CLI resolves the assigned agent for that installation; if there is no default agent, assign one with:

```sh
kei bot agents add --installation INSTALLATION_ID --agent AGENT_ID --default
```

Register the agent:

```sh
kei harness add --kind custom --installation INSTALLATION_ID
```

## Register tools over the runtime socket

From Agentware 0.11.0, you can register tools directly with `kei-proxy` over its Unix socket. Use `ToolSpec` with an explicit `harness_executor` route; the tool name must match the name your agent authorizes. The socket API is `POST /v1/tools:register`, available in `kei-proxy` v0.3.0 or later.

Agentware 0.21.0 or later sends a `kei.tool-manifest/v4` manifest and needs `kei-proxy` v0.17.0 or later. By default, it removes every tool this installation registered that is not in the list. [How to keep them with each SDK](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md#choose-merge-in-an-sdk).

See the language-specific setup pages for code examples:

- [Go: register tools](/agentware/build/go#register-tools-over-the-socket)
- [Python: register tools](/agentware/build/python#register-tools-over-the-socket)
- [TypeScript: register tools](/agentware/build/typescript#register-tools-over-the-socket)

Or [sync a tools manifest with the CLI](/agentware/build/sync-a-tools-manifest).
