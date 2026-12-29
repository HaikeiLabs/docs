---
title: Create and bootstrap a runtime for your agent
description: "Step 1 of the local runtime setup: sign in with the kei CLI, create a runtime installation in the Kei console, and bootstrap kei-proxy."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 21
nav_parent: agentware/build/runtime-setup
---

This is step 1 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup).

## Install and sign in

[Install the kei CLI](/kei/get-started/install-the-cli), which also installs the `kei-proxy` runtime. Then sign in as an organization owner or admin, and approve the request in your browser:

```sh
kei login
```

The CLI stores its login credential in the operating system credential store. Do not copy it into a file, command argument, or your agent's environment.

`kei connect` sets up coding agents such as Claude Code and Codex. An agent you build runs the runtime itself, so it gets its own installation and credential in the next steps.

## Create a runtime installation

In the Kei console, open **Agents → Add Agent**. Name the agent, choose a model profile, and create the installation. The last step shows the runtime credential once: put it straight into your secret manager. Note the installation ID under **Setup diagnostics**; you need it below. Skip the workstation setup command on that page, which is for coding agents.

## Bootstrap the runtime

Have your secret manager supply `KEI_RUNTIME_TOKEN` (the credential) and `KEI_RUNTIME_CONTROL_PLANE_URL` (`https://app.haikeilabs.com`) to the runtime's environment. Then verify the credential and send the first heartbeat:

```sh
kei-proxy runtime bootstrap
```
