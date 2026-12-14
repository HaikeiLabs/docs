---
title: Write a policy
description: "Write an allow and a deny policy in the Kei console or with the kei CLI, test both, and sync them to your coding agents."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 20
---

# Write a policy

A policy says who may do what, and whether it is allowed or denied. Kei does not create policies for you. These steps write one allow and one deny: the `developers` group may run `git`, but not `git push --force`.

## Before you start

- You have the owner or admin role in the organization.
- You are signed in to the [Kei console](https://app.haikeilabs.com), or have the [kei CLI](/kei/get-started/install-the-cli) installed and have run `kei login`.
- You know which [workspace](/kei/workspaces) the policy belongs to, and the [group](/kei/policies/groups-and-autogroups) it applies to.

## Steps

1. Write both policies [in the console](/kei/policies/write-a-policy-in-the-console) {#in-the-console} or [with the CLI](/kei/policies/write-a-policy-with-the-cli) {#with-the-cli}.
2. [Check them](/kei/policies/check-a-policy) {#check-it-worked}: one command is denied, one is allowed.
3. [Preview the sync](/kei/policies/preview-a-policy-sync) {#sync-it-to-your-coding-agents}, then apply it to your coding agents.

## Best practices

- Start with groups as sources. Add `harness:` only when a rule needs to differ by coding agent.
- Write broad allows and narrow denies. A deny is the way to make an exception to an allow.
- Run `kei policy test` before you sync.

## Learn more

See [Limit what an agent can run](/kei/policies/govern-harness-commands), [Test before you sync](/kei/policies/test-before-you-sync), [How Kei decides](/kei/reference/how-kei-decides), [Policy file syntax](/kei/reference/policy-file-syntax), and [How policies render into coding agents](/kei/reference/harness-rendering).
