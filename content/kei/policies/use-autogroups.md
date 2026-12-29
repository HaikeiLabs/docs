---
title: Use autogroups
description: "Cover every organization member, or every admin, with a built-in Kei autogroup."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 65
nav_parent: kei/policies/groups-and-autogroups
---

# Use autogroups

Autogroups are the two built-in groups you can name when you [set policies by group](/kei/policies/groups-and-autogroups).

An autogroup's members come from each caller's organization role when a call is made. Nothing is stored, and you can use it in every workspace.

| Autogroup | Who is included |
| --------- | --------------- |
| `autogroup:member` | Every organization member, including admins and owners |
| `autogroup:admin` | Workspace admins and owners |

![Definitions autogroups table listing autogroup:member and autogroup:admin](/assets/images/policy-docs/autogroup-member.png)

Before you deny an autogroup, read [what autogroups leave out](/kei/policies/autogroup-limits).
