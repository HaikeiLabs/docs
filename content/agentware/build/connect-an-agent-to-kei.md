---
title: Connect your agent to the Kei runtime
description: "The short path from the kei CLI to a running agent: sign in, create a runtime installation, register the agent and its tools, then run it."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 102
---

This is the Kei path from [Build your first agent](/agentware/build/overview). [Run Kei locally for your agent](/agentware/build/runtime-setup) has each step in full.

1. [Install the kei CLI](/kei/get-started/install-the-cli), then run `kei login`. An organization owner or admin approves it.
2. Create a runtime installation: in the console, open **Agents → Add Agent**. The runtime credential is shown once; put it straight into your secret manager.
3. Register the agent: `kei harness add --kind custom --installation INSTALLATION_ID`. The CLI resolves the assigned agent for that installation.

## Register tools and run it

1. Register tools: use `ToolSpec` with a `harness_executor` route over the runtime socket (`POST /v1/tools:register`), or sync a `tools.json` manifest with `kei harness sync --harness custom --manifest tools.json`. The manifest is tool metadata, not a permission grant. By default, a sync removes every tool this installation registered that is not in the manifest; see [Register tools](/agentware/build/register-an-sdk-agent#register-tools-over-the-runtime-socket).
2. Start the runtime daemon, `kei-proxy serve`. The SDK finds its Unix socket through `KEI_RUNTIME_SOCKET_PATH`.
3. Run the agent. An explicit allow lets the tool run, a deny returns `reason_code` and `hint`, and a socket or protocol failure fails closed.
