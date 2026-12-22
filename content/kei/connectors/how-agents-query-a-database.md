---
title: How an agent queries a database
description: "What happens on each database query: the agent asks Kei, receives the credential on allow, and runs the SQL itself."
type: reference
product: kei
nav_group: Connect data
nav_order: 70
---

# How an agent queries a database

This page follows one query through a connector from [Set up a database connector](/kei/connectors/database-connectors).

The agent never stores the DSN. For each query:

1. **Authorize.** The agent asks `kei-proxy serve`, over its owner-only Unix socket, for the connector's credential with `POST /v1/credentials:release`, naming the connector, the `query.run` capability, and the registered connector tool making the call. The runtime decides locally against the workspace's policy bundle.
2. **Credential released.** Only on allow, and only for a shared connector, the runtime reads the DSN from your secret store and returns it in the response. A tenant-stored DSN has no expiry, so the agent asks again for every query. On deny, the response carries a reason code and no credential.
3. **The agent runs the SQL.** It opens a connection with its own driver, runs the statement with positional bind parameters, and stops reading at its row limit. Kei never sees the statement's results.
4. **Typed result.** The agent returns a `RunQueryResponse` from the [database contract](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/database/v1/query.proto): `columns` (name and engine type), `rows` in column order, and `truncated` when the row limit cut the result short.

The request it answers is a `RunQueryRequest`: `dialect`, `sql`, positional `params`, and an optional `max_rows`. Generated Go, Python, TypeScript, and Rust types for both messages come from the contracts repository.

Audit records the decision and whether a credential was released. They never hold the DSN, the SQL results, or the secret's name.

If a call is denied, see [Database denial codes](/kei/connectors/database-denial-codes).
