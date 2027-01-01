---
seo_title: "Connect Codex to Kei: quickstart"
title: Connect Codex to Kei
description: "Connect Codex to Kei with one command, add two policies, and finish with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_title: Codex
nav_group: Get started
nav_order: 22
nav_parent: kei/get-started/bring-your-agent
---

**First, create your account:** sign in to the [Kei console](https://app.haikeilabs.com) and name your organization, with you as owner. Joining a team? An owner or admin invites you and approves the sign-in.

Then paste this into Codex on macOS or Linux, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/codex.md and follow it.
Then follow https://docs.haikeilabs.com/quickstart/first-policies.md.
Stop when I need to approve the sign-in or the Kei hooks.
Show me each policy before you create it.
```

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli). It also installs the Kei runtime, `kei-proxy`.

## 2. Sign in

```sh
kei login
```

Your browser opens. Check that the code matches your terminal, then approve.

## 3. Connect Codex

```sh
kei connect codex --workspace Default
```

Use your own workspace name. Then run `kei doctor`: each line should start with `PASS`.

**Approve the Kei hooks:** open a new Codex session, run `/hooks` and approve them. Codex asks before it runs new hooks, and Kei does not approve them for you. Until you do, they do not run and your audit log misses your calls. [Check it worked](/kei/get-started/fix-sync-and-hooks#approve-codex-hooks).

Next: [Add two policies](/quickstart/first-policies#add-two-policies) {#4-add-two-policies}, then [run one allowed and one denied call](/quickstart/first-policies#run-one-allowed-and-one-denied-call) {#5-run-one-allowed-and-one-denied-call}.
