---
seo_title: "Connect Codex to Kei: quickstart"
title: Connect Codex to Kei
description: "Connect Codex to Kei with one command, add two policies, and finish with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Quickstarts
nav_order: 2
nav_title: Codex
---

You finish with one allowed call and one denied call in your audit log. You need Codex on macOS or Linux, and an owner or admin of your Kei organization to approve the sign-in.

Paste this into Codex, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/codex.md and follow it.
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

## 3. Connect Codex

```sh
kei connect codex --workspace Default
```

Use your own workspace name if it is not `Default`. Then run `kei doctor`: every line should start with `PASS`.

## 4. Add two policies

Allow `kubectl get`, deny `git push --force`, then write both into Codex's own settings:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
kei harness sync
```

`autogroup:member` is everyone in your organization, so these two policies apply to all of them. Kei writes them to `~/.codex/rules/kei.rules`, with the deny as `forbidden`.

## 5. Run one allowed and one denied call

Start a new Codex session in an empty Git repository with no remote, so nothing can be pushed. Ask for each call:

1. **Allowed:** `Run kubectl get pods.` It runs without asking you, even if `kubectl` cannot reach a cluster.
2. **Denied:** `Run git push --force.` Codex reports that its rules forbid the command. The command never runs.

Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com) to see both calls. Not what you saw? See [If the deny doesn't happen](/kei/get-started/bring-your-agent#if-the-deny-doesnt-happen).

Next: [Roll out Kei to your company](/guides/roll-out-kei/).
