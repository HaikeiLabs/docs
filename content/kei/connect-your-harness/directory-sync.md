---
title: Sync an Entra security group to Kei
description: "Sync one Microsoft Entra security group and its direct user members into a Kei organization as a Kei group."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 40
---

# Sync an Entra security group to Kei

> **Beta:** Entra directory sync is currently report-only in production. It does not create users, groups, memberships, or application identity links.

Configure one Microsoft Entra security group and preview its direct user members for a Kei organization. You need an Entra administrator who can grant tenant-wide admin consent and a Kei organization admin.

## Steps

1. [Register a read-only Entra application](/kei/connect-your-harness/register-an-entra-app) {#1-register-a-read-only-entra-application} and record its IDs.
2. [Add a federated credential to the sync app](/kei/connect-your-harness/add-an-entra-federated-credential) {#2-add-a-federated-credential-to-the-sync-app}, so there is no client secret.
3. [Configure the Kei directory sync](/kei/connect-your-harness/configure-entra-sync) {#3-configure-the-kei-directory-sync} as a dry run and review its report.
4. [Review the production limitation and pause the sync](/kei/connect-your-harness/apply-entra-sync) {#4-apply-changes-and-keep-membership-current}.

## What the report previews

- **One group,** read by its Entra object ID. The Kei group uses the Entra group's display name.
- **Direct user members only.** Nested groups are not expanded, and devices, service principals, and other non-user members are ignored.
- **Identity:** the proposed user identity has a source of `entra` and an identity value of `<tenant-id>/<user-object-id>`.

## Troubleshooting

| Error or symptom | Cause | Fix |
|---|---|---|
| `401` or `400` with `invalid_client` | Entra rejected the federated sign-in | Check the sync app's federated credential issuer, subject and audience against [step 2](/kei/connect-your-harness/add-an-entra-federated-credential). |
| `403` from Microsoft Graph | The app lacks consented Graph permissions | Confirm `GroupMember.Read.All` and `User.Read.All` have tenant-wide admin consent. |
