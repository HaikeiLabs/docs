---
title: Set up a workspace
description: "What a Kei workspace scopes, and how to set up a new workspace, test it, and promote it to real use."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 12
---

# Set up a workspace

A workspace is the boundary Kei draws around one team's setup: its members, groups, policies, connectors, runtime installations and audit records. Every group, policy, and connector belongs to exactly one workspace.

## How workspaces work

- [Organization or workspace](/kei/workspaces/organization-or-workspace) {#organization-or-workspace}: what each one owns
- [What a workspace holds](/kei/workspaces/what-a-workspace-holds) {#what-is-scoped-to-a-workspace}: groups, policies, connectors, runtimes and audit records
- [Choose the workspace the CLI uses](/kei/workspaces/choose-a-workspace) {#the-default-workspace}, and what the default workspace is for
- [Who can create or switch workspaces](/kei/workspaces/who-can-create-or-switch) {#who-can-create-or-switch-workspaces}

## Set up a new workspace

Pick one. Both create the workspace, its group, a connector, a runtime installation and the coding agent's connection.

- [In the console](/kei/workspaces/set-up-in-the-console) {#in-the-console}
- [With the CLI](/kei/workspaces/set-up-with-the-cli) {#with-the-cli}

Then test it before your team uses it:

1. [Test a new workspace](/kei/workspaces/test-a-new-workspace) {#test-a-new-workspace-before-real-use}: [use a separate test workspace](/kei/workspaces/test-a-new-workspace#use-a-separate-test-workspace) {#1-use-a-separate-test-workspace}, then [make one allowed and one denied call](/kei/workspaces/test-a-new-workspace#make-one-allowed-call-and-one-denied-call) {#2-make-one-allowed-call-and-one-denied-call}
2. [Promote the setup](/kei/workspaces/promote-a-workspace) {#4-promote-the-setup-to-the-real-workspace}: [read the audit records](/kei/workspaces/promote-a-workspace#read-the-audit-records) {#3-read-the-audit-records} first, and [clean up the test workspace](/kei/workspaces/promote-a-workspace#clean-up-the-test-workspace) {#5-clean-up-the-test-workspace} last

## Troubleshooting

- [The coding agent is connected to the wrong workspace](/kei/workspaces/fix-the-wrong-workspace#the-coding-agent-is-connected-to-the-wrong-workspace) {#the-coding-agent-is-connected-to-the-wrong-workspace}
- [Policies do not show up](/kei/workspaces/find-missing-policies) {#policies-do-not-show-up}
- [The runtime is bound to a different workspace](/kei/workspaces/fix-the-wrong-workspace#the-runtime-is-bound-to-a-different-workspace) {#the-runtime-is-bound-to-a-different-workspace}

## Learn more

[Policies, explained](/kei/policies/policies-explained) · [Connectors, explained](/kei/connectors/connectors-explained) · [Set policies by group](/kei/policies/groups-and-autogroups) · [Test before you sync](/kei/policies/test-before-you-sync) · [Read the audit log](/kei/audit/logs) · [Kei terms](/kei/reference/glossary)
