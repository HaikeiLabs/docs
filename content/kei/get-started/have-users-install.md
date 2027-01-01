---
title: Have users install
description: "Invite people to Kei, send them one prompt that connects their coding agent, and approve each sign-in as an owner or admin."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 80
---

<!-- TODO(confirm): an owner or admin has to approve kei login, and the token is issued to the person who approves. Confirm this is the intended flow for employees' machines, or replace step 3 when members can approve their own sign-in. -->

For owners and admins. Skip step 1 for anyone you invited with [Sync Google Groups](/kei/connect-your-harness/sync-google-groups).

## 1. Invite people

1. In the [Kei console](https://app.haikeilabs.com), open **Users** and select **Invite user**.
2. Enter their email, choose **Member** and a workspace, then select **Create**.
3. They open the link in the email, sign in and select **Accept invitation**.

## 2. Send them one prompt

They paste this into Claude Code. For others, change `claude-code` to `codex` or `opencode`. In Codex, they also [approve the Kei hooks](/kei/get-started/fix-sync-and-hooks#approve-codex-hooks) themselves. Or they [install the kei CLI](/kei/get-started/install-the-cli) and follow their [quickstart](/kei/get-started/bring-your-agent).

```text
Read https://docs.haikeilabs.com/quickstart/claude-code.md and do steps 1 to 3 only.
For step 2, run kei login --no-browser. Show me the URL and the code,
then wait while I send them to my Kei admin.
Do not add policies.
```

## 3. Approve each sign-in

1. Open the URL within 10 minutes and compare the code with the one in their terminal.
2. Select **The code matches my terminal**, then approve. Only an owner or admin can.
3. When their coding agent is connected, have them run `kei logout`.

> **Warning:** Approving signs their terminal in as you until they run `kei logout` or the session ends. Kei also applies your groups' policies to the machine, not theirs.

## Check it worked

They run `kei doctor`: every line should start with `PASS`. The runtime keeps working after `kei logout`. Next: [read the audit logs](/kei/audit/logs).
