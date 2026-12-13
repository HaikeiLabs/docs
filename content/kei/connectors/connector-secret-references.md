---
title: Secret references
description: "How a secret_ref connector points to a secret in your own backend, and how the Kei runtime releases it after an allow."
type: reference
product: kei
nav_group: Connect data
nav_order: 101
---

# Secret references

This is one of the models in [Connector authentication](/kei/connectors/connector-auth). For setup, see [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

`secret_ref` means the connector holds only a pointer to a secret: an `opaque_ref` into the secret backend configured for that runtime installation. A customer-held secret is never stored in the connector and never travels through the console; only the reference does. Kei never shows the value: the console, the CLI, and audit records all see the reference, not the secret.

Each runtime installation uses exactly one secret backend, selected by `KEI_SECRETS_BACKEND`. For remote cloud deployments that backend is AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager; HashiCorp Vault is planned. The runtime resolves the reference from that one backend and releases the credential to the agent for the session, after an allow. The agent places it on the provider call.

This is the model used by database connectors that take a read-only DSN, by generic HTTP API connectors, and as an alternative for GitHub with a fine-grained personal access token.
