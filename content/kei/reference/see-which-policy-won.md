---
title: See which policy won
description: "Find the deciding policy in the Kei policies list, the group drawer and the audit log."
type: reference
product: kei
nav_group: Write policies
nav_order: 102
nav_parent: kei/reference/how-kei-decides
---

# See which policy won

These console pages show the result of [How Kei decides](/kei/reference/how-kei-decides).

- **Policies list:** switch to the group view. An `except` note shows a narrower rule that changes where a broader rule applies. `Never applies` means a matching deny always supersedes that rule for its match. When the override applies to one coding agent, the note names it.
- **Group detail:** the **Effective** tab shows inherited and direct policies.
- **Audit Logs:** **Decided by** identifies the policy that decided, and **Outranked** lists matching policies that lost or were disabled.

![Expanded policy details showing an autogroup member deny covering an engineering grant](/assets/images/policy-docs/policy-detail-deny-overrides.png)

*The member deny covers an overlapping engineering grant.*

To trace one denied call, see [Why was this denied?](/kei/policies/why-was-this-denied).
