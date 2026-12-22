---
title: Auth model by connector
description: "Which authentication method and account model each Kei connector uses."
type: reference
product: kei
nav_group: Connect data
nav_order: 104
---

# Auth model by connector

This is part of [Connector authentication](/kei/connectors/connector-auth). The [Connector catalog](/kei/connectors/connector-catalog) carries the full row per connector, including availability. This table records the auth method and account model from the auth matrix.

| Connector | Auth method(s) | Account model |
| --------- | -------------- | ------------- |
| GitHub | `sso_reuse` or `secret_ref` (fine-grained PAT) | Per user; shared |
| Linear | `oauth` (tier 2, per-org registration) | Per user |
| Generic HTTP API | `secret_ref` | Shared |
| Generic database | `secret_ref` (DSN, read-only role) | Shared |
| Snowflake | `service_principal_key` (key-pair JWT minted agent-side) | Shared |
| Generic MCP server | `oauth` | Per user |
| Notion | `secret_ref` (internal integration token); `oauth` (planned) | Shared |
| Power BI | `oauth` (Entra on-behalf-of), moving to `kei_token_exchange` | Per user |
| Gmail | `oauth` (tier 1, hard-coded SSO app) | Per user |
| Postgres and Supabase | `secret_ref` (DSN, read-only role) | Shared |
| MySQL | `secret_ref` (DSN, read-only user) | Shared |
| Microsoft SQL Server | `secret_ref` (DSN, read-only login) | Shared |
| Google Sheets, Airtable, HubSpot, Atlassian, Omni, Sentry | planned, TBD | Planned |
