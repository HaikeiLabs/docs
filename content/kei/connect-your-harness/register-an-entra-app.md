---
title: Register an Entra app for the sync
description: "Create a read-only Microsoft Entra app registration for Kei directory sync, and record the three IDs you need later."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 41
nav_parent: kei/connect-your-harness/directory-sync
---

# Register an Entra app for the sync

This is step 1 of [Sync an Entra security group to Kei](/kei/connect-your-harness/directory-sync).

In the Microsoft Entra admin center, create an app registration for the directory sync. Use a customer-managed name such as `Directory sync for <organization>`. The registration creates an enterprise application (service principal) in the tenant.

## Add the permissions

Under **API permissions**, add these **Microsoft Graph → Application permissions**:

- `GroupMember.Read.All`
- `User.Read.All`

`GroupMember.Read.All` lets the sync read the group and its direct members. `User.Read.All` lets it read the user fields needed to create Kei users when `--create-users=true`: `mail`, `userPrincipalName`, `displayName`, `givenName`, `accountEnabled` and `userType`. The group-membership mode does not need `Application.Read.All`; that permission is only used by app-role mode.

Grant admin consent for both application permissions and confirm that each shows consent granted. These are application permissions, so they run without a signed-in user. All permissions are read-only; do not add delegated permissions or write permissions.

The group mode calls `GET /groups/{id}` and `GET /groups/{id}/members`. The latter is direct, not transitive. When creating users, it also reads their profile fields through Microsoft Graph.

## Record three IDs

Record these values from Entra:

- **Tenant ID** from the tenant overview.
- **Application (client) ID** from the app registration. This is the sync application's client ID.
- **Object ID** of the security group to sync. This is the `--group-id` value; it is different from the group's display name.

Next: [add a federated credential](/kei/connect-your-harness/add-an-entra-federated-credential).
