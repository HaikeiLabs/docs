---
title: Deny reason codes and hints
description: "Every reason_code a kei-proxy deny can return, with the hint that tells you what to fix next."
type: reference
product: agentware
nav_group: Reference
nav_order: 40
---

Every deny response from `kei-proxy` carries a `reason_code` that explains why the tool call was denied, and an actionable `hint` describing the next step a developer should take. The SDK surfaces both fields unchanged from the runtime response.

## Reason codes

| Reason code | Hint |
|---|---|
| `agent_not_assigned` | Assign an agent to this runtime installation on the console Agents page so the runtime identity has a default agent. |
| `no_matching_policy` | Add a policy for this target: `kei policy create --group <group> --allow <target> --workspace <workspace>` |
| `policy_deny` | Add a permit policy for this subject and connector: `kei policy create --group <group> --allow <target> --workspace <workspace>` |
| `subject_missing` | Link the invoking user to this installation on the console Users page so a subject can be resolved. |
| `tool_not_registered` | Register the agent tools: `kei harness sync --harness custom --manifest tools.json` |

A call that needs a connector or its credential can also return one of the [connector deny reason codes](/agentware/reference/connector-deny-hints): `agent_not_bound_to_connector`, `credential_unavailable`, `descriptor_invalid`, `enrollment_required`, `insecure_transport`, `oauth_binding_mismatch`, `oauth_bridge_unavailable`, `oauth_not_connected`, `oauth_reconnect_required`.

A `reason_code` absent from both tables gets no hint, and the response omits the `hint` field entirely rather than offering a generic or wrong command.

## Next steps

- [Write a policy](/kei/policies/create-policies) — write policies for the workspace.
- [Read the audit log](/kei/audit/logs) — view recent activity and recorded fields.
