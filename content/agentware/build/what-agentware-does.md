---
title: What Agentware does, and when to add Kei
description: "The control point Agentware puts around your agent tool calls, and when to add Kei policies, connectors, and a custom connector."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 101
---

From [Build your first agent](/agentware/build/overview): Agentware puts one control point around your agent's tool calls.

- **A closed tool registry.** You register each tool once with its name, input schema and executor. Every call reuses them.
- **Checks on each call.** The middleware validates inputs, then allows or denies the call and records redacted audit metadata.
- **Agent-loop guardrails.** Response validation, step enforcement, error tracking and nudges.
- **Evaluation tools.** Use them to [check how your agent behaves](/agentware/reference/how-haikei-evals-work).

## Add Kei when needed

Add Kei when your agent reaches external systems. Each language has a `KeiProxyEvaluator` that sends the caller's identity, the tool, the action and the resource to `kei-proxy`, the [runtime in your environment](/kei/runtime/tenant-runtime). The runtime checks the active workspace policy before the tool runs.

Only the decision and redacted metadata go back to Kei. Provider payloads, customer content and credentials stay in your environment.

### Allow what your agent needs

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

Register the connectors and operations your agent needs in the [Kei console](https://app.haikeilabs.com), then allow them with a [policy](/kei/policies/create-policies). Test one allowed and one denied operation before you give the agent to users.

### Build a connector

Agentware implements the **kei-connector-contracts** platform specification: it imports the tool schemas and capability types, validates call templates, registers tools, and builds provider calls after the runtime allows them. See [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).
