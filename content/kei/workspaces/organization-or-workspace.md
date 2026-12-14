---
title: Organization or workspace
description: "What a Kei organization owns, what a workspace owns, and how the CLI selects each one."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 500
---

# Organization or workspace

This page explains the two levels behind [Set up a workspace](/kei/workspaces).

An **organization** is your tenant. It owns the users you invite, the workspaces you create, and the settings shared across all of them, such as the credential store and directory sync. You create an organization in the console when you sign up; the `kei` CLI does not create organizations.

A **workspace** is a boundary inside one organization. Two teams can work in the same organization without sharing groups, policies, connectors, or audit records.

| | Organization | Workspace |
| --- | --- | --- |
| Created by | Sign-up in the console | An organization owner or admin |
| Holds | Users, workspaces, the shared credential store, directory sync | Members, groups, policies, connectors, runtime credentials, audit records |
| Boundaries | The whole tenant | One team's setup |
| In the CLI | The login is scoped to exactly one organization | Selected by name: `--workspace`, `KEI_WORKSPACE`, or `kei workspaces use` |

Because a CLI login token is minted for one organization, the CLI never asks which organization you mean. It does have to know which workspace you mean.
