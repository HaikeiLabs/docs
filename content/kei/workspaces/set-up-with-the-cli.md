---
title: Set up a workspace with the CLI
description: "Create a Kei workspace from the terminal, then add its group, coding agent, runtime installation and connector."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 12
nav_parent: kei/workspaces
---

# Set up a workspace with the CLI

These commands do the whole setup in the terminal. To use the console, or to test first, see [Set up a workspace](/kei/workspaces).

> **Note:** Connectors are behind a feature flag and may not be on for your organization.

```bash
# 1. Create the workspace
kei workspaces create --name payments-team

# 2. Make it the current one for this machine
kei workspaces use payments-team

# 3. Add a group and put the agent's users in it
kei groups create --name developers --workspace payments-team
kei groups members add developers <user-id> --workspace payments-team

# 4. Connect the coding agent; this creates the runtime installation and its agent
kei connect claude-code --workspace payments-team
kei bot status                                   # note the installation ID
kei bot agents list --installation <installation-id>

# 5. Bind a connector to the workspace and wire it to the agent
kei connectors create --name crm --provider http_api \
  --base-url https://crm.example.com \
  --allow-group developers \
  --workspace payments-team
kei connector-bindings create --agent <agent-id> --connector <connector-id> \
  --workspace payments-team
```

Step 4 is the one that matters most. `kei connect` creates a runtime credential. The credential is bound to a workspace, and that binding decides which policy bundle the runtime receives.

Then check the setup:

```bash
kei doctor
```
