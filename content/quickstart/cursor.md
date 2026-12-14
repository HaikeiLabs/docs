---
seo_title: "Connect the Cursor CLI to Kei: quickstart"
title: Connect the Cursor CLI to Kei
description: "Connect the Cursor CLI to Kei with one command, add two policies, and finish with one allowed and one denied call."
type: read-and-use
product: kei
nav_title: Cursor CLI
nav_group: Get started
nav_order: 8
---

You finish with one allowed and one denied call. You need the Cursor CLI, not the desktop app, on macOS or Linux, and a Kei owner or admin to approve the sign-in.

Paste this into the Cursor CLI, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/cursor.md and follow it.
Then follow https://docs.haikeilabs.com/quickstart/cursor-first-policies.md.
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

## 3. Connect the Cursor CLI

```sh
kei connect cursor --workspace Default
```

Use your own workspace name if it is not `Default`. Then run `kei doctor`: every line should start with `PASS`.

Cursor enforces [one-word commands](/kei/connect-your-harness/connect-cursor-cli) only. `shell:kubectl get` stops the sync.

Next: [Add two policies](/quickstart/cursor-first-policies#4-add-two-policies), then [run one allowed and one denied call](/quickstart/cursor-first-policies#5-run-one-allowed-and-one-denied-call).
