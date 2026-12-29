---
title: Find policies that do not show up
description: "Fix a kei policy list that is empty, or that shows policies from another Kei workspace."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 31
nav_parent: kei/get-started/fix-a-missing-deny
---

# Find policies that do not show up

Use this page when your policies are missing from the list. For the setup steps, see [Set up a workspace](/kei/workspaces).

**Symptom:** `kei policy list` returns nothing, or returns policies you did not create.

**Cause:** The CLI is reading a different workspace. When nothing is selected, the CLI falls back to the organization's default workspace, so a policy you created in another workspace is invisible.

**Fix:** Name the workspace explicitly, then list again:

```bash
kei policy list --workspace <workspace-name>
kei workspaces current
```

If the workspace name is misspelled, the CLI refuses to guess and lists the workspaces you can reach.
