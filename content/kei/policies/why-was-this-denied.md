---
title: Why was this denied?
description: "Find out why Kei denied a tool call or command, using the audit log and kei policy test."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 20
---

# Why was this denied?

When a tool call or command is denied, you can investigate the reason using Kei's audit logs and the `kei policy test` command.

## Find the reason

- [Find the denial in the audit log](/kei/policies/find-a-denial-in-the-audit-log) {#check-the-audit-log}: the policy that decided, and the ones it outranked
- [Test the decision with the CLI](/kei/policies/test-a-policy-decision) {#test-with-the-cli}: verify a denial without making the actual call
- [Common reasons for denials](/kei/policies/common-denial-reasons) {#common-reasons-for-denials}: match your symptom to a cause
- [Fix a denied call in Pi](/kei/policies/fix-a-denied-call-in-pi): `no_matching_policy`, `unsupported_shell_syntax` and `preflight_required`

## What to do next

- If you need access, see [Ask for access](/kei/policies/ask-for-access).
- If you are an admin and the denial is unexpected, review the matching policies in the console or with `kei policy list`. See [How Kei decides](/kei/reference/how-kei-decides) for the precedence model.
- If the denial is from a disabled policy, the admin can enable it in the console.

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Ask for access](/kei/policies/ask-for-access) — request access to a workspace or capability
- [Test before you sync](/kei/policies/test-before-you-sync) — validate policies before syncing
- [Read the audit log](/kei/audit/logs) — reviewing audit events
