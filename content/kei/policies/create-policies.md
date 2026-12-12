---
title: Write a policy
description: "Write an allow and a deny policy in the Kei console or with the kei CLI, test both, and sync them to your coding agents."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 2
---

# Write a policy

A policy says who may do what, and whether it is allowed or denied. Kei does not create policies for you. This page writes one allow and one deny: the `developers` group may run `git`, but not `git push --force`.

## Before you start

- You have the owner or admin role in the organization.
- You are signed in to the [Kei console](https://app.haikeilabs.com), or have the [kei CLI](/kei/get-started/install-the-cli) installed and have run `kei login`.
- You know which [workspace](/kei/workspaces) the policy belongs to, and the [group](/kei/policies/groups-and-autogroups) it applies to.

## Write it in the console {#in-the-console}

1. Open **Policies** and select **Create agent command policy**.
2. Set **Who** to a group name, such as `developers`.
3. Set **What** to `shell:git` and **Effect** to **Allow**.
4. Click **Save**.
5. Do the same again with **What** set to `shell:git push --force` and **Effect** set to **Deny**.

The **Who** field offers Group, Member, and Admin sources:

![Create policy form with engineering selected and the Group, Member, and Admin source choices open](/assets/images/policy-docs/create-policy-who.png)

## Or write it with the CLI {#with-the-cli}

```bash
kei policy create --group developers --allow "shell:git" --workspace my-workspace
kei policy create --group developers --deny "shell:git push --force" --workspace my-workspace
```

The first policy lets the group run any `git` command. The second makes an exception. Any matching deny wins, so there is no priority to set.

## Check it worked

Test the command that should be denied, then one that should be allowed:

```bash
kei policy test --as group:developers "shell:git push --force" --workspace my-workspace
kei policy test --as group:developers "shell:git log" --workspace my-workspace
```

The first prints `Decision: deny` and the second `Decision: permit`. Each also prints a `Deciding rule:` line that names the policy.

The **Policies** page lists both:

![Policies page showing seven example policies for engineering, support, and finance with permit and deny effects](/assets/images/policy-docs/policy-list.png)

## Sync it to your coding agents

Preview what Kei will write to each coding agent, then apply it:

```bash
kei harness sync --dry-run
kei harness sync
```

## Best practices

- Start with groups as sources. Add `harness:` only when a rule needs to differ by coding agent.
- Write broad allows and narrow denies. A deny is the way to make an exception to an allow.
- Run `kei policy test` before you sync.

## Learn more

- [Limit what an agent can run](/kei/policies/govern-harness-commands): shell, skill, and path policies
- [Test before you sync](/kei/policies/test-before-you-sync): check a change before it reaches anyone
- [How Kei decides](/kei/reference/how-kei-decides): what happens when several policies match
- [Policy file syntax](/kei/reference/policy-file-syntax): every source and target pattern
- [How policies render into coding agents](/kei/reference/harness-rendering): what each agent's settings look like
