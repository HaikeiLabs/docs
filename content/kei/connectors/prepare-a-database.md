---
title: Prepare a database
description: "What you need before you connect a database to Kei, and how to plan the read-only role agents will use."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 51
---

# Prepare a database

This is step 1 of [Set up a database connector](/kei/connectors/database-connectors).

## Before you start

- A Kei runtime installed beside your agent, bootstrapped, and sending heartbeats. See [Tenant-side connector runtime](/kei/runtime/tenant-runtime).
- kei-proxy 0.8.0 or later, run as `kei-proxy serve` with `KEI_CREDENTIAL_RELEASE=identity`. Earlier releases cannot release a connection string from your secret store.
- A secret backend for the runtime (`KEI_SECRETS_BACKEND`) and read access to the secret for the runtime's cloud identity. See [Read connector secrets from your secret manager](/kei/runtime/secret-manager).
- The owner or admin role in the Kei organization, signed in with `kei login`.
- An administrator account on the database, to create the read-only role.

## Create a read-only role {#create-a-read-only-role}

Create one login for the connector and grant it only what agents should read. Use a long, randomly generated password, and give the role access to a schema of reporting tables or views rather than the whole database.

The examples use a database named `analytics`, a schema named `reporting`, and a role named `kei_reader`. Replace them with your own names. `<generated password>` is a placeholder: generate the password straight into your password manager or secret manager, and never commit it.

Open the page for your database to create the role:

- [Postgres](/kei/connectors/connect-postgres)
- [Supabase](/kei/connectors/connect-supabase)
- [MySQL](/kei/connectors/connect-mysql)
- [Microsoft SQL Server](/kei/connectors/connect-sql-server)
