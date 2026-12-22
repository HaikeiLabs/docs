---
title: Store the connection string
description: "Choose whether you or the kei CLI puts a database connection string in your secret manager."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 57
---

# Store the connection string

This page continues [Build the connection string](/kei/connectors/build-a-connection-string), step 3 of [Set up a database connector](/kei/connectors/database-connectors).

The connector stores one secret field, `dsn`: the connection string your agent's database driver opens. Kei does not parse or rewrite it. The runtime releases it to the agent exactly as stored.

## Choose where it lives {#choose-where-it-lives}

The runtime reads the DSN from its one secret backend. Kei never stores or shows the value. There are two ways to get it there:

- **You store it (recommended when you already manage secrets).** Put the DSN in your secret manager yourself, then create the connector with `--credential-ref` and the secret's name. The DSN never passes through the kei CLI.
- **The kei CLI delivers it.** Give the DSN to `kei connectors create`. The CLI seals it to the workspace's runtimes before it sends anything, and `kei-proxy credential sync` writes it into the runtime's secret store. This needs a credential store and a runtime with a credential-sync key; see [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

To store it yourself:

1. Create the secret in AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager as a text secret holding the DSN. Write it from your password manager or a pipe, not from a value typed on the command line.
2. Grant the runtime's identity read access to that one secret.
3. Note the secret's name for the next step, for example `analytics-ro-dsn` (AWS and Azure) or `projects/example-project/secrets/analytics-ro-dsn` (GCP).

The backend settings, IAM statements, and the reference format for each cloud are on [Read connector secrets from your secret manager](/kei/runtime/secret-manager).
