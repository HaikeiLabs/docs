---
title: Fix a setup in the wrong workspace
description: "Fix a coding agent or a runtime that uses a different Kei workspace from the one you meant."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 15
nav_parent: kei/get-started/troubleshooting
---

# Fix a setup in the wrong workspace

Find the symptom, then fix the workspace it points to. For the setup steps, see [Set up a workspace](/kei/workspaces).

## The coding agent is connected to the wrong workspace

**Symptom:** The agent's calls are decided by policies you did not write, or a policy you wrote has no effect.

**Cause:** `kei connect` without `--workspace` picks the organization's default workspace for you, so the runtime receives the default workspace's policy bundle.

**Fix:** Replace the machine's credential with one for the workspace you meant. Running `kei connect` again is not enough, because a connected machine keeps its saved credential. Follow [Replace the credential](/kei/runtime/replace-the-runtime-credential) with `--workspace <workspace-name>`, then sync:

```bash
kei harness sync
```

`kei connect` prints the organization and the workspace it picked before it asks you to confirm. Read that line.

## The runtime is bound to a different workspace

**Symptom:** The runtime authenticates, but every protected call is denied, or the policy bundle is empty.

**Cause:** The runtime credential was issued for another workspace. The credential decides the workspace scope of the policy bundle, so a runtime bound to the wrong workspace never sees your policies.

**Fix:** Check the installation, then [replace its credential](/kei/runtime/replace-the-runtime-credential) with one for the right workspace:

```bash
kei bot status --installation <installation-id>
```
