---
title: Sessions and delegation in Agentware
nav_title: Sessions and delegation
description: "Keep the identity of the person who started a task on every tool call, across runtime sessions and delegated work."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 42
nav_parent: agentware/build/policy-and-audit
---

Part of [Policy and audit for Agentware SDK agents](/agentware/build/policy-and-audit). Kei decides for the person who started the task, so every call has to carry that identity.

Open or reuse a runtime session for the authenticated caller identity. Keep sessions isolated per user; do not use a shared service identity to represent all users. When your agent delegates work, carry the original invoking subject through the delegation context so audit records continue to identify the initiating human.

The runtime session preserves:

- `user_id` — identifies the invoking user.
- `invoking_subject` — preserves the same human identity across delegation.
- `framework` — identifies the framework making the call.
- The runtime token establishes the workspace and installation scope. Do not treat caller-supplied workspace or installation values as authority.

Do not send `agent_id` to `authorize`. Agent identity is discovered from the runtime identity event when the agent needs it; it is not an authorization request field.
