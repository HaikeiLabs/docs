---
title: Check your command policies
description: "Preview, apply and verify the command policies Kei writes into each coding agent."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.11
nav_group: Write policies
nav_order: 61
nav_parent: kei/policies/govern-harness-commands
---

# Check your command policies

Use these steps after you write a policy from [Govern coding agent commands](/kei/policies/govern-harness-commands).

Use the dry-run flag to preview what will be written to each coding agent:

```bash
kei harness sync --dry-run
```

Examine the output for each coding agent. Then apply the sync:

```bash
kei harness sync
```

Verify the rendered settings are in place — for Claude Code, check `~/.claude/settings.json`.

Use `kei policy test` to verify the decision logic for a specific subject:

```bash
kei policy test --as group:developers "shell:git push --force" --workspace my-workspace
```

## Best practices

- Use `kei harness sync --dry-run` before every sync to preview changes.
- Read every `not rendered` line in the dry-run output — it indicates a policy that was skipped. A `not enforceable` line names one the coding agent has no setting for.
- Express exceptions as denies. A matching deny wins over every allow, so you do not set a priority.
- Prefer group- and user-based sources over sources for one coding agent unless the rule genuinely differs per coding agent.
