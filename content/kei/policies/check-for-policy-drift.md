---
title: Check for policy drift
description: "Find out whether a coding agent's settings still match your Kei policies after a sync."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 83
nav_parent: kei/policies/test-before-you-sync
---

# Check for policy drift

This is step 5 of [Test before you sync](/kei/policies/test-before-you-sync).

After syncing, use `kei harness sync --check` to detect drift between the native configuration, the sync ledger, and the current policy bundle:

```bash
kei harness sync --check
```

Exit code `1` means drift was detected. Use `--json` for a machine-readable report:

```bash
kei harness sync --check --json
```
