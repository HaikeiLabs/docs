---
title: Connect Supabase
description: "Create a read-only Supabase role that respects row level security, for a Kei database connector."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 53
---

# Connect Supabase

This is step 2 of [Set up a database connector](/kei/connectors/database-connectors). The example uses the names from [Prepare a database](/kei/connectors/prepare-a-database#create-a-read-only-role): database `analytics`, schema `reporting`, role `kei_reader`. `<generated password>` is a placeholder; never commit the real one.

## Read-only role {#read-only-role}

Run the [Postgres statements](/kei/connectors/connect-postgres#read-only-role) in the Supabase SQL editor, which connects as the `postgres` role. Supabase specifics:

- Use the `public` schema or your own schema in place of `reporting`.
- Row level security still applies. `kei_reader` has no `BYPASSRLS`, so on tables with row level security turned on it sees only the rows a policy grants to it. Add a `SELECT` policy for `kei_reader` on each such table, or point the role at views that already filter the rows.
- Do not use the `service_role` key or the `postgres` role for the connector. Both bypass row level security.

Next: [Build the connection string](/kei/connectors/build-a-connection-string).
