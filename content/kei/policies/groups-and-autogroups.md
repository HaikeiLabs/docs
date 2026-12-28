---
title: Set policies by group
description: "Create Kei groups, add people and agents, and use the built-in autogroups to decide who a policy applies to."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 60
---

# Set policies by group

A policy names a group, never a person. Put people, agents and service principals in a group, then write the policy for the group. Two built-in autogroups, `autogroup:member` and `autogroup:admin`, cover everyone and your admins.

## Steps

1. [Create a group](/kei/policies/create-a-group) {#create-a-group}. You can also [nest groups](/kei/policies/create-a-group#group-nesting) {#group-nesting}.
2. [Add members](/kei/policies/add-group-members) {#add-members-to-a-group}, then [see the group's members and policies](/kei/policies/see-group-policies) {#see-a-groups-members-and-policies}.
3. [Write a policy for the group](/kei/policies/write-a-group-policy) {#write-a-policy-for-a-group}, for example [with the CLI](/kei/policies/write-a-group-policy#create-one-with-the-cli) {#create-one-with-the-cli}.
4. [Check it worked](/kei/policies/write-a-group-policy#check-it-worked) {#check-it-worked}.

To cover everyone, or only your admins, skip steps 1 and 2 and [use an autogroup](/kei/policies/use-autogroups) {#autogroups}. Read [what autogroups leave out](/kei/policies/autogroup-limits) {#what-autogroups-leave-out} before you deny one.

## How groups and autogroups differ {#how-autogroups-differ-from-regular-groups}

| | Group | Autogroup |
| ------ | ------------- | --------- |
| Members | You add users, agents and service principals | Derived from organization roles |
| Nesting | Yes, within one workspace | No |
| Scope | One workspace | Every workspace |
| In a policy | `group:<name>`, or the bare name | `autogroup:<name>` |

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides): what happens when several policies match
- [Policy file syntax](/kei/reference/policy-file-syntax): every source and target pattern
- [Give a group access](/kei/get-started/give-a-group-access): the short version, for one agent
