---
title: The main pieces of Kei
description: "What policies, audit logs, model profiles and the Kei runtime each do, and what stays in your environment."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 241
---

# The main pieces of Kei

This is part of [What is Kei](/kei/overview).

| Piece | What it does | Read more |
| --- | --- | --- |
| Policies | A policy says which group may do what, and whether it is allowed or denied. Before a protected tool runs, Kei decides allow or deny from your workspace policies, and any matching deny wins. For coding agents, command policies control shell commands, skills and file paths. | [Policies, explained](/kei/policies/policies-explained) |
| Audit logs | Each decision is recorded with the person who started the task, the tool, the decision and an arguments digest. Desktop coding agent activity is recorded with the coding agent kind and session. | [Read the audit log](/kei/audit/logs) |
| Model profiles | Each agent is assigned a model profile: an endpoint, a default model and an API format. The coding agent reads the assigned profile at run time, so you switch models in Kei without changing code. Kei does not fail over between models on its own. | [Choose a model for your agent](/kei/runtime/model-profiles) |
| Runtime and `kei-proxy` | A small runtime, `kei-proxy`, runs beside the coding agent and makes each decision on your machine. Kei sends the runtime a versioned, expiring policy bundle, and if Kei is unreachable it keeps deciding with the bundle it has until that bundle expires. | [Tenant-side connector runtime](/kei/runtime/tenant-runtime) |

Model calls, tool execution, provider payloads and credentials stay in your environment. Kei holds policies, connector metadata and redacted audit records. See [What depends on Haikei](/kei/reference/sovereignty-posture#what-depends-on-haikei).

Next: [coding agents Kei works with](/kei/overview-coding-agents).
