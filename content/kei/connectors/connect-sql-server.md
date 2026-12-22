---
title: Connect Microsoft SQL Server
description: "Create a read-only SQL Server login for agents that a Kei database connector signs in with."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 55
---

# Connect Microsoft SQL Server

This is step 2 of [Set up a database connector](/kei/connectors/database-connectors). The example uses the names from [Prepare a database](/kei/connectors/prepare-a-database#create-a-read-only-role): database `analytics`, schema `reporting`, role `kei_reader`. `<generated password>` is a placeholder; never commit the real one.

## Read-only role {#read-only-role}

On SQL Server, create a login on the server and a user in the database:

```sql
-- In master
CREATE LOGIN kei_reader WITH PASSWORD = '<generated password>', CHECK_POLICY = ON;

-- In the database the agents read
USE analytics;
CREATE USER kei_reader FOR LOGIN kei_reader;
ALTER ROLE db_datareader ADD MEMBER kei_reader;
```

- `db_datareader` can read every table in the database. To limit it to one schema, skip the role and grant on the schema instead: `GRANT SELECT ON SCHEMA::reporting TO kei_reader;`
- On Azure SQL Database, create a contained user in the database instead of a login: `CREATE USER kei_reader WITH PASSWORD = '<generated password>';`, then grant as above.
- Do not add the user to `db_datawriter`, `db_owner`, or `db_ddladmin`.

Next: [Build the connection string](/kei/connectors/build-a-connection-string).
