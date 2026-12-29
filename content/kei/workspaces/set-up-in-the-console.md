---
title: Set up a workspace in the console
description: "Create a Kei workspace in the console, then add its groups, connectors, runtime installation and coding agent."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 11
nav_parent: kei/workspaces
---

# Set up a workspace in the console

These steps do the whole setup in the console. To use the terminal, or to test first, see [Set up a workspace](/kei/workspaces).

> **Note:** Connectors are behind a feature flag and may not be on for your organization.

1. **Create the workspace.** Open **Settings → Workspaces** and choose **Create Workspace**, or follow the **New Workspace** link in the left navigation. Give it a name that says who it is for, such as `payments-team`. The new workspace becomes your current one.
2. **Add members and groups.** Open **Settings → Groups** in the new workspace and choose **New group**. Add the users and agents that should share access. Membership is per workspace, so add each person in every workspace they need.
3. **Bind connectors.** Open **Connectors**, choose **Add connector**, and create the connector in this workspace. Approve its tool manifest, then use **Grant access** to create a policy that lets the group use it. A connector binding wires the connector in; only a policy grants access. See [Grant a connector](/kei/connectors/grant-a-connector).
4. **Bind a runtime installation.** Open **Agents → Add Agent**, name the agent, and choose this workspace for its model profile. The wizard creates the runtime installation and reveals the installation credential once. Store it in your secret manager. See [Set up your coding agent](/kei/connect-your-harness/harness-setup).
5. **Connect your coding agent.** A [coding agent](/kei/reference/glossary#harness) such as Claude Code or Codex talks to the runtime through `kei-proxy`. Name the workspace so the runtime is bound to the one you just built:

   ```bash
   kei connect claude-code --workspace payments-team
   ```
