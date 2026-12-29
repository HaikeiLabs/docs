---
title: Write a group policy
description: "Layer an allow and its exceptions for a Kei group, create the policy with the CLI, and test it."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Roll out to your organization
nav_order: 63
nav_parent: kei/policies/groups-and-autogroups
---

# Write a group policy

These are steps 3 and 4 of [Set policies by group](/kei/policies/groups-and-autogroups).

Write the broad rule as an allow and the exceptions as denies. There is no priority to choose:

| Layer | Example |
| ----- | ------- |
| Baseline allow | `shell:git` allow for `autogroup:member` |
| Group allow | `shell:git log` allow for `group:junior-devs` |
| Deny | `shell:git push --force` deny for `autogroup:member` |

## Create one with the CLI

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
