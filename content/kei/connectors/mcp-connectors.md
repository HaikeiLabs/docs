---
title: MCP connectors
description: "Add a remote MCP server to Kei from a catalog template or a custom URL, and fill in its slug, transport and issuer."
type: reference
product: kei
nav_group: Connect data
nav_order: 19
---

# MCP connectors

MCP is one of the kinds of connector in [Connectors, explained](/kei/connectors/connectors-explained). To add one, see [Connect a data source](/kei/connectors/connectors).

Remote MCP servers are added from **catalog templates** — preconfigured entries for public MCP servers — or as a **custom MCP server** with a raw URL. Each MCP connector registers its tools from the server's tool manifest. Policies target MCP tools with `mcp:<slug>.<tool>` (for a specific tool) or `mcp:<slug>` (for the whole server).

- **Catalog templates** provide a display name, logo, default URL, and OAuth configuration. Choose a template from the gallery when creating the connector.
- **Custom MCP servers** let you enter any public HTTPS MCP URL, set a transport (Streamable HTTP or SSE), and optionally configure an OAuth expected issuer.

The connector slug is derived from the display name and cannot be changed after creation. Policies use it to target the connector.

## Custom MCP server fields {#custom-mcp-server-fields}

The connector slug cannot be changed after creation. Policies use it to name a tool, such as `mcp:billing.read_invoice`.

Use **Streamable HTTP** for a server that supports the current MCP transport. Choose **SSE** when the server requires the older HTTP+SSE transport.

The expected issuer is an advanced setting for custom OAuth servers. Set it when the authorization server uses a specific token issuer; otherwise leave it blank.
