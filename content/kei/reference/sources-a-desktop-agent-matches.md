---
title: Sources a desktop agent matches
description: "Who each policy source pattern matches when Kei writes policies into a coding agent."
type: reference
product: kei
nav_group: How Kei works
nav_order: 63
nav_parent: kei/reference/harness-rendering
---

# Sources a desktop agent matches

Part of [How policies render into coding agents](/kei/reference/harness-rendering).

| Source pattern | Who it matches for rendering |
| -------------- | ---------------------------- |
| `*` | Every coding agent |
| `harness:*` | Every coding agent |
| `harness:claude_code` | Claude Code only |
| `harness:codex` | Codex only |
| `harness:opencode` | OpenCode only |
| `group:developers` | Bundle subjects who are members of the developers group |
| `user:98a1b2c3` | The specific user |
| `autogroup:member` | Every bundle subject |
| `autogroup:admin` | Bundle subjects who are workspace admins or owners |

## When a source is matched

The runtime evaluates group, user, and `autogroup:member` policy sources for protected calls. For desktop command policies, a `group:` source renders when it matches one of the bundle subject's groups, and a `user:` source renders when it matches that subject. A non-matching source is skipped; policies for user and group sources are not rendered for other subjects. `autogroup:member` resolves at runtime for every organization member and is never stored. Automatic re-sync is planned.
