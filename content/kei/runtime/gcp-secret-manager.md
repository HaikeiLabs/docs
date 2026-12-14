---
title: Read secrets from GCP Secret Manager
description: "Set the environment, service account and role the Kei runtime needs to read connector secrets from GCP Secret Manager."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 534
---

# Read secrets from GCP Secret Manager

These are steps 1 and 2 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

## Environment

```text
KEI_SECRETS_BACKEND=gcp-secret-manager
```

## Identity

The runtime uses Application Default Credentials. On GKE, use workload identity so the pod's service account is used directly. Set `GOOGLE_APPLICATION_CREDENTIALS` only for local development; the runtime reads no key files of its own.

## Permissions

The runtime checks and reads the secret with `AccessSecretVersion` on the latest version. Grant `roles/secretmanager.secretAccessor` on each secret, not on the project:

```sh
gcloud secrets add-iam-policy-binding crm-api-key \
  --project example-project \
  --member "serviceAccount:kei-runtime@example-project.iam.gserviceaccount.com" \
  --role roles/secretmanager.secretAccessor
```

Next: [enter the credential reference](/kei/runtime/enter-a-credential-reference).
