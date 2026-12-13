---
title: Connect MySQL
description: "Create a read-only MySQL user for agents that a Kei database connector signs in with."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 54
---

# Connect MySQL

This is step 2 of [Set up a database connector](/kei/connectors/database-connectors). The example uses the names from [Prepare a database](/kei/connectors/prepare-a-database#create-a-read-only-role): database `analytics` and user `kei_reader`. `<generated password>` is a placeholder; never commit the real one.

## Read-only role {#read-only-role}

```sql
CREATE USER 'kei_reader'@'%' IDENTIFIED BY '<generated password>' REQUIRE SSL;

GRANT SELECT ON analytics.* TO 'kei_reader'@'%';

-- Optional: cap concurrent connections from the agent.
ALTER USER 'kei_reader'@'%' WITH MAX_USER_CONNECTIONS 5;
```

- Replace `'%'` with the agent's host or network range when you can, for example `'kei_reader'@'10.0.%'`.
- For a narrower grant, use `GRANT SELECT ON analytics.orders TO 'kei_reader'@'%';` per table, or grant on views.
- Grant `SELECT` only. Do not grant `FILE`, `PROCESS`, `SUPER`, or any write privilege.

Next: [Build the connection string](/kei/connectors/build-a-connection-string).
