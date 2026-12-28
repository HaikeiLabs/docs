---
title: "Example: a deny for one group"
description: "Everyone may run git, but contractors may not push. See who the deny reaches."
type: reference
product: kei
nav_group: Write policies
nav_order: 108
nav_parent: kei/reference/how-kei-decides
---

# Example: a deny for one group

One of the [worked examples](/kei/reference/policy-decision-examples). These two policies are added to policies 1 and 2 on that page.

## A deny scoped to one group: only that group is affected

The two new policies:

| Policy | Source | Destination | Effect |
| ------ | ------ | ----------- | ------ |
| 3 | `autogroup:member` | `shell:git` | allow |
| 4 | `group:contractors` | `shell:git push` | deny |

Every organization member can run `git` commands. A member who is also in `group:contractors` matches policy 4, so `git push` is denied for them. Other members, who do not match policy 4, can still push.
