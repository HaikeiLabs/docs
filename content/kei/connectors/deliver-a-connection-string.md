---
title: Deliver a connection string with the CLI
description: "Let the kei CLI seal a database connection string to your Kei runtimes from a prompt, stdin or a file."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 59
---

# Deliver a connection string with the CLI

Use this instead of `--credential-ref` in step 4 of [Set up a database connector](/kei/connectors/database-connectors), when the DSN is not in your secret manager yet.

> **Available from the next kei CLI release.** The `postgres`, `mysql`, and `mssql` providers arrive in the next kei CLI release. Earlier releases reject them with `--provider must be one of …`. Run `kei connectors create --help` and look for the database providers before you start.

Leave out `--credential-ref`. The CLI reads the DSN in one of three ways:

```bash
# 1. From a prompt that does not echo what you type
kei connectors create --workspace my-workspace --provider postgres --name analytics-ro

# 2. From one line on stdin, piped straight from your secret manager
<secret-manager read> | kei connectors create --workspace my-workspace --provider mysql --name orders-ro

# 3. From a file, for example one your secret manager mounts
kei connectors create --workspace my-workspace --provider mssql --name finance-ro --secret-file ./finance-ro.dsn
```

- The DSN is never accepted as a flag. `--set dsn=…` is rejected, and the error does not repeat the value. `--secret-file` cannot be combined with `--credential-ref`.
- The CLI checks the DSN's length before it sends anything, then seals it to the workspace's runtimes. The value never appears in its output.
- Delete a `--secret-file` once the connector is created, unless your secret manager owns that file.

The other flags are the same as in [Create a database connector with the CLI](/kei/connectors/create-a-database-connector).
