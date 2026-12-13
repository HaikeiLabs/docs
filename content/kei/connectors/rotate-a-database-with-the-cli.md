---
title: Rotate a connection string with the CLI
description: "Replace the connection string of a Kei database connector with kei connectors reconnect, and check its delivery."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 69
---

# Rotate a connection string with the CLI

These are the CLI steps for [rotating a database connection string](/kei/connectors/rotate-a-database-connector) of a connector from [Set up a database connector](/kei/connectors/database-connectors).

1. In the database, set the new password on the read-only role, or create a new role with the same grants. Keep the old password working until the runtimes have the new DSN.
2. Replace the DSN. Rotating from the CLI needs the kei CLI release after v0.4.0. The CLI reads the new DSN from a prompt that does not echo:

   ```bash
   kei connectors reconnect CONNECTOR_ID --workspace my-workspace
   ```

   Or read it from a file, for example one your secret manager mounts. For Snowflake, the file is the key-pair JSON file:

   ```bash
   kei connectors reconnect CONNECTOR_ID --workspace my-workspace --secret-file ./dsn.txt
   ```

   The DSN is never accepted as a flag and never appears in the output. Delete a `--secret-file` once the command succeeds, unless your secret manager owns that file.

3. Check the secret status (kei CLI release after v0.4.0). It shows the generation and delivery, or `not set` when the DSN has never been delivered:

   ```bash
   kei connectors get CONNECTOR_ID --workspace my-workspace
   ```

4. Once the new generation is delivered, revoke the old password or drop the old role in the database.
