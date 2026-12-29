---
title: Kei and Cedar
description: "What Cedar does, when to use it, and how its decision rule relates to Kei policies."
type: reference
product: kei
nav_group: How Kei works
nav_order: 124
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Kei and Cedar

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

[Cedar](https://docs.cedarpolicy.com/) is an open source policy language and authorization engine. An [authorization request](https://docs.cedarpolicy.com/auth/authorization.html) has four parts: principal, action, resource and context. Nothing is allowed unless a `permit` policy matches, and any matching `forbid` overrides it. The response includes the decision and the policies that determined it. Your application calls the engine and supplies the principal. [Amazon Verified Permissions](https://docs.aws.amazon.com/verifiedpermissions/latest/userguide/what-is-avp.html) runs Cedar as a managed service.

**Use it when** you are adding fine-grained authorization to your own application and want policies validated against a schema.

**How Kei relates.** Cedar and Kei share a decision rule: a matching deny always wins, and policy order does not matter. Cedar is an engine you embed in your application; Kei is the layer that puts that kind of rule on an agent's tool calls, with the runtime, identity and audit already wired in. Cedar supports conditions on context and schema validation. Kei policies do not yet support conditions such as time windows or amounts, or formal policy analysis. See [Deterministic guardrails](/kei/reference/deterministic-guardrails) for a longer comparison of the decision models.
