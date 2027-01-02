---
title: How Kei writes command policies
description: "Where Claude Code, Codex and OpenCode keep the command policies that Kei writes into their settings."
type: reference
product: kei
nav_group: Write policies
nav_order: 62
nav_parent: kei/policies/govern-harness-commands
---

# How Kei writes command policies

Part of [Govern coding agent commands](/kei/policies/govern-harness-commands).

| Coding agent | How policies are applied |
| ------- | ----------------------- |
| Claude Code | Written to `~/.claude/settings.json` as `allow` and `deny` entries. Deny takes precedence over allow. A [file path deny](/kei/policies/block-file-paths) becomes a `Read` and an `Edit` entry; a file path allow is not written. |
| Codex | Allow entries become permitted commands; deny entries become `forbidden`. Only `shell:` policies are written. |
| OpenCode | Written to the `permission` configuration: commands under `bash`, skills under `skill`, file paths under `external_directory`. |

![Expanded Claude Code git status policy with its native permission settings for each coding agent](/assets/images/policy-docs/harness-command-policy.png)

*Kei shows the native command rule generated for each coding agent.*
