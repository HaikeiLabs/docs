---
title: Write a policy in the console
description: "Create one allow and one deny policy for a group in the Kei console."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 41
nav_parent: kei/policies/create-policies
---

# Write a policy in the console

This is step 1 of [Write a policy](/kei/policies/create-policies). It lets the `developers` group run `git`, but not `git push --force`. To use the terminal, see [Write a policy with the CLI](/kei/policies/write-a-policy-with-the-cli).

## Create the allow and the deny

1. Open **Policies** and select **Create agent command policy**.
2. Set **Who** to a group name, such as `developers`.
3. Set **What** to `shell:git` and **Effect** to **Allow**.
4. Click **Save**.
5. Do the same again with **What** set to `shell:git push --force` and **Effect** set to **Deny**.

The **Who** field offers Group, Member, and Admin sources:

![Create policy form with engineering selected and the Group, Member, and Admin source choices open](/assets/images/policy-docs/create-policy-who.png)

Next: [Check a policy](/kei/policies/check-a-policy).
