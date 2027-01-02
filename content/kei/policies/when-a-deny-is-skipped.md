---
title: When a deny is skipped
description: "Why Kei leaves an allow out of your coding agent's settings when a deny it cannot write there overlaps it, so the agent asks first."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.11
nav_group: Write policies
nav_order: 64
nav_parent: kei/policies/govern-harness-commands
---

# When a deny is skipped

Part of [Set policies for coding agent commands](/kei/policies/govern-harness-commands).

When Kei syncs policies into a coding agent, it writes the policies that apply to the person on that machine. A deny is **skipped** when it is not written into the agent's settings. That happens when its source names someone else, such as a `group:admins` deny on the machine of someone outside `admins`, or a `user:alice` deny on Bob's machine. It also happens when the policy bundle does not name the person.

Kei errs toward asking: any allow that a skipped deny overlaps is **left out** of the settings too. Without that allow, the coding agent asks before it runs the call instead of running it silently. Sync prints a `not rendered in` line for each allow it leaves out.

For example:

| Source | Destination | Effect |
| ------ | ----------- | ------ |
| `group:admins` | `shell:git push --force` | deny |
| `*` | `shell:git` | allow |

When the person is not in `admins`, the deny is skipped. The allow would let `git push --force` run without asking, so sync leaves it out as well. The coding agent asks before any `git` command.

When the person is in `admins`, both policies are written and Claude Code denies the push natively:

```json
"allow": ["Bash(npm test)", "Bash(git:*)"],
"deny": ["Bash(git push --force:*)"]
```

An allow that no skipped deny overlaps, such as `shell:npm test`, is written either way.

A deny can also be missing because the coding agent has no setting for it. For Claude Code and Codex, sync then prints a `not enforceable in` line with its name. See [Block files and folders](/kei/policies/block-file-paths).
