---
title: Preview a policy sync
description: "See which policies a sync will write to each coding agent and which it skips, then apply the sync."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 82
nav_parent: kei/policies/test-before-you-sync
---

# Preview a policy sync

These are steps 3 and 4 of [Test before you sync](/kei/policies/test-before-you-sync). Use `kei harness sync --dry-run` to see what policies will be written to each desktop coding agent without applying the changes:

```bash
kei harness sync --dry-run
```

The output shows which policies will render into each coding agent and highlights any policies that are skipped:

```text
$ kei harness sync --dry-run --harness claude_code
not rendered in Claude Code: allow git (a higher-precedence user:/group: deny overlaps it; the harness will ask)
```

Read every `not rendered` line — it indicates a policy that will be skipped because its source does not match the bundle subject.

## Dry run for one coding agent {#per-harness-dry-run}

```bash
# Test only Claude Code
kei harness sync --dry-run --harness claude_code

# Test only Codex
kei harness sync --dry-run --harness codex
```

When the preview looks right, apply it:

```bash
kei harness sync
```

Next: [Check for drift](/kei/policies/check-for-policy-drift).
