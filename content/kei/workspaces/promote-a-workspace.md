---
title: Promote a tested workspace
description: "Read the audit records of a Kei test workspace, recreate its setup in the real workspace, then clean up."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 14
nav_parent: kei/workspaces
---

# Promote a tested workspace

This page finishes the test in [Set up a workspace](/kei/workspaces). First [make one allowed and one denied call](/kei/workspaces/test-a-new-workspace) in the test workspace.

## 3. Read the audit records {#read-the-audit-records}

Every decision is recorded. Open **Audit Logs** in the console and filter to the test workspace. You should see one allow record and one deny record for the test agent, each with the invoking subject, the tool, the decision, and the policy that matched. A denial carries a reason code and a hint.

The console shows the recent window; the durable archive lives in the configured S3 bucket. See [Read the audit log](/kei/audit/logs).

## 4. Promote the setup to the real workspace {#promote-the-setup}

Promote by recreating the same setup in the real workspace, not by moving the test workspace. Groups, policies, and connectors do not carry over between workspaces.

1. Create the real workspace and switch to it.
2. Re-create the groups and their members.
3. Re-create the policies by hand, starting from the ones you tested. `kei policy list --workspace payments-team-test` prints them.
4. Re-create the connectors and connect the accounts your team uses.
5. Create a runtime installation in the real workspace and issue its credential there.
6. Connect the coding agent with `--workspace <real-workspace>`.
7. Re-run the allow and deny checks in the real workspace before you hand it to the team.

## 5. Clean up the test workspace {#clean-up-the-test-workspace}

Delete the policies, groups, and connectors you created in the test workspace, then delete the workspace itself. The **Settings → Workspaces** tab has a **Manage** button with **Delete workspace**. The default workspace cannot be deleted.
