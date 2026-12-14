---
title: Credential sync messages
description: "What each kei-proxy credential sync error, warning and output value means, and how to fix it."
type: reference
product: kei
nav_group: Connect data
nav_order: 538
---

# Credential sync messages

This page lists what `kei-proxy credential sync` can print in step 4 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager). For a connector that is unresolved or stays pending, see [Fix credential sync](/kei/runtime/fix-credential-sync).

| Symptom | Cause | Fix |
| --- | --- | --- |
| `credential sync failed: create secret store: …` | `KEI_SECRETS_BACKEND` has a value the runtime does not recognize | Use `aws-secrets-manager`, `azure-key-vault`, or `gcp-secret-manager`. |
| `warning: external credential refs are bare Azure Key Vault names; set KEI_SECRETS_AZURE_VAULT_URL to resolve them`; connector stays `pending` | `KEI_SECRETS_AZURE_VAULT_URL` is unset, or is not a bare `https://<vault>.vault.azure.net` origin | Set it to the vault origin with no path, then rerun sync. |
| `credential sync requires KEI_CREDENTIAL_SYNC_KEY_ID and KEI_CREDENTIAL_SYNC_PRIVATE_KEY` | The runtime has no credential-sync key | Give the runtime a sync key. Sync is the step that checks your references. |
| `"listed": false` | The control plane does not list connector references for this runtime yet | No reference is checked. Contact Haikei support. |
