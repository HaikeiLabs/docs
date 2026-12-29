---
title: Read the runtime diagnostics
description: "What healthy Diagnostics look like in the Kei console: heartbeat, model provider, policy bundle and runtime credential."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 22
nav_parent: kei/connect-your-harness/check-your-connection
---

# Read the runtime diagnostics

Diagnostics shows the state of one runtime installation from [Set up your coding agent](/kei/connect-your-harness/harness-setup). Open **Agents → Runtime installations → Diagnostics**.

A healthy installation shows a recent, connected heartbeat, an active and synced policy bundle, and a configured runtime credential:

![Diagnostics showing a recent heartbeat, active and synced policy bundle, and configured runtime credential](/assets/images/harness-setup/diagnostics-healthy.png)

Diagnostics show redacted status only. Review decisions using redacted audit metadata; credentials, payloads, and results must not appear in logs.

If the heartbeat is not connected, [check the runtime service](/kei/connect-your-harness/keep-your-runtime-online). If the bundle is not ready, see [Fix a runtime that is not ready](/kei/connect-your-harness/fix-a-not-ready-runtime).
