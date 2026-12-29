---
title: Kei and MCP gateways
description: "What an MCP gateway does, when to use one, and which agent calls only Kei sees."
type: reference
product: kei
nav_group: How Kei works
nav_order: 125
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Kei and MCP gateways

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

An MCP gateway is a proxy between MCP clients and MCP servers. Products differ. [Docker MCP Gateway](https://docs.docker.com/ai/mcp-catalog-and-toolkit/mcp-gateway/) is an open source proxy that manages configuration, credentials and access control for MCP servers, runs them in isolated containers, and includes logging and call tracing. [Amazon Bedrock AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html) is a managed service that turns APIs and Lambda functions into MCP tools and handles inbound and outbound authentication.

**Use it when** you want one endpoint for many MCP servers or APIs, with credentials, routing and tool discovery managed in one place.

**How Kei relates.** A gateway decides only the traffic routed through it. A coding agent also runs shell commands, reads files and calls local tools, and those calls do not pass through an MCP gateway. Kei's stance is one policy layer, enforced locally: the same policies cover plain tool calls, shell commands, connector calls and MCP tools (`mcp:<slug>` or `mcp:<slug>.<tool>`), and `kei-proxy` decides on the machine where the agent runs. Each decision carries the invoking person, so you do not need a separate layer to pass identity through a proxy. See [Connectors, explained](/kei/connectors/connectors-explained) for how Kei registers MCP servers.
