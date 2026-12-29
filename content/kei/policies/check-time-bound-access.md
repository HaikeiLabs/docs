---
title: Check time-bound access
description: "Confirm that a time-bound grant was recorded and that the person it names can use it."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 122
nav_parent: kei/policies/time-bound-access
---

# Check time-bound access

This is step 3 of [Time-bound access](/kei/policies/time-bound-access).

1. Verify the grant appears in the **Approvals** page.
2. Ask the user to run `kei harness sync` to pick up any updated policies.
3. Check the audit log for the grant record.

To verify the user's effective access, use `kei policy test` as the user:

```bash
kei policy test --as user:<user-id> "shell:git push" --workspace my-workspace
```
