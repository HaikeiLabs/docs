---
title: Move your permissions into Kei policies
description: "Step 2 of moving off Claude: connect the new coding agent, turn settings.json allow and deny rules into Kei policies, and sync them."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 34
nav_parent: kei/get-started/bring-your-agent
---

# Move your permissions into Kei policies

This is step 2 of [Move off Claude to Kei](/quickstart/de-claude).

## 1. Connect the new coding agent

```sh
kei connect codex --workspace Default    # or opencode; for Pi, see below
```

Use your workspace name if not `Default`. Then run `kei doctor`: every line should start with `PASS`. For Pi: [install the adapter](/kei/connect-your-harness/connect-pi) or [run Pi in a sandbox](/quickstart/pi-in-sandbox).

## 2. Turn the rules into policy rows

Each allow and deny entry in `~/.claude/settings.json` becomes a policy row against your group ([Write a policy](/kei/policies/create-policies)). `Bash(git status)` becomes `shell:git status`, and a deny rule becomes a `--deny` row — deny wins ([How Kei decides](/kei/reference/how-kei-decides)).

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
kei policy test --as autogroup:member "shell:git push --force" --workspace Default
kei harness sync --dry-run
kei harness sync
```

- Connector tool calls: decided by `kei-proxy` at run time as `tool:` policies ([Where Kei writes your policies](/kei/connect-your-harness/where-policies-are-written)).
- What renders where, and skipped denies: [Policies a desktop agent receives](/kei/reference/policies-a-desktop-agent-receives).
- No Kei equivalent — web-domain allows, mid-word wildcards — is a review item, not an approximation.
- Once Kei is the only source, remove your entries from the agent's settings ([Use Kei as the only permission source](/kei/connect-your-harness/sync-command-policies#use-kei-as-the-only-permission-source)).

Next: [Move your MCP servers, memory and skills](/quickstart/de-claude-data).
