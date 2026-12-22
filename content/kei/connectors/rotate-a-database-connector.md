---
title: Rotate a database connection string
description: "Replace the connection string of a Kei database connector, and keep the old password working until the runtimes have the new one."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 68
---

# Rotate a database connection string

These are the console steps for a connector from [Set up a database connector](/kei/connectors/database-connectors). To use the terminal, see [Rotate a connection string with the CLI](/kei/connectors/rotate-a-database-with-the-cli).

Replace the DSN when you rotate the database role's password, move the database, or change TLS settings. The slug, and so every policy that names `connector:<slug>`, stays the same.

1. In the database, set the new password on the read-only role, or create a new role with the same grants. Keep the old password working until the runtimes have the new DSN.
2. Open **Connectors**, open the connector, and check **Secret delivery** for the current `dsn` generation.
3. Choose **Edit**, paste the new DSN into the **Connection string (DSN)** field, and choose **Save changes**. See [Edit a database connector](/kei/connectors/edit-a-database-connector).
4. Check that the new DSN reached the runtimes. **Secret delivery** shows the next generation, with a new delivery time after the runtime's next credential sync.
5. Once the new generation is delivered, revoke the old password or drop the old role in the database.

If you stored the DSN yourself and created the connector with `--credential-ref`, rotate it in your secret manager instead. The runtime reads the new value on its next credential sync; Kei holds only the reference.
