---
title: Allow one tool and deny another
description: "Step 5 of the local runtime setup: create a group and two policies, find both decisions in the audit log, and read a denial."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 27
nav_parent: agentware/build/runtime-setup
---

This is step 5 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup).

## Create a group and policies

In the selected workspace in the Kei console, open **Groups** → **Create Group**, create a group for this run, then add the agent's user to that group. Open **Policies**, choose **New policy** (or **Create your first grant** when the workspace has no policies), and create two tool-call policies for the group:

1. Set **What** to **Tool call**, choose the group under **Who**, target the exact `echo` tool with **Allow** (permit effect), then create.
2. Create a second policy for the exact `delete_everything` tool with **Deny**.

If a tool is not in the picker, use its exact name without a `tool:` prefix. See [Write a policy](/kei/policies/create-policies) for the console workflow and policy fields.

## See your audit entries

In the Kei console, open **Audit Logs**. Find the records by the `echo` and `delete_everything` action names; each row shows its timestamp, user, agent, agent type, action, result (`permit` or `deny`), and policy. See [Read the audit log](/kei/audit/logs) for the recent activity view and recorded fields.

## Understand a denial

A policy denial is a normal authorization result. The response includes a deny decision and may include a `reason_code`, reason text, policy ID, or a hint. The SDK returns the denial to the caller; it does not authorize tool execution. Proceed to the tool handler only after an explicit allow. Connection and protocol errors are errors and fail closed.

For reason codes and next-step guidance, see the [Deny reason codes](/agentware/reference/deny-hints) reference. An organization owner or admin must create or adjust policies in the Kei console when a denial requires a policy change.
