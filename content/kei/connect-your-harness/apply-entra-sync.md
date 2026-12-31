---
title: Apply the Entra sync
description: "Review the production limitation for Entra directory sync and pause the sync."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 44
nav_parent: kei/connect-your-harness/directory-sync
---

# Apply the Entra sync

This is step 4 of [Sync an Entra security group to Kei](/kei/connect-your-harness/directory-sync). Do it after you approve the report from [step 3](/kei/connect-your-harness/configure-entra-sync).

> **Beta:** Entra directory sync is report-only in production. It cannot create users, groups, or memberships, or revoke memberships. Changing the dry-run or revocation settings does not enable those writes.

Review the report and resolve any errors. To pause syncing, run:

```bash
kei directory-sync disable
```

Contact Haikei for help with the beta and future availability.
