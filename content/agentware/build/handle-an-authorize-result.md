---
title: Handle an authorize result
description: "What each kei-proxy authorize exit code means for an Agentware agent, and which deny fields to show the user."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 41
nav_parent: agentware/build/policy-and-audit
---

Part of [Policy and audit for Agentware SDK agents](/agentware/build/policy-and-audit). Your agent runs a tool only on an explicit allow; this page covers every other result.

## Exit codes

The one-shot `kei-proxy authorize` command uses its exit status as part of the CLI contract:

| Exit code | Meaning |
| --- | --- |
| `0` | The call is permitted. |
| `1` | The call is denied, including a policy-state denial such as `policy_bundle_missing`. The JSON decision is printed to stdout. |
| `2` | An error stopped the call before any decision (bad flags, missing input such as `--tool` or `KEI_RUNTIME_TOKEN`, or a runtime failure). Nothing is written to stdout. |

SDK clients treat any exit code other than `0` as no-permit and fail closed.

## Deny responses

A denial includes a machine-readable `reason_code` and a user-facing `hint`. Preserve and surface those values so the user can understand the next step. See the [Deny reason codes](/agentware/reference/deny-hints) reference for the full table.
