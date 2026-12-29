---
title: Create a group
description: "Create a Kei group in the console or with the CLI, and nest groups so they share policies."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 61
nav_parent: kei/policies/groups-and-autogroups
---

# Create a group

This is step 1 of [Set policies by group](/kei/policies/groups-and-autogroups).

A group belongs to one workspace. In the console:

1. Open **Groups** in the workspace and select **Create Group**.
2. Enter a name and optional description.
3. Add members by selecting users.
4. Click **Save**.

Or with the CLI:

```bash
kei groups create --name developers --workspace my-workspace --description "Software engineering team"
```

## Nest groups {#group-nesting}

Groups can inherit policies from other groups. A member of a nested group gets everything granted to the groups it inherits from. Nesting stays within one workspace, cycles are rejected when groups are updated, and the maximum depth is bounded.

Next: [Add group members](/kei/policies/add-group-members).
