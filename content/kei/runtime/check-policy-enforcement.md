---
title: Check that policies are enforced
description: "Check one allowed and one denied call through the Kei runtime, and see what a disabled kei-proxy does."
type: read-and-use
product: kei
nav_group: Runtime
nav_order: 43
nav_parent: kei/runtime/tenant-runtime
---

# Check that policies are enforced

Do this after you install the [Tenant-side connector runtime](/kei/runtime/tenant-runtime), before you enable a workflow.

Check one operation that the workspace policy allows and one that it denies. A missing or stale policy, unbound connector, unsupported operation, or invalid installation scope must fail closed. Review the decision and redacted audit metadata in the web app.

Keep provider credentials, payloads, results, customer documents, embeddings, and indexes in your environment. Send only installation status and redacted decision metadata to the control plane.

## Disabling `kei-proxy` denies every tool call Kei would check

`KEI_PROXY_DISABLED=true` is a valid setting, but it turns permits off: a disabled, missing, or misconfigured `kei-proxy` is a **deny on every call Kei would check** (fail-closed). It never permits a tool call. Tests that need an allow inject a fake evaluator instead of relying on a disabled proxy (see [Build on the Agentware SDK](https://github.com/HaikeiLabs/agentware/tree/main/docs/getting-started) for the evaluator and its test fixtures). A production agent should not run with `kei-proxy` disabled — every tool call Kei would check is denied.
