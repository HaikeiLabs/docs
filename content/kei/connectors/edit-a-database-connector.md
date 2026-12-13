---
title: Edit a database connector
description: "Replace the connection string or change other fields of a Kei database connector in the console."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 67
---

# Edit a database connector

Use this for a connector you created with [Set up a database connector](/kei/connectors/database-connectors). To change the password too, follow [Rotate a database connection string](/kei/connectors/rotate-a-database-connector).

Open **Connectors**, open the connector, and choose **Edit**. The **Connection string (DSN)** field is empty: the current value is never shown. Paste the new DSN and choose **Save changes**. Leave the field blank to keep the current DSN and change only other fields.

![Edit connector dialog for analytics-ro with an empty DSN password field and a note that a blank field keeps the current secret](/assets/images/connector-setup/database-connector-edit.png)

The slug, and so every policy that names `connector:<slug>`, stays the same.

## Reconnect with the CLI {#reconnect-with-the-cli}

To reconnect without replacing the secret, pass `--keep-secret`. This needs the kei CLI release after v0.4.0:

```bash
kei connectors reconnect CONNECTOR_ID --workspace my-workspace --keep-secret
```
