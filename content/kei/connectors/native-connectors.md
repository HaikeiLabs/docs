---
title: Native connectors
description: "The built-in Kei connector templates for popular services, and the typed capabilities they register."
type: reference
product: kei
nav_group: Connect data
nav_order: 80
---

# Native connectors

Native is one of the kinds of connector in [Connectors, explained](/kei/connectors/connectors-explained), next to [MCP connectors](/kei/connectors/mcp-connectors) and [HTTP API connectors](/kei/connectors/http-api-connectors).

Built-in providers for popular services. Kei ships connector templates for:

- GitHub
- Google Drive & Docs
- Gmail
- Linear
- Grafana
- Discord
- Notion
- Tito
- FreshBooks

Each native connector registers typed capabilities such as `pull_request.read`, `issue.write`, or `file.search`. The capability set depends on the connector version; see the connector documentation for the full list.

For how a policy targets a capability, see [Tools and capabilities](/kei/reference/tools-and-capabilities).
