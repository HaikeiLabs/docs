---
title: Create the Open WebUI agent and installation
description: "Step 1 of the Open WebUI setup: create the chat agent and an openwebui runtime installation, and put its credential in your secret manager."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 102
nav_parent: kei/connect-your-harness/openwebui
---

# Create the Open WebUI agent and installation

This is step 1 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). Run `kei login` first; if `kei --help` ever disagrees with this page, follow the CLI.

## The agent and the installation

The installation is the runtime's identity in Kei. Its platform must be `openwebui`: that is what makes Open WebUI users resolve as `(openwebui, <Open WebUI user id>)` identities.

1. Create the chat agent in the Kei console (the CLI has no agent create command) and note its ID.
2. Create the installation, bound to that agent:

```bash
kei bot init --platform openwebui --name acme-chat --agent <agent-id> --workspace <workspace>
kei bot list                                   # note the installation ID
kei bot agents list --installation <installation-id>
```

## The runtime credential

The runtime credential is `KEI_RUNTIME_TOKEN`. Kei shows it once. `kei bot credential` refuses to write it to a terminal, so pipe it straight into your secret manager:

```bash
kei bot credential --installation <installation-id> --workspace <workspace> \
  | <your secret-manager import command>
```

Never print it, paste it, or put it in a file in the repository. To rotate it later, use `kei bot credential --rotate` the same way, then restart the container: the old token stops working immediately.

You also need `KEI_RUNTIME_CONTROL_PLANE_URL`, the Kei control plane's base URL (no `/api/v1` suffix). The console shows it next to the credential.
