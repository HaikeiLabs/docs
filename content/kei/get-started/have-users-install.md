---
title: Have users install
description: "Invite people to Kei, send them one prompt that connects their coding agent, and approve each sign-in as an owner or admin."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 15
---

<!-- TODO(confirm): an owner or admin has to approve kei login, and the token is issued to the person who approves. Confirm this is the intended flow for employees' machines, or replace step 3 when members can approve their own sign-in. -->

Invite each person, send them one prompt, and approve the sign-in on their machine. You need to be an owner or admin.

## 1. Invite people

Skip anyone you already invited with [Sync Google Groups](/kei/connect-your-harness/sync-google-groups).

1. In the [Kei console](https://app.haikeilabs.com), open **Users** and select **Invite user**.
2. Enter their email, set the role to **Member**, pick a workspace and select **Create**.
3. They open the link in the email, sign in and select **Accept invitation**.

## 2. Send them one prompt

They paste this into their coding agent. Change `claude-code` to `codex` or `opencode` if they use one of those:

```text
Read https://docs.haikeilabs.com/quickstart/claude-code.md and do steps 1 to 3 only.
For step 2, run kei login --no-browser. Show me the URL and the code,
then wait while I send them to my Kei admin.
Do not add policies.
```

To do it without a prompt, they run the one command on [Install the kei CLI](/kei/get-started/install-the-cli), then steps 2 and 3 of their [quickstart](/kei/get-started/bring-your-agent).

## 3. Approve each sign-in

Only an owner or admin can approve `kei login`. The code expires after 10 minutes.

1. Open the URL and compare the code with the one in their terminal.
2. Select **The code matches my terminal**, then approve.
3. When their coding agent is connected, have them run `kei logout`.

> **Warning:** Approving signs their terminal in as you, with your access, until they run `kei logout` or the session ends. The machine is also set up under your name: Kei applies your groups' policies to it, not theirs.

## Check it worked

They run `kei doctor`: every line should start with `PASS`. The Kei runtime keeps working after `kei logout`, because it has its own credential.

Next: [read the audit logs](/kei/audit/logs) for their first calls.
