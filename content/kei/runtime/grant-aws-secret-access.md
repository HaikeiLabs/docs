---
title: Grant access to AWS secrets
description: "Give the Kei runtime an IAM policy that reads only the AWS secrets it needs."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 531
---

# Grant access to AWS secrets

This is step 2 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager). First [set up the runtime for this backend](/kei/runtime/aws-secrets-manager).

The runtime checks and reads the secret with `GetSecretValue`. Grant only that action, on only the secrets the runtime needs:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:us-east-1:123456789012:secret:crm-api-key-*"
    }
  ]
}
```

- The `-*` suffix matches the six random characters AWS adds to every secret ARN.
- If the secret is encrypted with a customer managed KMS key, AWS also requires `kms:Decrypt` on that key. The default AWS managed key needs no extra grant.
- Store the value as a text secret (`SecretString`). The runtime treats a secret with no text value as not found.

Next: [enter the credential reference](/kei/runtime/enter-a-credential-reference).
