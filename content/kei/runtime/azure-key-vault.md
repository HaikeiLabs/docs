---
title: Read secrets from Azure Key Vault
description: "Set the environment and managed identity the Kei runtime needs to read connector secrets from Azure Key Vault."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 532
---

# Read secrets from Azure Key Vault

This is step 1 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

## Environment

```text
KEI_SECRETS_BACKEND=azure-key-vault
KEI_SECRETS_AZURE_VAULT_URL=https://example-vault.vault.azure.net
AZURE_CLIENT_ID=<client ID of a user-assigned managed identity>
```

- `KEI_SECRETS_AZURE_VAULT_URL` is the vault's origin only: `https://<vault>.vault.azure.net`, with no path. The runtime builds `<vault URL>/secrets/<name>` from it.
- While `KEI_SECRETS_AZURE_VAULT_URL` is unset, the runtime cannot resolve any secret name. `kei-proxy credential sync` prints one warning naming the variable, and the connector stays `pending`.

## Identity

The runtime authenticates with `DefaultAzureCredential`. In Azure, use a managed identity or AKS workload identity. With a user-assigned managed identity, set `AZURE_CLIENT_ID` to that identity's client ID so the credential picks the right one.

Next: [grant access to Azure secrets](/kei/runtime/grant-azure-secret-access).
