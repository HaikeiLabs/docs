---
title: Apply the Entra sync
description: "Turn off dry run after you approve the report, remove people who leave the Entra group, and pause the sync."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 44
nav_parent: kei/connect-your-harness/directory-sync
---

# Apply the Entra sync

This is step 4 of [Sync an Entra security group to Kei](/kei/connect-your-harness/directory-sync). Do it after you approve the report from [step 3](/kei/connect-your-harness/configure-entra-sync).

After approving the dry-run report, ask Haikei to enable live mode and revocation for your organization. Haikei enforces dry run for every organization until live mode is enabled, so turning off dry run alone does not make writes happen. Once live mode is enabled, turn off dry run and enable revocation so removals from Entra remove the corresponding Kei group memberships on a later sync:

```bash
kei directory-sync set --dry-run=false --revoke=true
kei directory-sync report
```

The bridge runs on its normal sync interval. Review reports after the first live run and periodically afterward. To pause all syncing, run:

```bash
kei directory-sync disable
```

Revocation follows the configured group's current direct user membership. When revocation is enabled, the sync removes memberships it added that are no longer justified by the configured group. It leaves manually granted memberships and memberships still granted another way in place, and does not delete the Kei user account. A removal limit can stop a run before changes are applied; check the report for errors.

Next: [write a policy](/kei/policies/create-policies) for the synced group.
