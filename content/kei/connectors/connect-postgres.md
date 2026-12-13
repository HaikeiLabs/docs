---
title: Connect Postgres
description: "Create a read-only Postgres role for agents that a Kei database connector signs in with."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 52
---

# Connect Postgres

This is step 2 of [Set up a database connector](/kei/connectors/database-connectors). The example uses the names from [Prepare a database](/kei/connectors/prepare-a-database#create-a-read-only-role): database `analytics`, schema `reporting`, role `kei_reader`. `<generated password>` is a placeholder; never commit the real one.

## Read-only role {#read-only-role}

Run as a role that owns the `reporting` schema:

```sql
CREATE ROLE kei_reader WITH LOGIN PASSWORD '<generated password>'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;

-- Sessions start read-only, and runaway queries are stopped.
ALTER ROLE kei_reader SET default_transaction_read_only = on;
ALTER ROLE kei_reader SET statement_timeout = '30s';

GRANT CONNECT ON DATABASE analytics TO kei_reader;
GRANT USAGE ON SCHEMA reporting TO kei_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA reporting TO kei_reader;

-- Tables created later in this schema by the current role are readable too.
ALTER DEFAULT PRIVILEGES IN SCHEMA reporting GRANT SELECT ON TABLES TO kei_reader;
```

- Grant `SELECT` per schema. Avoid the predefined `pg_read_all_data` role: it can read every table in the database.
- `ALTER DEFAULT PRIVILEGES` covers only tables created by the role that runs it. If another role creates tables in `reporting`, add `FOR ROLE <that role>`.
- `default_transaction_read_only` is a second guard, not the guarantee. A session can turn it off, so the grants are what keep the role read-only.

Next: [Build the connection string](/kei/connectors/build-a-connection-string).
