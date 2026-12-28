---
title: Fix a denied call in Pi
description: "Update kei, kei-proxy and the Pi adapter when Pi reports no_matching_policy or preflight_required."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 43
nav_parent: kei/policies/why-was-this-denied
---

# Fix a denied call in Pi

These denial codes come up in Pi. For every other denial, see [Why was this denied?](/kei/policies/why-was-this-denied)

## `no_matching_policy` on a built-in tool {#no-matching-policy}

The runtime returns an `unmatched` decision so Pi defers to its own native decision. To get that behavior:

1. Run `kei upgrade`. You need `kei` 0.2.16 or later, with `kei-proxy` 0.3.7 or later.
2. Restart the `kei-proxy serve` daemon so it uses the new binary. On macOS, if the daemon was installed with launchd, restart it with `launchctl kickstart -k gui/$(id -u)/com.haikeilabs.kei-proxy-serve`; otherwise restart `kei-proxy serve`.
3. [Update the Pi adapter](/kei/connect-your-harness/harness-setup#pi).
4. Restart Pi or run `/reload`. A Pi session started before the extension update still has the old extension.

## Joined commands {#joined-commands}

With `kei-proxy` 0.4.0 or later, commands joined with `&&`, `||`, `;`, or `|`, such as `ls && whoami`, are checked one by one:

- If any of them is denied, the whole line is blocked with `policy_deny`.
- If none is denied but one matches no policy, the whole line defers to Pi.
- Syntax that Kei cannot check, such as `$(...)`, globs, and redirects to files, remains blocked with `unsupported_shell_syntax`.

## `preflight_required` {#preflight-required}

`preflight_required` no longer names a Pi built-in tool: it is a tool registered with a connector binding. A v2 connector operation requires complete-plan preflight, which the decision-only authorize endpoint cannot serve, so the call is denied. Register the tool so the active policy bundle lists it (`POST /v1/tools:register` on the runtime socket, or `kei harness sync --harness custom --manifest tools.json`), then wait for the next bundle refresh.
