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

This is step 4 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). Each Open WebUI user is identified by Open WebUI's own user ID, whatever SSO you configured. Kei must link that ID to an email-keyed Kei user before the user's calls are allowed. Until then the user is **unlinked** and every call Kei would check is refused.

- **Claim link (any SSO).** The first time an unlinked user triggers a tool Kei checks, the connector shows them a one-time claim link as an Open WebUI notification, to that user only. They open it, sign in to Kei, and ask again. The link is never in the chat, the model's context, or a log.
- **Entra directory sync.** With Microsoft Entra, Kei can create your users and groups from app-role assignments or one security group's direct user members. To sync a security group, use the [Entra security group runbook](/kei/connect-your-harness/directory-sync) and set its object ID with `--group-id`. To sync app-role assignments, use:

```bash
kei directory-sync set --tenant-id <tenant-guid> --client-id <sync-app-guid> --app-id <app-guid> \
  --dry-run=true --create-users=true
kei directory-sync enable
kei directory-sync report        # read the dry-run report before going live
kei directory-sync set --dry-run=false
```

Synced users are Kei users and group members, so `group:<role value>` permits apply to them. Each user still links their Open WebUI identity with the claim link once. The Azure side (app roles, the sync app's Graph permissions, the federated credential) is in the `kei-directory-sync` skill in HaikeiLabs/skills.

Check a user's links with `kei users resolve --email <email>` and `kei users remote-identities list <user>`.

Next: [get the image](/kei/connect-your-harness/openwebui-image).
