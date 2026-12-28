---
title: Sync command policies
description: "Preview and apply Kei command policies in your coding agent, and make Kei the only source of command permissions."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 13
nav_parent: kei/connect-your-harness/harness-setup
---

# Sync command policies

[Set up your coding agent](/kei/connect-your-harness/harness-setup) runs the first sync. After that, sync by hand each time a policy changes: there is no automatic re-sync today.

Preview the changes, then write them:

```sh
kei harness sync --dry-run
kei harness sync
```

The runtime reuses the current bundle while policies and coding agents are unchanged (up to 6 hours); after a change, run `kei harness sync` again. `kei-proxy policy show` shows the bundle version and state.

## Use Kei as the only permission source

To make Kei the only source of command permissions, remove your own allow and deny entries from the coding agent settings, and keep its permission mode at the default **ask**. Kei only edits the entries it manages. For Claude Code, Kei keeps a backup at `~/.claude/settings.json.kei-backup-<timestamp>`.

## Known limitations (as of 2026-10-07) {#known-limitations}

- Plain `kei harness sync` never adds an OpenCode catch-all permission.
- It edits one OpenCode config: see [which file](/kei/connect-your-harness/where-policies-are-written#opencode-config). Sync removes comments from an `opencode.jsonc` it changes, and keeps a backup.
- It does not write an empty Codex rules file.
