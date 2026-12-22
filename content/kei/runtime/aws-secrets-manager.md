---
title: Read secrets from AWS Secrets Manager
description: "Set the environment and role the Kei runtime needs to read connector secrets from AWS Secrets Manager."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 530
---

# Read secrets from AWS Secrets Manager

This is step 1 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

## Environment

```text
KEI_SECRETS_BACKEND=aws-secrets-manager
AWS_REGION=us-east-1
```

The runtime uses the AWS SDK default credential chain and its default region. It looks up a bare secret name in that region, so the secret must be in the same region as the runtime's default (for example, `AWS_REGION`).

## Identity

Run the runtime with a role, not static keys: IRSA on EKS, an ECS task role, or an EC2 instance role. The default chain picks it up.

Next: [grant access to AWS secrets](/kei/runtime/grant-aws-secret-access).
