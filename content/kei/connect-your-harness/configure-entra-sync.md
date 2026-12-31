---
title: Configure Entra directory sync
description: "Point Kei directory sync at one Entra security group with a dry run, then review the report before anything changes."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 43
nav_parent: kei/connect-your-harness/directory-sync
---

# Configure Entra directory sync

This is step 3 of [Sync an Entra security group to Kei](/kei/connect-your-harness/directory-sync). Production is currently report-only; the sync does not create users or memberships. You need the IDs from [step 1](/kei/connect-your-harness/register-an-entra-app).

Install a version of the kei CLI that supports `--group-id` and sign in as an organization admin. Set the tenant, sync app, and group IDs. The default is dry run; state it explicitly for the first configuration:

```bash
kei directory-sync set \
  --tenant-id <tenant-id> \
  --client-id <sync-app-client-id> \
  --group-id <entra-security-group-object-id> \
  --dry-run=true \
  --create-users=true
```

`--group-id` selects security-group membership and is mutually exclusive with `--app-id`, which selects app-role assignments. These commands do not include `--app-id`.

Enable the sync while it is still in dry-run mode, then inspect its report:

```bash
kei directory-sync enable
kei directory-sync report
```

Review the proposed group and user changes, confirm the group name and membership, and resolve any reported errors before writing changes. The direct members returned by Entra can include other object types; only user objects are imported. The proposed user identity source is `entra`, with the value `<tenant-id>/<user-object-id>`.

Next: [review the production limitation](/kei/connect-your-harness/apply-entra-sync).
