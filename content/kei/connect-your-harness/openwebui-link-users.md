---
title: Link Open WebUI users to Kei
description: "Step 4 of the Open WebUI setup: link users and preview Entra directory sync in its report-only beta."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 105
nav_parent: kei/connect-your-harness/openwebui
---

# Link Open WebUI users to Kei

This is step 4 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). In the default subject mode, each Open WebUI user is identified by Open WebUI's own user ID, whatever SSO you configured. Kei must link that external identity (the outside account) to a Kei user before the user's calls are allowed. Until then the user is **unlinked** and every call Kei would check is refused.

- **Claim link (default subject mode, any SSO).** The first time an unlinked user triggers a tool Kei checks, the connector may show them a one-time claim link as an Open WebUI notification, to that user only. They open it, sign in to Kei, and ask again. If no link appears, ask a Kei administrator for help. The link is never in the chat, the model's context, or a log.
- **Entra directory sync.** Entra directory sync is in beta and report-only in production. It cannot currently create users or group memberships. You can preview app-role assignments or one security group's direct user members. To preview a security group, use the [Entra security group runbook](/kei/connect-your-harness/directory-sync) and set its object ID with `--group-id`. To preview app-role assignments, use:

```bash
kei directory-sync set --tenant-id <tenant-guid> --client-id <sync-app-guid> --app-id <app-guid> \
  --dry-run=true --create-users=true
kei directory-sync enable
kei directory-sync report        # read the dry-run report
```

Review the report and the [production limitation](/kei/connect-your-harness/apply-entra-sync). In the default subject mode, each user still needs to link their Open WebUI identity.

In headless forwarded-token mode, application users do not need to sign in to the Kei console or receive email invitations. The connector reads the Entra identity from a token supplied by a trusted gateway. The gateway in front of Open WebUI must validate the token and discard any client-supplied copy of the token header; the connector does not verify the token signature. The connector does not create or show claim links; the application providing the subject is responsible for linking it. Directory sync does not currently create that application identity link.

Check a user's links with `kei users resolve --email <email>` and `kei users remote-identities list <user>`.

Next: [get the image](/kei/connect-your-harness/openwebui-image).
