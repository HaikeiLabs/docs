---
title: Fix sign-in problems
description: "Fix kei login when it fails on a phone or a remote machine, and see what to do when a prompt asks for a runtime token."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 12
nav_parent: kei/get-started/troubleshooting
---

# Fix sign-in problems

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). For the error text the CLI prints, see [CLI sign-in errors](/kei/reference/cli#sign-in-troubleshooting).

## Sign-in on a phone fails with "invalid OAuth state" {#invalid-oauth-state}

The sign-in left one browser context and came back in another, so the state cookie was missing. A provider app, in-app browser, private mode, tracking prevention, reload or second tab can cause it.

1. Close all Haikei tabs, then open the sign-in page in one normal tab of the phone's default browser.
2. Finish the provider screens in that tab without going back or reloading. Decline the provider app prompt if one appears.
3. Open the CLI activation link in the same tab.

## Sign-in still fails

On a remote machine, `kei login --no-browser` prints a URL and a code to approve on any device. If sign-in keeps failing, report it without a transcript:

```sh
kei feedback --description "Sign-in on a phone fails with invalid OAuth state"
```

## You are asked for a "Runtime installation token" {#runtime-token}

You are following the older manual setup. Stop it with Ctrl+C, then run `kei login` and `kei connect`, which never show you the token.

For a server or container, create the installation in the console under **Agents → Add Agent**. It shows the credential once; put it in your secret manager. See [Keep the runtime credential safe](/kei/runtime/runtime-credential).

> **Warning:** Never paste a runtime token into a chat prompt, source control, or a command argument that appears in shell history.
