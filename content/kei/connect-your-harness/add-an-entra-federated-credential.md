---
title: Add an Entra federated credential
description: "Let Kei directory sync sign in to your Entra app with a short-lived token, so no client secret is created or shared."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 42
nav_parent: kei/connect-your-harness/directory-sync
---

# Add an Entra federated credential

This is step 2 of [Sync an Entra security group to Kei](/kei/connect-your-harness/directory-sync). You need the app from [step 1](/kei/connect-your-harness/register-an-entra-app).

The bridge signs in to Entra with a federated credential. It uses a short-lived, automatically rotated token; no client secret is created or shared.

1. On the sync app registration, go to **Certificates & secrets → Federated credentials → Add credential**.
2. Choose **Kubernetes accessing Azure resources** (or **Other issuer**).
3. Enter these values:

   | Field | Value |
   |---|---|
   | Cluster issuer URL | `https://oidc.eks.us-east-1.amazonaws.com/id/7AD200EBD688652018CBF106B042AD88` |
   | Namespace | `kei` |
   | Service account | `oidc-bridge` |
   | Subject identifier | `system:serviceaccount:kei:oidc-bridge` |
   | Audience | `api://AzureADTokenExchange` |

   With **Other issuer**, enter the issuer URL, subject and audience directly.
4. Do not create a client secret.

Next: [configure the sync](/kei/connect-your-harness/configure-entra-sync).
