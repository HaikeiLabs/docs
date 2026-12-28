---
title: Add group members
description: "Add people to a Kei group with the kei CLI, by group and user ID."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 62
nav_parent: kei/policies/groups-and-autogroups
---

# Add group members

This is step 2 of [Set policies by group](/kei/policies/groups-and-autogroups). To add people in the console instead, select users when you [create the group](/kei/policies/create-a-group).

## Add members with the CLI {#add-members-to-a-group}

`kei groups members add` takes the group UUID and user ID, not names or emails. Look them up first:

```bash
kei groups list --workspace my-workspace --json
kei users list --json
kei groups members add <group-id> <user-id> --workspace my-workspace
kei groups members list <group-id> --workspace my-workspace --json
```

To fill groups from your directory, see [Sync Google Groups](/kei/connect-your-harness/sync-google-groups) or [Sync an Entra security group](/kei/connect-your-harness/directory-sync).

Next: [See the group's members and policies](/kei/policies/see-group-policies).
