---
title: Scan your Claude setup
description: "Step 1 of moving off Claude: install the kei CLI, get the de-claude skill, and run its read-only scan of your Claude setup."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 33
nav_parent: kei/get-started/bring-your-agent
---

# Scan your Claude setup

This is step 1 of [Move off Claude to Kei](/quickstart/de-claude).

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli). It also installs the Kei runtime, `kei-proxy`.

## 2. Get the de-claude skill

```sh
git clone https://github.com/HaikeiLabs/skills
cd skills
```

The skill lives at `skills/de-claude/`. To also teach your coding agent the flow, install it as a [Haikei Skill](/skills).

## 3. Run the scan

```sh
bash skills/de-claude/scripts/de-claude.sh scan                 # user-scope config
bash skills/de-claude/scripts/de-claude.sh scan /path/to/repo   # adds .mcp.json, CLAUDE.md, CLAUDE.local.md
```

The scan is read-only. It inventories your permission rules, MCP servers across all four sources, skills, plugins, memory files and the Claude Desktop config, and prints one JSON document (schema `de-claude.scan/v1`) on stdout. Exit codes: `0` inventory produced, `1` no Claude config found at all, `2` usage or environment error. Warnings go to stderr and into the JSON's `warnings` array.

MCP `env` and `headers` values are redacted to `null` because they often hold secrets, so the output is safe to share. A file the scan cannot parse becomes an explicit `null` section plus a warning naming the file. Keep the inventory: it is the plan for the next three steps.

Next: [Move your permissions into Kei policies](/quickstart/de-claude-policies).
