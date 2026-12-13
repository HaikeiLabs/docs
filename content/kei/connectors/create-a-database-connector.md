---
title: Create a database connector with the CLI
description: "Create a Postgres, MySQL or SQL Server connector with the kei CLI from a connection string in your secret manager."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 58
---

# Create a database connector with the CLI

This is step 4 of [Set up a database connector](/kei/connectors/database-connectors). Prefer the console? See [Add a database in the console](/kei/connectors/add-a-database-in-the-console).

> **Available from the next kei CLI release.** The `postgres`, `mysql`, and `mssql` providers arrive in the next kei CLI release. Earlier releases reject them with `--provider must be one of …`. Run `kei connectors create --help` and look for the database providers before you start.

If the DSN is already in your secret manager, pass the secret's name:

```bash
kei connectors create \
  --workspace my-workspace \
  --provider postgres \
  --name analytics-ro \
  --credential-ref analytics-ro-dsn
```

To rotate it later, change the secret in your secret manager. The runtime reads the new value on its next credential sync; Kei holds only the reference.

To have the CLI deliver the DSN instead, see [Deliver a connection string with the CLI](/kei/connectors/deliver-a-connection-string).

- `--provider` is `postgres`, `mysql`, or `mssql`. Supabase uses `postgres`.
- The account model is shared. You can pass `--account-model shared`, but you do not need to. `--account-model per_user` is rejected before anything is sent.
- The connector's capability is `query.run`, the only one these providers offer.
- `--name` becomes the connector's slug, which policies use as `connector:<slug>`. The slug cannot be changed after creation.
- By default, creating the connector also allows the `admins` group to use it. Pass `--no-default-access` to grant access only through [a policy](/kei/connectors/grant-a-database).

Next: [Check a database connector](/kei/connectors/check-a-database-connector).
