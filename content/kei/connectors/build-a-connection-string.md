---
title: Build the connection string
description: "The connection string format for Postgres, Supabase, MySQL and SQL Server drivers, and the rules for escaping and length."
type: reference
product: kei
nav_group: Connect data
nav_order: 56
---

# Build the connection string

This is step 3 of [Set up a database connector](/kei/connectors/database-connectors). Always turn on TLS.

| Database | Common format (URL) | Drivers that accept it |
| --- | --- | --- |
| Postgres | `postgres://kei_reader:<password>@db.example.com:5432/analytics?sslmode=verify-full` | libpq, pgx (Go), psycopg (Python), node-postgres |
| Supabase | `postgres://kei_reader.<project ref>:<password>@<pooler host>:6543/postgres?sslmode=require` | The same Postgres drivers |
| MySQL | `kei_reader:<password>@tcp(db.example.com:3306)/analytics?tls=true` | go-sql-driver/mysql (Go) |
| MySQL | `mysql://kei_reader:<password>@db.example.com:3306/analytics`, plus your driver's TLS option | URL-style drivers, such as mysql2 (Node) |
| Microsoft SQL Server | `sqlserver://kei_reader:<password>@db.example.com:1433?database=analytics&encrypt=true` | go-mssqldb (Go) |
| Microsoft SQL Server | `Server=db.example.com,1433;Database=analytics;User Id=kei_reader;Password=<password>;Encrypt=True;` | ADO.NET-style drivers, such as Microsoft.Data.SqlClient and ODBC |

- URL-encode special characters in the password (`@`, `:`, `/`, `?`, `#`, `%`) in URL formats.
- For Supabase, copy the pooler connection string from the project's **Connect** dialog and replace the user and password with `kei_reader` and its password. Use the session pooler (port 5432) or the transaction pooler (port 6543), whichever your driver supports.
- The connection string must be between 8 and 4096 characters long.
- `<password>`, `<project ref>`, and `<pooler host>` are placeholders. Never paste a real connection string into a ticket, a chat, or a command-line argument.

Next: [Store the connection string](/kei/connectors/store-a-connection-string).
