---
title: Fill in the database form
description: "Name a database connector, paste its connection string and choose who gets access in the Kei console."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 61
---

# Fill in the database form

This page continues [Add a database in the console](/kei/connectors/add-a-database-in-the-console), step 4 of [Set up a database connector](/kei/connectors/database-connectors).

Confirm the organization and workspace, then fill in the form. Enter the **Connector name**, for example `analytics-ro`. The account model is fixed to **Shared workspace account**. Paste the DSN into the **Connection string (DSN)** field. It is a password field: the console seals the value for your registered runtimes and never shows it again. Leave **query.run** selected, choose the groups that get access, and create the connector.

![PostgreSQL create form with the connector name analytics-ro, the shared account model, an empty DSN password field, the query.run capability, and group access](/assets/images/connector-setup/database-create-postgres.png)

CLI: the same connector, with the DSN read from a prompt that does not echo:

```bash
kei connectors create --workspace my-workspace --provider postgres --name analytics-ro
```

Groups you tick under **Grant to groups** get an allow policy. The CLI allows the `admins` group by default; pass `--no-default-access` to skip it and [grant access with a policy](/kei/connectors/grant-a-database).

Next: [Check a database connector](/kei/connectors/check-a-database-connector).
