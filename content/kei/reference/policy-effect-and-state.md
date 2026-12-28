---
title: Policy effect and state
description: "The effect and enabled values of a Kei policy, and why priority is ignored."
type: reference
product: kei
nav_group: Reference
nav_order: 45
nav_parent: kei/reference/policy-file-syntax
---

# Policy effect and state

These fields are part of [Policy file syntax](/kei/reference/policy-file-syntax).

## Effect

| Value (API/CLI) | Display | Meaning |
| --------------- | ------- | ------- |
| `permit` | Allow | Permit the matching request |
| `deny` | Deny | Deny the matching request |

The UI and documentation display Allow and Deny. The API and CLI accept `permit` as the stored value for an allow.

## Priority

Policies have no priority. Kei decides with deny-overrides: when several policies match, any matching deny wins. An older client may still send `priority` on create or update; the value is accepted and ignored. See [How Kei decides](/kei/reference/how-kei-decides).

## Enabled

`true` or `false`. Disabled policies are skipped during evaluation. Disabling a policy lets you keep it in the policy set without deleting it.
