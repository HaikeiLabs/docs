---
title: What a database connector gives you
nav_title: Database connector details
description: "The template, query dialect, capability and account model of each Kei database connector, and what it cannot do."
type: reference
product: kei
nav_group: Connect data
nav_order: 50
---

# What a database connector gives you

This page lists what each connector in [Set up a database connector](/kei/connectors/database-connectors) supports.

| | Postgres | Supabase | MySQL | Microsoft SQL Server |
| --- | --- | --- | --- | --- |
| Connector template | `postgres` | `postgres` | `mysql` | `mssql` |
| Query dialect | `DIALECT_POSTGRES` | `DIALECT_SUPABASE` | `DIALECT_MYSQL` | `DIALECT_MSSQL` |
| Capability | `query.run` (read) | `query.run` (read) | `query.run` (read) | `query.run` (read) |
| Credential | `dsn`, by reference | `dsn`, by reference | `dsn`, by reference | `dsn`, by reference |
| Account model | Shared | Shared | Shared | Shared |

- **Reads only.** Each connector has one capability, `query.run`, the `database.query.run` operation in the [database contract](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/database/v1/query.proto). Writes are not modeled. Kei has no write capability to grant, so the [read-only database role you create](/kei/connectors/prepare-a-database#create-a-read-only-role) is what keeps the connection read-only.
- **Supabase is Postgres.** A Supabase database uses the `postgres` template. The agent sets the dialect to `DIALECT_SUPABASE` in the query request.
- **Shared account only.** One database role serves every user who is allowed to query the connector. Per-user database credentials are not supported yet. Kei policies decide who may run queries, and every query runs as the connector's role.
