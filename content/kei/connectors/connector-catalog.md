---
title: Connector catalog
description: "The catalog of Kei connectors: each connector's kind, how it authenticates, its operations, whether it is usable today, and its operation contract status."
type: reference
product: kei
nav_group: Connect data
nav_order: 3
---

# Connector catalog

A connector defines how a call to an external service works. The agent makes the call; Kei decides whether the call is allowed and releases the credential for the session — the agent never stores the secret itself. Operation contracts are defined in [`kei-connector-contracts`](https://github.com/HaikeiLabs/kei-connector-contracts): proto definitions of the requests and responses for every operation a connector exposes. For what the types cover, see [Operation contracts](/kei/connectors/operation-contracts).

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

## Find a connector {#find-a-connector}

- [Connectors with operation contracts](/kei/connectors/connectors-with-contracts) {#connectors-with-operation-contracts}: GitHub, Linear, and the generic HTTP API
- [Databases](/kei/connectors/database-catalog): Postgres, Supabase, MySQL, Microsoft SQL Server, and Snowflake
- [Connectors without operation contracts](/kei/connectors/connectors-without-contracts) {#connectors-without-operation-contracts}: Google Drive, Gmail, MCP servers, and planned connectors

## Read the status columns {#read-the-status-columns}

Two columns track two independent questions:

- "Usable today" shows whether you can create the connector now. No connector is generally available yet. Run `kei connectors create --help` for the current provider list. "Preview" means the connector is documented and its template is in review, so you cannot create it yet. "Behind a feature flag" means the connector ships behind a feature flag and is not generally available yet.
- "Operation contract" means a proto contract for the connector's operations exists under `proto/kei/connectors/` in the contracts repository: Available when it does, Planned when it does not yet.

The two answers are independent: Gmail and Google Drive ship behind a feature flag and still await their contracts, while the database connectors ship behind a feature flag and already have one.

To add a connector, see [Connect a data source](/kei/connectors/connectors). For how each authentication model works, see [Connector authentication](/kei/connectors/connector-auth). For the rules every operation contract follows, see [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware#operation-contracts).
