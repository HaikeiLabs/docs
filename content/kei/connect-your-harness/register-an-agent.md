---
title: Register an agent you built
description: "List an agent built with the Agentware SDK on a runtime installation with kei harness add, and fix the two common errors."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 220
---

# Register an agent you built

`kei harness add` is only for an agent built with the SDK (Agentware) that you want listed on an installation. Claude Code, Codex, OpenCode and Cursor don't need it, and `kei connect pi` runs it for you: see [Set up your coding agent](/kei/connect-your-harness/harness-setup).

```sh
kei harness add --kind custom                         # this machine's installation and its default agent
kei harness add --kind custom --agent <AGENT_UUID>    # another agent assigned to the installation
kei harness list --installation <INSTALLATION_UUID>
```

The agent sends each protected call to `kei-proxy authorize` through Agentware's `KeiProxyEvaluator`. Calls that match no policy are denied.

## If it fails

- **`ALREADY_EXISTS`:** that agent is already registered on the installation. Pass `--agent` with a different one.
- **`no default agent found`:** pass `--agent`, or set a default:

```sh
kei bot agents add --installation <INSTALLATION_UUID> --agent <AGENT_UUID> --default
```
