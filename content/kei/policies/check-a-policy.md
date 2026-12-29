---
title: Check a policy
description: "Test that new Kei policies deny and allow what you expect, and find them in the policies list."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 43
nav_parent: kei/policies/create-policies
---

# Check a policy

This is step 2 of [Write a policy](/kei/policies/create-policies). It uses its two policies for the `developers` group: allow `git`, deny `git push --force`.

Test the command that should be denied, then one that should be allowed:

```bash
kei policy test --as group:developers "shell:git push --force" --workspace my-workspace
kei policy test --as group:developers "shell:git log" --workspace my-workspace
```

The first prints `Decision: deny` and the second `Decision: permit`. Each also prints a `Deciding rule:` line that names the policy.

The **Policies** page lists both:

![Policies page showing seven example policies for engineering, support, and finance with permit and deny effects](/assets/images/policy-docs/policy-list.png)

Next: [Preview the sync to your coding agents](/kei/policies/preview-a-policy-sync).
