---
title: Use Kei with other tools
description: "How a sandbox, Kei policies, an MCP gateway, and OPA or Cedar fit together for a team of coding agents."
type: reference
product: kei
nav_group: How Kei works
nav_order: 127
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Use Kei with other tools

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

These layers do not replace each other. A typical setup for a team of coding agents:

1. **Sandbox** each agent's shell commands, so a mistaken command stays inside the project and the allowed hosts.
2. **Kei policies** decide which tool calls, commands and connector calls each group may make, and record every decision with the invoking person. For example: allow `kubectl get`, never `kubectl delete`.
3. **An MCP gateway**, if you already run one, keeps managing your MCP servers. If the gateway serves MCP at a public HTTPS URL, you can add it as a [custom MCP connector](/kei/connectors/mcp-connectors) (connectors are behind a feature flag) and write Kei policies for its tools.
4. **OPA or Cedar** keep deciding authorization inside the services you build. Kei decides whether the agent may make the call; your service still applies its own rules when the call arrives.
