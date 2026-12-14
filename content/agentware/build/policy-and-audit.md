---
title: Policy and audit for Agentware SDK agents
nav_title: Add policy and audit to your agent
description: "How kei-proxy checks each tool call from an Agentware agent against policy, returns allow or deny, and records the decision in the audit log."
type: read-and-use
product: agentware
nav_order: 2
nav_group: Add permissions and audit
---

An Agentware SDK agent sends every protected tool call through `kei-proxy authorize`. The proxy evaluates the active policy and returns an allow or deny decision; every decision is recorded in the Kei audit log. Check the [compatible versions](/agentware/build/overview#compatible-versions).

## How policy evaluation works

When a tool call reaches `kei-proxy authorize`, the runtime:

1. Resolves the caller identity (`user_id`, `invoking_subject`) from the session context.
2. Matches the tool name against the active policy bundle for the workspace.
3. Returns `allow` (decision: `permit`) with the matching policy ID, or `deny` with a `reason_code` and `hint`.

The SDK (Agentware) integration uses `KeiProxyEvaluator` → `kei-proxy authorize`, fail closed. A missing caller identity or authenticated runtime context must fail closed. Do not infer identity from prompt text or an agent-supplied environment value.

No matching policy results in a deny. See [Write a policy](/kei/policies/create-policies) for how to write policies, choose sources and destinations, and understand precedence.

## Build it into your agent

- [Handle an authorize result](/agentware/build/handle-an-authorize-result) {#exit-codes}: exit codes, and [what to show on a deny](/agentware/build/handle-an-authorize-result#deny-responses) {#deny-responses} for each [reason code](/agentware/reference/deny-hints).
- [Keep the caller's identity](/agentware/build/sessions-and-delegation) {#sessions-and-delegation} across sessions and delegation.
- [Audit your agent's tool calls](/agentware/build/audit-agent-tool-calls#view-audit-entries) {#view-audit-entries}, and know [what stays on your side](/agentware/build/audit-agent-tool-calls#audit-lineage-and-data-boundaries) {#audit-lineage-and-data-boundaries}.
- [Use Agentware as a team](/agentware/build/agentware-for-teams) {#using-agentware-as-a-team}: [developer machines](/agentware/build/agentware-for-teams#developer-machines) {#developer-machines}, [staging and production](/agentware/build/agentware-for-teams#staging-and-production) {#staging-and-production}, and [CI](/agentware/build/agentware-for-teams#ci) {#ci}.

## Next steps

- [Write a policy](/kei/policies/create-policies) — write policies for the workspace.
