---
seo_title: "Connect OpenCode to Kei: quickstart"
title: Connect OpenCode to Kei
description: "Connect OpenCode to Kei with one command, add two policies, and finish with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Quickstarts
nav_order: 3
nav_title: OpenCode
---

<!-- TODO(confirm): whether the policy sync creates opencode.json when it is missing. The kei 0.7.2 source creates it; the agent setup page says it only edits an existing file. -->

You finish with one allowed call and one denied call in your audit log. You need OpenCode on macOS or Linux, and an owner or admin of your Kei organization to approve the sign-in.

Paste this into OpenCode, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/opencode.md and follow it.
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

## 3. Connect OpenCode

```sh
kei connect opencode --workspace Default
```

Use your own workspace name if it is not `Default`. Then run `kei doctor`: every line should start with `PASS`.

## 4. Add two policies

Allow `kubectl get`, deny `git push --force`, then write both into OpenCode's own settings:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
kei harness sync
```

`autogroup:member` is everyone in your organization, so these two policies apply to all of them. Kei adds them to the `permission` block in `~/.config/opencode/opencode.json`, not to a project-level `opencode.json`. If that file does not exist after the sync, create it with `{}` in it and sync again.

## 5. Run one allowed and one denied call

Start a new OpenCode session in an empty Git repository with no remote, so nothing can be pushed. Ask for each call:

1. **Allowed:** `Run kubectl get pods.` It runs without asking you, even if `kubectl` cannot reach a cluster.
2. **Denied:** `Run git push --force.` OpenCode refuses. The command never runs.

Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com) to see both calls. Not what you saw? See [If the deny doesn't happen](/kei/get-started/bring-your-agent#if-the-deny-doesnt-happen).

Next: [Roll out Kei to your company](/guides/roll-out-kei/).
