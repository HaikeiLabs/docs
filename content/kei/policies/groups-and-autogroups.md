---
title: Set policies by group
description: "Create Kei groups, add people and agents, and use the built-in autogroups to decide who a policy applies to."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 4
---

# Set policies by group

A policy names a group, never a person. Put people, agents and service principals in a group, then write the policy for the group. Two built-in autogroups, `autogroup:member` and `autogroup:admin`, cover everyone and your admins.

## Create a group

A group belongs to one workspace. In the console:

1. Open **Groups** in the workspace and select **Create Group**.
2. Enter a name and optional description.
3. Add members by selecting users.
4. Click **Save**.

Or with the CLI:

```bash
kei groups create --name developers --workspace my-workspace --description "Software engineering team"
```

## See a group's members and policies

The group drawer shows its members and related policies. Its **Effective** tab shows every policy that reaches the group.

![Engineering group detail with example members and the policies that use the group](/assets/images/policy-docs/group-detail-engineering.png)

## Add members with the CLI {#add-members-to-a-group}

`kei groups members add` takes the group UUID and user ID, not names or emails. Look them up first:

```bash
kei groups list --workspace my-workspace --json
kei users list --json
kei groups members add <group-id> <user-id> --workspace my-workspace
kei groups members list <group-id> --workspace my-workspace --json
```

To fill groups from your directory, see [Sync Google Groups](/kei/connect-your-harness/sync-google-groups) or [Sync an Entra security group](/kei/connect-your-harness/directory-sync).

## Write a policy for a group

Write the broad rule as an allow and the exceptions as denies. There is no priority to choose:

| Layer | Example |
| ----- | ------- |
| Baseline allow | `shell:git` allow for `autogroup:member` |
| Group allow | `shell:git log` allow for `group:junior-devs` |
| Deny | `shell:git push --force` deny for `autogroup:member` |

### Create one with the CLI

`--group` takes a group name or an autogroup:

```bash
kei policy create --group autogroup:member --deny "shell:git push --force" --workspace my-workspace
```

[Write a policy](/kei/policies/create-policies) has the console steps.

## Check it worked

```bash
kei policy list --workspace my-workspace
kei policy test --as autogroup:member "shell:git push --force" --workspace my-workspace
```

The test prints `Decision: deny` and a `Deciding rule:` line that names the deny policy.

## Use autogroups {#autogroups}

An autogroup's members come from each caller's organization role when a call is made. Nothing is stored, and you can use it in every workspace.

| Autogroup | Who is included |
| --------- | --------------- |
| `autogroup:member` | Every organization member, including admins and owners |
| `autogroup:admin` | Workspace admins and owners |

![Definitions autogroups table listing autogroup:member and autogroup:admin](/assets/images/policy-docs/autogroup-member.png)

### What autogroups leave out

These are the only two. There is no `autogroup:owner` and no `autogroup:agent`: the Owner counts as an admin for policy (the two roles differ only in the console), and agents and service principals go in a custom group.

> **Warning:** A deny for `autogroup:member` also applies to admins and owners, and an allow for `autogroup:admin` cannot lift it. To exempt admins, deny a custom group that does not contain them.

`autogroup:harness:<kind>` (one coding agent) and `autogroup:auditor` (the auditor role) have been proposed but are **not yet shipped**.

## How groups and autogroups differ {#how-autogroups-differ-from-regular-groups}

| | Group | Autogroup |
| ------ | ------------- | --------- |
| Members | You add users, agents and service principals | Derived from organization roles |
| Nesting | Yes, within one workspace | No |
| Scope | One workspace | Every workspace |
| In a policy | `group:<name>`, or the bare name | `autogroup:<name>` |

## Nest groups {#group-nesting}

Groups can inherit policies from other groups. A member of a nested group gets everything granted to the groups it inherits from. Nesting stays within one workspace, cycles are rejected when groups are updated, and the maximum depth is bounded.

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides): what happens when several policies match
- [Policy file syntax](/kei/reference/policy-file-syntax): every source and target pattern
- [Give a group access](/kei/get-started/give-a-group-access): the short version, for one agent
