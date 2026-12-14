---
title: Connectors without operation contracts
description: "Kei connectors whose operation contracts are planned: Google Drive, Gmail, MCP servers, Notion, Power BI and others."
type: reference
product: kei
nav_group: Connect data
nav_order: 92
---

# Connectors without operation contracts

These rows are part of the [Connector catalog](/kei/connectors/connector-catalog), which explains the status columns. Their contracts are planned.

| Connector | Kind | Auth method | Usable today | Operation contract |
| --------- | ---- | ----------- | ------------ | ------------------ |
| Google Drive | native | `oauth` (per user, shared, or domain delegation) | Behind a feature flag | Planned |
| Gmail | native | `oauth` (tier 1, hard-coded SSO app) | Behind a feature flag | Planned |
| Generic MCP server | mcp | `oauth` | Behind a feature flag | Planned |
| Notion | native | `oauth` or `secret_ref` | Behind a feature flag | Planned |
| Omni | native | planned, TBD | No | Planned |
| Power BI | native | `oauth` (Entra on-behalf-of), moving to `kei_token_exchange` | No | Planned |
| Google Sheets | native | planned, TBD | No | Planned |
| Airtable | native | planned, TBD | No | Planned |
| HubSpot | native | planned, TBD | No | Planned |
| Atlassian Jira and Confluence | native | planned, TBD | No | Planned |
| Sentry | native | planned, TBD | No | Planned |
