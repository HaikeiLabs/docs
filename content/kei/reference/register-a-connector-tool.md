---
title: Register a custom connector tool with Kei
description: "Step 3 of the custom connector example: what the registration needs, a plan and the Kei UUIDs, and what the sync does."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 43
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Register a custom connector tool with Kei

This is step 3 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). Start from a template that [validates](/kei/reference/validate-a-connector-template). If the template has problems — a missing `permission`, an open parameter
schema, a URL placeholder without a matching `args` entry — `Parse` returns
them all at once. Fix every problem before proceeding.

Convert the validated template to a `ToolSpec`, add a plan, and sync it. The
tool uses a connector, so it must have a `plan`: it tells Kei which connector
operation each call is. For the registration, the agent ID and the
`connector_id` in the template must be the UUIDs Kei gave them. This code needs
Agentware 0.21.0 or later.

> **Warning:** `replace` removes every tool this runtime installation registered that is not in the manifest. To keep them, use `toolspec.SyncModeMerge`.

The sync sends a `PUT /api/v1/runtime/tools` with the
[`kei.tool-manifest/v4`](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md)
document. A network failure or non-2xx answer is retried up to 5 times with
exponential backoff. If all attempts fail, the agent must refuse to serve.

The complete code is on [the registration example](/kei/reference/connector-registration-example).
