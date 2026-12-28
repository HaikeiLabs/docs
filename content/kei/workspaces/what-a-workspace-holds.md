---
title: What a workspace holds
description: "Which Kei objects belong to one workspace, and which belong to the whole organization."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 21
nav_parent: kei/workspaces/organization-or-workspace
---

# What a workspace holds

This page lists what stays inside one workspace. To create one, see [Set up a workspace](/kei/workspaces).

| Object | Where it lives | What that means |
| --- | --- | --- |
| Members and groups | One workspace | A group belongs to a single workspace, and nested groups stay in that workspace. Each user is a member of every workspace separately. |
| Policies | One workspace | A policy applies only in the workspace where it was created. The same target can be allowed in one workspace and denied in another. |
| Connectors | One workspace | A connector is created in a workspace. Its tool manifests and its agent bindings live there too. |
| Runtime installations | The organization, with a workspace-bound credential | An installation is an organization object. The credential it issues is bound to one workspace, and that binding decides which policy bundle the runtime receives. |
| Audit records | One workspace | Records are partitioned by organization, workspace, installation, date, and record kind. |
| Model profiles | One workspace | A profile is created for a workspace and can be that workspace's default. |

Two things stay organization-wide: the credential store, which a workspace can override, and directory sync.
