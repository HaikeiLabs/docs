---
title: Choose the workspace the CLI uses
description: "How the kei CLI picks a workspace, and what the default workspace is for."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 22
nav_parent: kei/workspaces/organization-or-workspace
---

# Choose the workspace the CLI uses

Check which workspace the CLI uses before you change anything in it. To create a workspace, see [Set up a workspace](/kei/workspaces).

Every organization has one default workspace. It is created with the organization and is usually named `Default`. The console cannot delete it.

The default workspace is where the CLI lands when you do not name a workspace:

```bash
kei workspaces list
kei workspaces current
```

`kei workspaces list` prints the workspaces you can reach and marks the current one with `*`. `kei workspaces current` prints the workspace the CLI would use now, or `No current workspace set; run kei workspaces use NAME.`

The CLI picks a workspace in this order:

1. the `--workspace` flag
2. the `KEI_WORKSPACE` environment variable
3. the deprecated `KEI_WORKSPACE_ID` environment variable
4. the workspace saved with `kei workspaces use`
5. the organization's default workspace

> **Note:** `KEI_WORKSPACE_ID` is deprecated. Use `KEI_WORKSPACE` with a workspace name, or run `kei workspaces use`.
