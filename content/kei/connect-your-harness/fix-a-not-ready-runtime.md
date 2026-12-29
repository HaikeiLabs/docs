---
title: Fix a runtime that is not ready
description: "Read the policy bundle reason in Diagnostics, and see what happens to calls while the bundle is not ready."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 21
nav_parent: kei/get-started/fix-runtime-status
---

# Fix a runtime that is not ready

Use this when a machine you connected in [Set up your coding agent](/kei/connect-your-harness/harness-setup) shows **Not ready**. A policy bundle must be active and synced before protected calls can proceed.

Open **Agents → Runtime installations → Diagnostics**, read the policy bundle reason, and use it to follow [runtime troubleshooting](/kei/get-started/troubleshooting).

![Diagnostics showing a not-ready policy bundle and the reason](/assets/images/harness-setup/policy-bundle-not-ready.png)

When it is fixed, Diagnostics shows the bundle as [active and synced](/kei/connect-your-harness/read-runtime-diagnostics).

## Calls that no policy matches

- **Connector calls and SDK (Agentware) integrations:** requests without a matching policy or connector binding are denied.
- **Claude Code, Codex, OpenCode, and Pi built-in tools:** they fall back to their own permissions. See [How command policies apply](/kei/connect-your-harness/how-command-policies-apply). Explicit denies and unsupported Pi calls remain blocked.
- **Open WebUI:** it uses its own integration.
