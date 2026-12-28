---
title: Compare agent support and failure
description: "Which coding agents Kei, OPA, Cedar, MCP gateways and sandboxes support, and whether each one fails closed."
type: reference
product: kei
nav_group: How Kei works
nav_order: 122
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Compare agent support and failure

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

## Agent support and failure behavior

| | Coding-agent support | Fails closed? |
| --- | --- | --- |
| **Kei** | Claude Code, Codex, OpenCode, Pi and Open WebUI, plus agents built with Agentware | Yes for Agentware and connector calls, and when the policy bundle expires. An unmatched desktop command uses the coding agent's own mode, usually ask |
| **OPA** | General purpose: you write the integration | Your service decides what to do when OPA is unreachable or the result is undefined |
| **Cedar** | General purpose: you write the integration | Default deny: nothing is allowed unless a `permit` matches |
| **MCP gateway** | Any MCP client you point at the gateway | Depends on the product and its configuration |
| **Sandbox** | Some coding agents include one, such as Claude Code's Bash sandbox | Yes for what it covers: anything outside the allowed set is refused |

The Kei row comes from [How Kei decides](/kei/reference/how-kei-decides), [How Kei applies policies to coding agents](/kei/reference/how-it-works), [Read the audit log](/kei/audit/logs) and [Tenant-side connector runtime](/kei/runtime/tenant-runtime). The pages for [OPA](/kei/reference/kei-and-opa), [Cedar](/kei/reference/kei-and-cedar), [MCP gateways](/kei/reference/kei-and-mcp-gateways) and [sandboxes](/kei/reference/kei-and-sandboxes) link the source for each other row.
