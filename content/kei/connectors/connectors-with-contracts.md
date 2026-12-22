---
title: Connectors with operation contracts
description: "GitHub, Linear, Notion and the generic HTTP API: how each Kei connector authenticates, its operations and its contract status."
type: reference
product: kei
nav_group: Connect data
nav_order: 90
---

# Connectors with operation contracts

These rows are part of the [Connector catalog](/kei/connectors/connector-catalog), which explains the status columns. The operations link to the proto file in the contracts repository on GitHub. [Databases](/kei/connectors/database-catalog) have contracts too.

The GitHub, Linear, and generic HTTP API operations are in the pilot gate: their request and response fixtures unmarshal in Go, Python, and Rust.

| Connector | Kind | Auth method | Operations | Usable today | Operation contract |
| --------- | ---- | ----------- | ---------- | ------------ | ------------------ |
| GitHub | native | `sso_reuse` or `secret_ref` (fine-grained PAT) | [github.issues.get](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/github/v1/issues.proto), [github.issues.list](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/github/v1/issues.proto), [github.pulls.get](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/github/v1/pulls.proto), [github.contents.put](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/github/v1/contents.proto) | Behind a feature flag | Available |
| Linear | native | `oauth` (tier 2, per-org registration) | [linear.issues.get](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/linear/v1/issues.proto), [linear.issues.create](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/linear/v1/issues.proto), [linear.issues.search](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/linear/v1/issues.proto) | Behind a feature flag | Available |
| Generic HTTP API | http_api | `secret_ref` | [http_api.records.list](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/http_api/v1/records.proto), [http_api.records.get](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/http_api/v1/records.proto) | Behind a feature flag | Available |
| Notion | native | `secret_ref` (internal integration token); per-user `oauth` planned | [notion.search](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/notion/v1/search.proto), [notion.pages.get](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/notion/v1/pages.proto), [notion.databases.query](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/notion/v1/databases.proto), [notion.pages.create](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/notion/v1/pages.proto), [notion.pages.update](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/notion/v1/pages.proto) | Behind a feature flag | Available |

Once enabled, Notion uses a shared internal integration token. Per-user OAuth is planned. Each Notion request pins the `Notion-Version: 2022-06-28` header.

The pilot gate covers ten operations across four contracts: GitHub, Linear, the generic HTTP API, and the database contract, which every [database engine](/kei/connectors/database-catalog) shares through its dialect. Each operation has a synthetic request and a synthetic response fixture. The runtime unmarshal is lenient — a new provider key does not break a release — while a strict drift check reads the same fixtures and fails when a provider payload no longer fits the declared shape.
