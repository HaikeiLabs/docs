---
title: Compare identity and audit
description: "Whose identity Kei, OPA, Cedar, an MCP gateway and a sandbox use, and what each one records."
type: reference
product: kei
nav_group: How Kei works
nav_order: 121
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Compare identity and audit

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

## Identity and audit

| | Identity | Audit |
| --- | --- | --- |
| **Kei** | The invoking person, their groups and autogroups, carried with each call | Decision records with the invoking subject, tool, decision and an arguments digest |
| **OPA** | Whatever identity your service puts in the input | Decision logs, which OPA can send to a remote HTTP server |
| **Cedar** | The principal your application supplies in the request | The authorization response names the policies that decided; logging is up to your application |
| **MCP gateway** | The gateway's own inbound authentication | Depends on the product; some include logging and call tracing |
| **Sandbox** | Not part of the model: the same limits apply whoever the agent works for | Depends on the product |

The Kei row comes from [How Kei decides](/kei/reference/how-kei-decides), [How Kei applies policies to coding agents](/kei/reference/how-it-works), [Read the audit log](/kei/audit/logs) and [Tenant-side connector runtime](/kei/runtime/tenant-runtime). The pages for [OPA](/kei/reference/kei-and-opa), [Cedar](/kei/reference/kei-and-cedar), [MCP gateways](/kei/reference/kei-and-mcp-gateways) and [sandboxes](/kei/reference/kei-and-sandboxes) link the source for each other row.
