---
title: What autogroups leave out
description: "Why a deny for every member also covers admins, and which autogroups Kei does not have."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 66
nav_parent: kei/policies/groups-and-autogroups
---

# What autogroups leave out

Kei has two [autogroups](/kei/policies/use-autogroups), `autogroup:member` and `autogroup:admin`. Read this before you use one to [set policies by group](/kei/policies/groups-and-autogroups).

These are the only two. There is no `autogroup:owner` and no `autogroup:agent`: the Owner counts as an admin for policy (the two roles differ only in the console), and agents and service principals go in a custom group.

> **Warning:** A deny for `autogroup:member` also applies to admins and owners, and an allow for `autogroup:admin` cannot lift it. To exempt admins, deny a custom group that does not contain them.

`autogroup:harness:<kind>` (one coding agent) and `autogroup:auditor` (the auditor role) have been proposed but are **not yet shipped**.
