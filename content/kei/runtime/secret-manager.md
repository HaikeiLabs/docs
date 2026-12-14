---
title: Read connector secrets from your secret manager
description: "Let the Kei runtime (kei-proxy) read connector secrets from your own AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager. Kei stores only the name."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 4
---
# Read connector secrets from your secret manager

Use this page when a connector's secret, such as an API key for an `http_api` connector, already lives in your own secret manager and you want the Kei runtime (`kei-proxy`) to read it from there.

Kei never sees the secret value. The connector stores only the secret's name, and the runtime reads the value with its own cloud identity when it needs it.

The setup has five steps. It assumes the runtime is already installed, bootstrapped, and sending heartbeats. If it isn't, start with [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

1. Pick the runtime's one secret backend with `KEI_SECRETS_BACKEND`. See the table below.
2. Give the runtime's cloud identity read access to the secret. The page for your backend has the steps.
3. [Enter the credential reference](/kei/runtime/enter-a-credential-reference) {#enter-the-credential-reference}: create the connector with the secret's name.
4. [Run `kei-proxy credential sync`](/kei/runtime/check-connector-secrets) {#verify}, which checks that the secret exists.
5. Wait for the next heartbeat, which reports the connector as active. If it doesn't, see [Fix credential sync](/kei/runtime/fix-credential-sync) {#troubleshooting}{#credential-sync-errors}.

## Choose one backend per runtime

Each runtime install uses exactly one secret store. Set it with `KEI_SECRETS_BACKEND` in the runtime's environment:

| `KEI_SECRETS_BACKEND` | Secret store |
| --- | --- |
| `aws-secrets-manager` | [AWS Secrets Manager](/kei/runtime/aws-secrets-manager) {#aws-secrets-manager} |
| `azure-key-vault` | [Azure Key Vault](/kei/runtime/azure-key-vault) {#azure-key-vault} |
| `gcp-secret-manager` | [GCP Secret Manager](/kei/runtime/gcp-secret-manager) {#gcp-secret-manager} |
| unset (default) | No secret store. Every secret lookup fails closed. Use it only on a runtime that never reads a secret, such as a local coding agent that signs in with SSO. |

- Any other value stops the runtime at startup with an error that names the value.
- The runtime cannot read a secret from a second cloud. If your secrets live in two clouds, run one runtime per cloud.
