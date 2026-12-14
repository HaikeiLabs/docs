---
title: When a deny is skipped
description: "Why Kei withholds an allow when an overlapping deny does not apply to you, so your coding agent asks first."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.11
nav_group: Write policies
nav_order: 54
---

# When a deny is skipped

Part of [Govern coding agent commands](/kei/policies/govern-harness-commands).

A policy whose source does not match the bundle subject is skipped. If a deny is skipped, it does not render. If a deny that overlaps an allow is skipped, the allow is also withheld so the coding agent asks instead of silently allowing.

For example:

| Source | Destination | Effect |
| ------ | ----------- | ------ |
| `group:admins` | `shell:git push --force` | deny |
| `*` | `shell:git` | allow |

When the subject is not in `admins`, the deny is skipped. The allow would let `git push --force` run without asking, so sync withholds it too. The coding agent asks before any `git` command.

When the subject is in `admins`, both policies render and Claude Code denies the push natively:

```json
"allow": ["Bash(npm test)", "Bash(git:*)"],
"deny": ["Bash(git push --force:*)"]
```
