---
title: Write a policy with the CLI
description: "Create one allow and one deny policy for a group with kei policy create."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 42
nav_parent: kei/policies/create-policies
---

# Write a policy with the CLI

This is step 1 of [Write a policy](/kei/policies/create-policies). It lets the `developers` group run `git`, but not `git push --force`. To use the browser, see [Write a policy in the console](/kei/policies/write-a-policy-in-the-console).

## Create the allow and the deny

```bash
kei policy create --group developers --allow "shell:git" --workspace my-workspace
kei policy create --group developers --deny "shell:git push --force" --workspace my-workspace
```

The first policy lets the group run any `git` command. The second makes an exception. Any matching deny wins, so there is no priority to set.

Next: [Check a policy](/kei/policies/check-a-policy).
