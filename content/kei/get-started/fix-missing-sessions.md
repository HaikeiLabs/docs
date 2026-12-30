---
title: Fix missing sessions
description: "Find out why agent sessions do not appear in the Kei console, with kei doctor and the runtime logs."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 23
nav_parent: kei/get-started/fix-runtime-status
---

# Fix missing sessions

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). If the installation itself shows **Unknown**, start with [Fix runtime status](/kei/get-started/fix-runtime-status).

## Sessions do not appear in the console {#sessions-do-not-appear}

The machine is connected, but `kei doctor` reports `WARN` for the heartbeat with `no heartbeat time recorded`. Active sessions need a working heartbeat and hooks.

```sh
kei doctor
kei runtime service status
```

## Read the runtime logs

Read `kei-runtime.log` and `kei-proxy-serve.log` in your Logs directory:

- **`401`:** the installation credential is not accepted. Run `kei login`, then `kei bot status --installation <installation-id>`.
- **`kei runtime heartbeat` is refused:** another `kei-proxy` process owns the runtime state directory. Run only one. `kei-proxy serve` already reports heartbeats.
- **`flush returned status 400`:** the audit collector could not upload its records, and its spool keeps growing.

Restart the coding agent session afterward. Sessions appear once the heartbeat and hook checks show `PASS`. Then [see what a session did](/kei/audit/agent-sessions).
