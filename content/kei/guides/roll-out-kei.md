---
title: Roll out Kei to your company
description: "Four steps to apply policies to every coding agent in your company: sync directory groups, set policies by group, have users install, watch the audit log."
type: read-and-use
product: kei
nav_group: Guides
---

You need to be a Kei owner or admin. Connect [your own coding agent](/kei/get-started/bring-your-agent) first, then do these steps in order.

## 1. Sync directory groups

Use [Sync Google Groups](/kei/connect-your-harness/sync-google-groups) to bring in selected groups and people. New people do not get access until they accept their invitation.

For Microsoft Entra, [preview a security group](/kei/connect-your-harness/directory-sync). Entra directory sync is in beta and report-only in production; it does not create users or group memberships.

## 2. Set policies by group

Start with a few denies for everyone, such as `git push --force`, then allow what each group needs. A deny always wins.

[Write a policy](/kei/policies/create-policies) for each group, then [test them before you sync](/kei/policies/test-before-you-sync).

## 3. Have users install

Start with one small group. Invite people, send them one prompt, and approve each sign-in.

Go to [Have users install](/kei/get-started/have-users-install), and read its warning first.

## 4. Watch the audit log

Check what was denied in the first days: [read the audit log](/kei/audit/logs). If people need a denied call, change the policy.
