---
title: Kei and Open Policy Agent
description: "What Open Policy Agent does, when to use it, and what Kei adds for agent tool calls."
type: reference
product: kei
nav_group: How Kei works
nav_order: 123
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Kei and Open Policy Agent

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

[OPA](https://www.openpolicyagent.org/docs) is an open source, general-purpose policy engine. It decouples policy decisions from enforcement: your software queries OPA with structured input such as JSON, and OPA returns a decision computed by a policy written in Rego. You can run OPA as a server and query it over HTTP, or embed it in a Go program as a library. OPA can [report decision logs](https://www.openpolicyagent.org/docs/management-decision-logs) to a remote HTTP server.

**Use it when** you want one policy language across many systems you build yourself, such as Kubernetes admission, service APIs or CI checks, and you are ready to write the enforcement point in each one.

**How Kei relates.** The decision model is close: deterministic rules, decided the same way every time. OPA leaves the combining rule to the policy author, while Kei always uses deny-overrides. The difference is what comes with the engine. OPA is an engine you embed. Kei is a policy layer for agent tool calls that includes identity, a runtime beside the agent, rendering into coding agents' native settings, and audit. With OPA, you would build those parts yourself.
