---
title: Link Open WebUI users to Kei
description: "Step 4 of the Open WebUI setup: link each Open WebUI user to a Kei user, with a claim link or Entra directory sync."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 105
nav_parent: kei/connect-your-harness/openwebui
---

# Link Open WebUI users to Kei

This is step 4 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). In the default subject mode, each Open WebUI user is identified by Open WebUI's own user ID, whatever SSO you configured. Kei must link that identity to a Kei user before the user's calls are allowed. Until then the user is **unlinked** and every call Kei would check is refused.

- **Claim link (default subject mode, any SSO).** The first time an unlinked user triggers a tool Kei checks, the connector may show them a one-time claim link as an Open WebUI notification, to that user only. They open it, sign in to Kei, and ask again. If no link appears, ask a Kei administrator for help. The link is never in the chat, the model's context, or a log.
- **Entra directory sync.** With Microsoft Entra, Kei can create your users and groups from app-role assignments or one security group's direct user members. To sync a security group, use the [Entra security group runbook](/kei/connect-your-harness/directory-sync) and set its object ID with `--group-id`. To sync app-role assignments, use:

```bash
kei directory-sync set --tenant-id <tenant-guid> --client-id <sync-app-guid> --app-id <app-guid> \
  --dry-run=true --create-users=true
kei directory-sync enable
kei directory-sync report        # read the dry-run report before going live
```

After reviewing the report, ask Haikei to enable live mode for your organization before setting `--dry-run=false`; see [apply the Entra sync](/kei/connect-your-harness/apply-entra-sync). Synced users and group memberships can then be used in group policies. In the default subject mode, each user still needs to link their Open WebUI identity.

In forwarded-token mode, the connector does not create or show claim links; the application providing the subject is responsible for linking it.

Check a user's links with `kei users resolve --email <email>` and `kei users remote-identities list <user>`.

Next: [get the image](/kei/connect-your-harness/openwebui-image).
