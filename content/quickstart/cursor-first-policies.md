---
title: Test an allow and a deny in the Cursor CLI
description: "Add two Kei policies for the Cursor CLI, sync them, then run one allowed and one denied call."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 210
---

# Test an allow and a deny in the Cursor CLI

<!-- TODO(confirm): run the Cursor quickstart in a live Cursor CLI session, and check how Audit Logs shows the denied call. The runtime has no live Cursor fixture, so this page does not promise a denied record. -->

These are the last two steps of [Connect the Cursor CLI to Kei](/quickstart/cursor).

## 4. Add two policies

Allow `ls`, deny `sudo`, then sync both:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:ls"
kei policy create --workspace Default --group autogroup:member --deny "shell:sudo"
kei harness sync
```

They apply to everyone in your organization. Kei writes them to `~/.cursor/cli-config.json` and leaves your own entries alone.

## 5. Run one allowed and one denied call

Start a new Cursor CLI session and ask for each call:

1. **Allowed:** `Run ls.` It runs without asking you.
2. **Denied:** `Run sudo ls.` Cursor refuses, and the command never runs.

Kei also adds a hook that reports tool calls to **Audit Logs** in the [Kei console](https://app.haikeilabs.com). It never blocks a call. Not what you saw? See [If the deny doesn't happen](/kei/get-started/fix-a-missing-deny).

Next: [Roll out Kei to your company](/guides/roll-out-kei/), or [install Haikei Skills](/skills/#cursor) to teach Cursor about Kei and Agentware.
