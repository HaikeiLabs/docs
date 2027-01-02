---
title: Desktop agent permissions
description: "How a Kei allow or deny appears in Claude Code, Codex and OpenCode settings."
type: reference
product: kei
nav_group: How Kei works
nav_order: 61
nav_parent: kei/reference/harness-rendering
---

# Desktop agent permissions

Part of [How policies render into coding agents](/kei/reference/harness-rendering). `kei harness sync` writes these settings.

## Claude Code

Claude Code reads permissions from `settings.json`. Kei writes allow and deny entries for each rendered policy. Deny entries take precedence over allow entries in Claude Code's native evaluation.

| Policy effect | Claude Code representation |
| ------------- | -------------------------- |
| allow | `allow` entry |
| deny | `deny` entry (overrides any overlapping allow) |

## Codex

Codex uses a rules-based permission model. Kei writes allow as permitted commands and deny as `forbidden` entries.

| Policy effect | Codex representation |
| ------------- | -------------------- |
| allow | Allowed command |
| deny | `forbidden` entry |

## OpenCode

OpenCode uses a bash-permission configuration block. Kei writes each rendered shell-policy effect as a permission entry. [File paths](/kei/policies/block-file-paths#limits) go under `external_directory`.

| Policy effect | OpenCode representation |
| ------------- | ----------------------- |
| allow | Permission entry (bash allow) |
| deny | Permission entry (bash deny) |
