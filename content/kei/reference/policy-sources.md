---
title: Policy sources
description: "Who a Kei policy can name: groups, autogroups, coding agents and the wildcard."
type: reference
product: kei
nav_group: Reference
nav_order: 41
nav_parent: kei/reference/policy-file-syntax
---

# Policy sources

The source is the `src` field in [Policy file syntax](/kei/reference/policy-file-syntax). It identifies who the policy applies to. The wildcard `*` matches every principal.

## Who a policy can name

A policy source is a group: `group:<name>` (or a bare group name), or one of the two built-in autogroups, `autogroup:member` and `autogroup:admin`. Put the people and software you want to cover into a custom group:

- A custom group holds users, agents, and service principals. Add a principal to the group once; every policy that names the group then covers it.
- A direct subject is named only in an access grant, and only by its ID — never in a standing policy.
- A policy never names an email address. The console and CLI show emails, and resolve them to IDs when you pick a person.
- Organization role is not a policy source. Roles are managed in the console; use `autogroup:admin` to cover workspace admins and owners.
- Groups are scoped to a workspace and can be [nested](/kei/policies/create-a-group#group-nesting).
- When several policies match, any matching deny wins. A connector binding only wires a connector into a workspace; access comes from a policy.

| Syntax | Kind | Example | What it matches |
| ------ | ---- | ------- | --------------- |
| `*` | any | `*` | Every principal |
| `group:<name>` | group | `group:developers` | Members of the named group (bare names also resolve as groups) |
| `autogroup:<name>` | autogroup | `autogroup:member` | Organization role-based membership — see [Use autogroups](/kei/policies/use-autogroups) |
| `harness:<kind>` | coding agent | `harness:claude_code` | Sessions running in the named coding agent kind |
