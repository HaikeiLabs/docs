---
title: Check your connection in the console
description: "Confirm in the Kei console that your runtime installation is active, its binding is verified and its policy bundle is ready."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 20
---

# Check your connection in the console

Do this after [Set up your coding agent](/kei/connect-your-harness/harness-setup), when `kei doctor` shows `PASS` on every line.

1. In the [Kei console](https://app.haikeilabs.com), open **Agents → Runtime installations**.
2. Find this machine. It should be active, with a verified binding.
3. Check that **Policy bundle** says **Ready** and **Runtime credential** says **Configured**.

![Runtime installation active with verified binding in Agents → Runtime installations](/assets/images/harness-setup/runtime-installation-active.png)

If the policy bundle is not ready, see [Fix a runtime that is not ready](/kei/connect-your-harness/fix-a-not-ready-runtime).
