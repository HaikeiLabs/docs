---
title: Who can create or switch workspaces
description: "Who can create, switch, configure and join a Kei workspace, in the console and the CLI."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 23
nav_parent: kei/workspaces/organization-or-workspace
---

# Who can create or switch workspaces

This page lists who can do what with a workspace. For the setup steps, see [Set up a workspace](/kei/workspaces).

- **Create a workspace:** an organization owner or admin. The creator becomes the workspace's first member. In the CLI, `kei workspaces create --name NAME`. In the console, open **Settings → Workspaces** and choose **Create Workspace**, or follow the **New Workspace** link in the left navigation.
- **Switch workspaces:** anyone who is a member of the target workspace. The console has a workspace picker in the left navigation and a **Switch** button on the **Settings → Workspaces** tab. The CLI uses `kei workspaces use NAME`, which saves the choice for your login on that machine.
- **Configure a workspace:** workspace admins and owners create groups, policies, connectors, and runtime credentials. The `autogroup:admin` source covers them. See [Set policies by group](/kei/policies/groups-and-autogroups).
- **Join a workspace:** an owner or admin invites you, or approves your request on the **Approvals** page. See [Ask for access](/kei/policies/ask-for-access).
