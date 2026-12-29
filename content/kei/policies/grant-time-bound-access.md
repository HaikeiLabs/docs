---
title: Grant time-bound access
description: "Give a user or group access that ends, from the kei CLI or the Kei console."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 121
nav_parent: kei/policies/time-bound-access
---

# Grant time-bound access

This is step 2 of [Time-bound access](/kei/policies/time-bound-access). The feature is in beta: after the TTL passes, run the call again and confirm it is denied.

## With the CLI

```bash
kei access grant create \
  --workspace my-workspace \
  --principal user:<user-id> \
  --target shell:git \
  --ttl 4h \
  --reason "incident follow-up"
```

`--principal` takes a typed ID such as `user:<id>` or `agent:<id>`, and `--ttl` sets how long the grant lasts.

## In the console

1. Open the **Approvals** page in the workspace.
2. Under **User access**, find the pending access request or select **Grant access**.
3. Choose the user or group to grant access to.
4. Optionally add them to a group that has the right policies.
5. Set an expiration for the access grant.
6. Click **Approve** or **Grant**.

The grant is recorded in the audit log. After granting access, the user can use the permitted operations until the grant expires.

Next: [Check time-bound access](/kei/policies/check-time-bound-access).
