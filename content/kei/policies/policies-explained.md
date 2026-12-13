---
title: Policies, explained
description: "A Kei policy says which group may do what, and whether it is allowed or denied. Learn the parts of a policy and find your next step."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 1
---

# Policies, explained

A policy is a rule that says **who** (a group) may do **what** (run a shell command, invoke a tool, or use a connector capability) and whether it is **allowed** or **denied**.

Kei does not ask an AI model to judge each request. It matches the request against a fixed set of rules, so the same request gets the same answer.

## The parts of a policy {#key-concepts}

- **Source:** who the policy applies to. A group, or `autogroup:member` (every member) or `autogroup:admin` (admins and owners). Custom groups hold users, agents, and service principals; a policy never names an individual or an email.
- **Destination:** what the policy controls, such as a shell command prefix, a tool name, or a connector capability.
- **Effect:** allow or deny. When several policies match, any matching deny wins over every allow.

## What policies can control

| Destination kind | Examples |
| ---------------- | -------- |
| Shell commands | `git push`, `npm install`, `docker compose up` |
| Skills | `wiki`, `linear` |
| File paths | `/repo/src/**`, `/etc/config` |
| Tool calls | `read_file`, `list_issues` |
| Connector capabilities | `pull_request.read`, `file.write` |

## How policies work

1. An admin or owner creates a policy in the console or with the kei CLI.
2. Kei sends the policy to each runtime installation in a policy bundle ([how bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime)).
3. When an agent makes a call, the matching policies decide it. A deny wins; otherwise an allow lets it run.

Claude Code, Codex and OpenCode receive the policy as native permission settings and make their own decision from them. Agents built with the SDK (Agentware) and connector calls go through `kei-proxy authorize`, which evaluates the policy bundle and returns a decision.

## What happens when no policy matches

- **Claude Code, Codex or OpenCode:** the agent uses its own permission mode, usually **ask**.
- **SDK (Agentware) or connector:** the call is **denied** (fail closed).

## Find your next step {#what-can-i-do-here}

### If you use an agent connected to Kei

| You want to | See |
| -------------- | --- |
| Find out why a call was denied | [Why was this denied?](/kei/policies/why-was-this-denied) |
| Get access to a workspace, tool or command | [Ask for access](/kei/policies/ask-for-access) |
| Connect your agent | [Connect your coding agent](/kei/get-started/bring-your-agent) |

### If you are an organization owner or admin

| You want to | See |
| -------------- | --- |
| Create your first allow or deny | [Write a policy](/kei/policies/create-policies) |
| Manage groups and autogroups | [Set policies by group](/kei/policies/groups-and-autogroups) |
| Control shell commands, skills, and file paths | [Limit what an agent can run](/kei/policies/govern-harness-commands) |
| Grant access that ends | [Time-bound access](/kei/policies/time-bound-access) |
| Test policies before syncing | [Test before you sync](/kei/policies/test-before-you-sync) |
| Choose the workspace your policies belong to | [Set up a workspace](/kei/workspaces) |

### Learn more

To see how Kei reaches a decision, read [How Kei decides](/kei/reference/how-kei-decides) and [How Kei applies policies to coding agents](/kei/reference/how-it-works).
