---
seo_title: "Connect Claude Code to Kei: quickstart"
title: Connect Claude Code to Kei
description: "Connect Claude Code to Kei with one command, add two policies, and finish with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_title: Claude Code
nav_group: Get started
nav_order: 21
nav_parent: kei/get-started/bring-your-agent
---

You finish with one allowed call and one denied call in your audit log. You need Claude Code on macOS or Linux, and an owner or admin of your Kei organization to approve the sign-in.

**First, create your account.** Sign in to the [Kei console](https://app.haikeilabs.com) and name your organization. You are its owner, with a workspace called `Default`. Joining a team? Ask an owner for an invite.

Then paste this into Claude Code, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/claude-code.md and follow it.
Then follow https://docs.haikeilabs.com/quickstart/first-policies.md.
Stop when I need to approve the sign-in.
Show me each policy before you create it.
```

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli). It also installs the Kei runtime, `kei-proxy`.

## 2. Sign in

```sh
kei login
```

Your browser opens. Check that the code matches your terminal, then approve.

## 3. Connect Claude Code

```sh
kei connect claude-code --workspace Default
```

Use your own workspace name if it is not `Default`. Then run `kei doctor`: every line should start with `PASS`.

Next: [Add two policies](/quickstart/first-policies#add-two-policies) {#4-add-two-policies}, then [run one allowed and one denied call](/quickstart/first-policies#run-one-allowed-and-one-denied-call) {#5-run-one-allowed-and-one-denied-call}.
