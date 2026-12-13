---
title: Check who can use a connector
description: "Use kei policy test to check that the right group is allowed to use a connector and everyone else is denied."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 40
---

# Check who can use a connector

This is the last step of [Grant a connector](/kei/connectors/grant-a-connector). Validate access with `kei policy test`:

```bash
# As a member of the developers group — should be allowed
kei policy test --as group:developers "connector:crm" --workspace my-workspace

# As a member of the contractors group — should be denied
kei policy test --as group:contractors "connector:crm" --workspace my-workspace

# As a user outside both groups — should be denied (no match)
kei policy test --as group:auditors "connector:crm" --workspace my-workspace
```

Expected output:

| Run as | `Decision:` | `Deciding rule:` |
| ------ | ----------- | ---------------- |
| `group:developers` | `permit` | The allow policy's ID |
| `group:contractors` | `deny` | The deny policy's ID |
| `group:auditors` | `deny` | `(none)` |

> The `Reason code` and `Hint` fields are not returned by the policy test endpoint. They appear in the agent and in the [audit log](/kei/audit/logs) when a real call is denied.

If you see unexpected results, review the policy target syntax and group membership. Use `kei policy test --json` to inspect the full decision including which policy decided and what outranked it. For more ways to test, see [Test before you sync](/kei/policies/test-before-you-sync).
