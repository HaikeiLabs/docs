---
title: What the Pi adapter checks
description: "Which Pi calls the Kei adapter allows, denies or leaves to Pi, how to install it for one project, and how to update it."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 31
nav_parent: kei/connect-your-harness/connect-pi
---

# What the Pi adapter checks

Read this after you [install the Pi adapter](/kei/connect-your-harness/connect-pi), the Pi part of [Set up your coding agent](/kei/connect-your-harness/harness-setup).

## Which calls it checks

The adapter gates Pi's built-in `read`, `write`, `edit`, and `bash` calls. It asks the local runtime about each one over an owner-only Unix socket.

- **A policy matches:** Kei permits and denies are enforced.
- **No policy matches:** the extension defers to Pi's own native decision.
- **Always blocked:** explicit denies, unsupported shell syntax, and unreachable or malformed runtime responses.

The adapter has no tool that calls Kei connectors. It does not currently implement `web_search` or `search_wiki` in Pi. For those tools, a Pi-side executor and matching runtime registration are required.

## Install it for one project

Pi installs packages in user settings. Use `pi install -l` for either package to keep it in the current project's `.pi/settings.json`. For the adapter, run this from the project folder instead of the last command in the parentheses:

```sh
pi install -l "$HOME/.local/share/kei-lime-pi/<VERSION>"
```

## Update it

Run `pi remove "$HOME/.local/share/kei-lime-pi/<OLD_VERSION>"`, then the [install commands](/kei/connect-your-harness/connect-pi) with the new version. `pi update` does not update it.

For Pi-specific troubleshooting and verification, see the public [`kei-pi-setup` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-pi-setup).
