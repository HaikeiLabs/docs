---
title: Protected and local tool calls
description: "Which agent tool calls Kei checks, which stay local, and what to do when you are not sure."
type: reference
product: kei
nav_group: Runtime
nav_order: 45
nav_parent: kei/runtime/tenant-runtime
---

# Protected and local tool calls

This page helps you decide which calls the [Tenant-side connector runtime](/kei/runtime/tenant-runtime) checks.

Not every tool call an agent makes is protected. The rule is simple: **anything that touches tenant data, external systems, or credentials is a call Kei checks**; everything else is local.

- **Protected** — the agent asks `kei-proxy authorize` before it makes the call (or the Agentware SDK `KeiProxyEvaluator`, which wraps it — see [Build on the Agentware SDK](https://github.com/HaikeiLabs/agentware/tree/main/docs/getting-started)). Kei policy decides allow or deny, the decision is audited, and enrollment or approval can apply before the tool runs.
- **Local** — the call runs in the agent and never reaches Kei. No policy check, no audit event.

When unsure whether a tool is protected, treat it as protected and check it with `kei-proxy authorize`. A tool is not protected just because the adapter exposes it, and a local call is not safe just because it never reaches Kei.
