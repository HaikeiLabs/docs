---
title: Audit your agent's tool calls
description: "What to record for each tool call an Agentware agent makes, what never leaves your environment, and where to read the entries."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 43
nav_parent: agentware/build/policy-and-audit
---

Part of [Policy and audit for Agentware SDK agents](/agentware/build/policy-and-audit). Every decision is recorded, on an allow and on a deny.

## Audit lineage and data boundaries

Record each authorization outcome with its agent or framework and the invoking user preserved through delegation. Keep the decision and its reason available for audit. Do not log the runtime token or other credentials.

The agent and Agentware run on the tenant side. Kei is a metadata-only control plane: provider payloads and results, customer content, credentials, embeddings, and indexes never enter Kei. `kei-proxy` uses metadata and credential references from the control plane to decide each call and release the credential. Your agent then calls the provider itself, so provider data never passes through `kei-proxy`.

## View audit entries

In the Kei console, open **Audit Logs**. Each record shows:

- Timestamp
- User (the `invoking_subject` from the authorization request)
- Agent
- Agent type, such as `custom`
- Action (tool name)
- Result (`permit` or `deny`)
- Policy (the policy ID that matched)
- Reason code and hint (on denial)

See [Read the audit log](/kei/audit/logs) for the recent activity view and recorded fields.
