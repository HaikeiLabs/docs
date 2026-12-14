---
title: Database connectors in the catalog
description: "The Kei database connectors: how each engine authenticates, its query dialect, whether it is usable today and its contract status."
type: reference
product: kei
nav_group: Connect data
nav_order: 91
---

# Database connectors in the catalog

These rows are part of the [Connector catalog](/kei/connectors/connector-catalog), which explains the status columns. Every engine runs one operation, [database.query.run](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/database/v1/query.proto), with its own dialect.

| Connector | Auth method | Dialect | Usable today | Operation contract |
| --------- | ----------- | ---------- | ------------ | ------------------ |
| Database (generic contract) | `secret_ref` (read-only DSN) | Any | No | Available |
| Postgres | `secret_ref` (DSN, read-only role) | `DIALECT_POSTGRES` | Behind a feature flag | Available |
| Supabase (Postgres template) | `secret_ref` (DSN, read-only role) | `DIALECT_SUPABASE` | Behind a feature flag | Available |
| MySQL | `secret_ref` (DSN, read-only user) | `DIALECT_MYSQL` | Behind a feature flag | Available |
| Microsoft SQL Server | `secret_ref` (DSN, read-only login) | `DIALECT_MSSQL` | Behind a feature flag | Available |
| Snowflake | `service_principal_key` (key-pair JWT minted agent-side) | `DIALECT_SNOWFLAKE` | Preview | Available |

- The generic contract is in the pilot gate: its request and response fixtures unmarshal in Go, Python, and Rust.
- The Postgres, Supabase, MySQL, and Microsoft SQL Server templates are shipped behind a feature flag and are not generally available yet.
- Snowflake has an agent-side JWT helper in Agentware; its template is in review.

For the setup steps, see [Set up a database connector](/kei/connectors/database-connectors).
