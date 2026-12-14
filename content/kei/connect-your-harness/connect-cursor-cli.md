---
title: Connect the Cursor CLI
description: "Sync Kei command policies into the Cursor CLI permission settings with one command."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 211
---

# Connect the Cursor CLI

This is the Cursor part of [Set up your coding agent](/kei/connect-your-harness/harness-setup). It covers the Cursor CLI, not the desktop app. For every step through one allowed and one denied call, follow [the quickstart](/quickstart/cursor). To teach Cursor about Kei and Agentware, [install Haikei Skills](/skills/#cursor).

```sh
kei login
kei connect cursor --workspace Default
```

Policies go into your user-level Cursor CLI permission settings, `~/.cursor/cli-config.json`. Cursor matches only the first word of a command. If it cannot enforce one of your policies, such as `shell:git push --force` or a `skill:` policy, the sync stops, names the policy and writes nothing.

## Check it worked

```sh
kei doctor
```

Each line should start with `PASS`. Next: [write a policy](/kei/policies/create-policies), then [sync it](/kei/connect-your-harness/sync-command-policies).
