---
title: Grant access to Azure secrets
description: "Give the Kei runtime the Key Vault Secrets User role on only the Azure secrets it needs."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 533
---

# Grant access to Azure secrets

This is step 2 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager). First [set up the runtime for this backend](/kei/runtime/azure-key-vault).

The runtime checks and reads the secret with the Key Vault `GetSecret` operation. Grant the built-in **Key Vault Secrets User** role, scoped to the secret (or to the vault, if the runtime needs several secrets):

```sh
az role assignment create \
  --role "Key Vault Secrets User" \
  --assignee-object-id 00000000-0000-0000-0000-000000000000 \
  --assignee-principal-type ServicePrincipal \
  --scope "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/example-rg/providers/Microsoft.KeyVault/vaults/example-vault/secrets/crm-api-key"
```

If the vault uses access policies instead of Azure RBAC, grant the identity the **Get** secret permission only.

Next: [enter the credential reference](/kei/runtime/enter-a-credential-reference).
