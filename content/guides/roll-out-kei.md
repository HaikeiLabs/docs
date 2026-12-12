---
title: Roll out Kei to your company
description: "Four steps to put guardrails on every coding agent in your company: sync Google Groups, set policies by group, have users install, watch the audit log."
type: read-and-use
product: kei
section: guides
---

Do these four steps in order. You need to be an owner or admin of your Kei organization. Connect [your own coding agent](/kei/get-started/bring-your-agent) first, so you have seen one allow and one deny.

## 1. Sync Google Groups

Bring in the groups you already have, with the people in them. Nobody gets access until they accept their invitation.

Go to [Sync Google Groups](/kei/connect-your-harness/sync-google-groups). On Microsoft Entra, [sync a security group](/kei/connect-your-harness/directory-sync) instead.

## 2. Set policies by group

Decide what each group's coding agents may run. Start with a few denies that apply to everyone, such as `git push --force`, then allow what each group needs. A deny always wins.

Go to [Create policies](/kei/policies/create-policies), then [test them before you sync](/kei/policies/test-before-you-sync).

## 3. Have users install

Start with one small group. Invite people, send them one prompt, and approve each sign-in.

Go to [Have users install](/kei/get-started/have-users-install), and read its warning first.

## 4. Watch the audit log

Look at what was allowed and denied in the first days. A denied call that people need means a policy to change.

Go to [Audit logs](/kei/audit/logs).
