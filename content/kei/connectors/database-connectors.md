---
title: Set up a database connector
nav_title: Connect a database
description: "Connect Postgres, Supabase, MySQL, or Microsoft SQL Server to Kei with a read-only role, a DSN in your secret manager, and a group policy for query.run."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 2
---

# Set up a database connector

A database connector lets an agent run read-only SQL against one of your databases. Kei decides whether each query is allowed. On allow, the Kei runtime (`kei-proxy`) releases the connection string to your agent for that call, and the agent runs the query itself. Kei never connects to your database, and query results never pass through Kei.

> **Release status.** The Postgres, MySQL, and Microsoft SQL Server connector templates are live in Kei, and the runtime releases their connection strings today. You can create, edit, and rotate these connectors in the Kei console. The matching kei CLI commands are available from the next kei CLI release. Until then, the [Connector catalog](/kei/connectors/connector-catalog) lists these connectors as not yet usable. You can do the other steps now: create the read-only role, store the DSN, and prepare the runtime.

## Steps {#steps}

1. [Check what you need](/kei/connectors/prepare-a-database#before-you-start) {#before-you-start} and [plan a read-only role](/kei/connectors/prepare-a-database#create-a-read-only-role) {#1-create-a-read-only-role}.
2. Create the role in [Postgres](/kei/connectors/connect-postgres) {#postgres}, [Supabase](/kei/connectors/connect-supabase) {#supabase}, [MySQL](/kei/connectors/connect-mysql) {#mysql}, or [Microsoft SQL Server](/kei/connectors/connect-sql-server) {#microsoft-sql-server}. [Snowflake](/kei/connectors/connect-snowflake) {#snowflake-preview} is in preview.
3. [Build the connection string](/kei/connectors/build-a-connection-string) {#2-build-the-connection-string} and [choose where it lives](/kei/connectors/store-a-connection-string) {#3-choose-where-the-connection-string-lives}.
4. Create the connector [with the CLI](/kei/connectors/create-a-database-connector) {#4-create-the-connector}{#with-the-cli}, which can also [deliver the connection string](/kei/connectors/deliver-a-connection-string), or [in the console](/kei/connectors/add-a-database-in-the-console) {#in-the-console}, then [check it is active](/kei/connectors/check-a-database-connector) {#check-it-is-active}.
5. [Grant `query.run` to a group](/kei/connectors/grant-a-database) {#5-grant-queryrun-to-a-group}. If your agent runs SQL from its own tool, [name the connector on that grant](/kei/connectors/grant-a-database-to-an-agent-tool) {#if-your-harness-queries-through-its-own-tool}.

## Learn more

- [What a database connector gives you](/kei/connectors/database-connector-details) {#what-you-get}: templates, dialects and limits
- [What the agent does for each query](/kei/connectors/how-agents-query-a-database) {#what-the-harness-does}, and [why a query was denied](/kei/connectors/database-denial-codes)
- [Rotate a connection string](/kei/connectors/rotate-a-database-connector) {#edit-or-rotate}, or [edit a connector](/kei/connectors/edit-a-database-connector)
- Snowflake: [create the user, role, and warehouse](/kei/connectors/create-snowflake-access) {#create-the-service-user-role-and-warehouse}, and [what the agent needs](/kei/connectors/snowflake-agent-inputs) {#what-the-harness-needs}
