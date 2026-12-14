---
title: Connect the Cursor CLI
description: "Sync Kei command policies into the Cursor CLI permission settings with one command."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 211
---

# Connect the Cursor CLI

This is the Cursor part of [Set up your coding agent](/kei/connect-your-harness/harness-setup). It is for the Cursor CLI. To teach Cursor about Kei and Agentware instead, [install Haikei Skills](/quickstart/cursor).

```sh
kei login
kei connect cursor --workspace Default
```

Policies go into your user-level Cursor CLI permission settings. If Cursor cannot enforce one of your policies, such as a `skill:` policy, the sync stops and writes nothing.

## Check it worked

```sh
kei doctor
```

Each line should start with `PASS`. Next: [write a policy](/kei/policies/create-policies), then [sync it](/kei/connect-your-harness/sync-command-policies).
