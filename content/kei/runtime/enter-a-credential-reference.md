---
title: Enter the credential reference
description: "What to enter as a connector credential reference for AWS Secrets Manager, Azure Key Vault and GCP Secret Manager."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 535
---

# Enter the credential reference

This is step 3 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

When you create the connector, the credential reference is the secret's **name**, never its value:

| Backend | What to enter | Example |
| --- | --- | --- |
| `aws-secrets-manager` | The secret name | `crm-api-key` |
| `azure-key-vault` | The secret name: 1–127 letters, digits, and dashes | `crm-api-key` |
| `gcp-secret-manager` | The full resource name | `projects/example-project/secrets/crm-api-key` |

- Do not add a URL or a scheme such as `https://` or `aws-secrets-manager://`. Kei rejects a reference with a scheme.
- For GCP, the runtime reads the latest version.

```bash
kei connectors create \
  --name crm \
  --provider http_api \
  --base-url https://crm.example.com \
  --methods GET \
  --paths "/api/leads,/api/leads/*" \
  --credential-ref crm-api-key \
  --workspace my-workspace
```

The connector starts as `pending`. It becomes `active` only after the runtime has found the secret.

Next: [check that the runtime can read the secret](/kei/runtime/check-connector-secrets).
