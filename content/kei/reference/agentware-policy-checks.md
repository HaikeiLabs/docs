---
title: Agentware and connector policy checks
description: "How kei-proxy authorize checks each Agentware tool call, connector operation and MCP tool."
type: reference
product: kei
nav_group: How Kei works
nav_order: 64
nav_parent: kei/reference/harness-rendering
---

# Agentware and connector policy checks

Part of [How policies render into coding agents](/kei/reference/harness-rendering). These calls are checked one at a time instead of being written into settings.

## Agentware tool calls

SDK implementations use `KeiProxyEvaluator` to call `kei-proxy authorize` for each tool invocation. The proxy evaluates the active workspace policy bundle and returns an allow or deny decision. This path fails closed: if the proxy cannot be reached or the bundle cannot be validated, the call is denied.

| Target kind | Evaluation path |
| ----------- | --------------- |
| `tool:<name>` | `kei-proxy authorize` |
| `capability:<name>` | `kei-proxy authorize` |
| `connector:<id>` | `kei-proxy authorize` |
| `mcp:<name>` | `kei-proxy authorize` |

## SDK (Agentware) and connectors

All target kinds (`tool:`, `capability:`, `connector:`, `mcp:`) are evaluated by `kei-proxy authorize`. Source matching follows the same rules: a `group:` or `user:` source applies only when it matches the caller.

## MCP tools

MCP tools declared in a connector are matched by `mcp:<name>` target patterns. They are evaluated through `kei-proxy authorize`.
