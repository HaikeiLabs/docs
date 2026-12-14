---
title: Create a connector with the CLI
description: "Create an HTTP API, MCP or built-in Kei connector with kei connectors create."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 30
---

# Create a connector with the CLI

This is step 1 of [Grant a connector](/kei/connectors/grant-a-connector). Prefer the console? See [Add a connector in the console](/kei/connectors/add-a-connector-in-the-console).

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

Use `kei connectors create`. Choose a provider or a template:

```bash
# http_api connector for a homegrown CRM API
kei connectors create \
  --name crm \
  --provider http_api \
  --base-url https://crm.example.com \
  --methods GET \
  --paths "/api/leads,/api/leads/*" \
  --credential-ref kei/prod/crm/api-key \
  --workspace my-workspace
```

```bash
# MCP connector from a catalog template
kei connectors create \
  --template filesystem \
  --label "Filesystem" \
  --mcp-url https://mcp.example.com/filesystem \
  --workspace my-workspace
```

```bash
# Native built-in provider (Google Drive, GitHub, Linear, …)
kei connectors create \
  --name drive \
  --provider google_drive \
  --workspace my-workspace
```

The connector slug is derived from `--name` (or from `--label` when using `--template`). It cannot be changed after creation. Policies target the connector with `connector:<slug>`.

Every flag is on [Connector create flags](/kei/connectors/connector-create-flags). For a database, see [Set up a database connector](/kei/connectors/database-connectors).
