---
title: Connector credentials
description: "How Kei stores each kind of connector credential: per-user OAuth, shared OAuth, secret references and service accounts."
type: reference
product: kei
nav_group: Connect data
nav_order: 84
---

# Connector credentials

This page covers how the credentials of [Connectors, explained](/kei/connectors/connectors-explained) are stored. For how each model authenticates, see [Connector authentication](/kei/connectors/connector-auth).

Kei supports several credential models:

| Model | How credentials are stored | Example connectors |
| ----- | ------------------------- | ------------------ |
| **Per-user OAuth** | Each user connects their own account. Kei stores an encrypted OAuth token. | Google Drive, GitHub, Linear |
| **Shared OAuth** | One organization account is connected. All users share the credential. | Google Drive (shared drive), GitHub (bot account) |
| **Opaque reference** | A reference to a secret in your secret manager (AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager). The runtime resolves it at call time. See [Read connector secrets from your secret manager](/kei/runtime/secret-manager). | http\_api, skills\_repo |
| **Service account** | A service account key is stored in your secret manager and referenced by the connector. | Gmail (GSuite delegation), Google Drive (domain delegation) |

- Kei never stores plain-text secrets. Opaque references are stored; the actual secret value lives in your secret manager.
- Per-user OAuth tokens are encrypted at rest.
- The CLI never prints a credential value.
