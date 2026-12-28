---
title: Install the kei CLI
description: "Install the kei CLI and the Kei runtime on macOS or Linux with one command, then check that both work."
type: read-and-use
product: kei
validated: 2026-12-11
validated_with: kei v0.7.2
nav_group: Get started
nav_order: 10
---

# Install the kei CLI

Run this on the macOS or Linux machine where your agent runs:

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash
```

It installs two programs: `kei`, the CLI, and `kei-proxy`, the Kei runtime.

> **Warning:** On a Mac with no `/usr/local/bin` folder, the installer stops with `Permission denied`: [choose a folder you own](/kei/get-started/installer-options#choose-a-folder).

## Check it worked

Run `kei --version` and `kei-proxy --version`. The first prints `kei 0.7.2` or later. If not, see [Fix install problems](/kei/get-started/fix-install-problems).

## What is what

| Name | What it is |
| --- | --- |
| **Kei** | The platform: policies, groups and the audit log for your agents. |
| **The runtime** | `kei-proxy`, the binary you distribute to wherever your agents run. It holds your policies and decides the tool calls sent to it. |
| **The kei CLI** | Kei in your terminal: sign in, connect agents, manage policies. |
| **Agentware** | Open-source tools for building your own agent. |

## Next

[Connect your coding agent](/kei/get-started/bring-your-agent), or see [Installer options](/kei/get-started/installer-options) {#installer-options}.
