---
title: Policies and approvals
description: "How Kei policies allow or deny connector capabilities, shell commands, skills, and file paths, and where to find task guides."
type: reference
product: kei
nav_group: Make and maintain
nav_order: 9
---

# Policies and approvals

Policies decide whether an agent can use a connector capability, run a shell command, invoke a skill, or access a file path. Each policy has an allow or deny effect, and Kei evaluates matching policies with deny-overrides to produce a deterministic decision: any matching deny wins.

**New pages with task-oriented guidance:**

| If you want to | See |
| -------------- | --- |
| Understand what policies are and how they work | [Policies, explained](/kei/policies/policies-explained) |
| Create your first allow or deny rule | [Your first policy](/kei/policies/your-first-policy) |
| Manage groups and autogroups | [Groups & autogroups](/kei/policies/groups-and-autogroups) |
| Control shell commands, skills, and file paths | [Govern coding agent commands](/kei/policies/govern-harness-commands) |
| Grant time-bound access (console only) | [Time-bound access](/kei/policies/time-bound-access) |
| Test policies before syncing | [Test before you sync](/kei/policies/test-before-you-sync) |
| Understand the full decision model | [How Kei decides](/kei/reference/how-kei-decides) |
| Review policy file syntax | [Policy file syntax](/kei/reference/policy-file-syntax) |

For access requests, see [Ask for access](/kei/policies/ask-for-access). For help interpreting denials, see [Why was this denied?](/kei/policies/why-was-this-denied).
