---
title: Policies, explained
description: "A Kei policy says which group may do what, and whether it is allowed or denied. Learn the parts of a policy and find your next step."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 10
---

# Policies, explained

A policy is a rule that says **who** (a group) may do **what** (run a shell command, invoke a tool, or use a connector capability) and whether it is **allowed** or **denied**. Kei does not ask an AI model to judge each request. It matches the request against a fixed set of rules, so the same request gets the same answer.

## The parts of a policy {#key-concepts}

- **Source:** who the policy applies to. A group, or `autogroup:member` (every member) or `autogroup:admin` (admins and owners). Custom groups hold users, agents, and service principals; a policy never names an individual or an email.
- **Destination:** what the policy controls, such as a shell command prefix, a tool name, or a connector capability.
- **Effect:** allow or deny. When several policies match, any matching deny wins over every allow.

## Find your next step {#what-can-i-do-here}

### If you use an agent connected to Kei

- [Why was this denied?](/kei/policies/why-was-this-denied): find out why a call was denied
- [Ask for access](/kei/policies/ask-for-access): get access to a workspace, tool or command
- [Connect your coding agent](/kei/get-started/bring-your-agent): connect your agent

### If you are an organization owner or admin

- [Write a policy](/kei/policies/create-policies): create your first allow or deny
- [Set policies by group](/kei/policies/groups-and-autogroups): manage groups and autogroups
- [Limit what an agent can run](/kei/policies/govern-harness-commands): control shell commands, skills, and file paths
- [Time-bound access](/kei/policies/time-bound-access): grant access that ends
- [Test before you sync](/kei/policies/test-before-you-sync): test policies before syncing

### Learn more

- [What policies can control](/kei/policies/how-policies-take-effect#what-policies-can-control) {#what-policies-can-control}, [how they work](/kei/policies/how-policies-take-effect#how-policies-work) {#how-policies-work}, and [calls no policy matches](/kei/policies/how-policies-take-effect#what-happens-when-no-policy-matches) {#what-happens-when-no-policy-matches}
- [How Kei decides](/kei/reference/how-kei-decides), [how Kei applies policies to coding agents](/kei/reference/how-it-works), and [which workspace they belong to](/kei/workspaces)
