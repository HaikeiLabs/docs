---
title: Keep your runtime online
description: "Check, install or remove the Kei runtime service, which sends heartbeats even when no coding agent is running."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 24
nav_parent: kei/connect-your-harness/check-your-connection
---

# Keep your runtime online

`kei connect`, in [Set up your coding agent](/kei/connect-your-harness/harness-setup), installs the Kei runtime service. It sends heartbeats continuously after you log in, even when no coding agent is running.

## Manage the service

```sh
kei runtime service install
kei runtime service status
kei runtime service uninstall
```

- **macOS:** it runs as the `com.haikeilabs.kei-runtime` LaunchAgent. Logs are at `~/Library/Logs/kei-runtime.log`.
- **Linux:** it runs as a `systemd --user` unit.

The service uses the `RUNTIME` token in `~/.config/kei.yaml`. It does not use your `kei login` CLI token.

## If it is not connected

- **Unknown:** the service is not running or its heartbeat is stale. Check it with `kei runtime service status`.
- **Pending:** the installation has not sent its first heartbeat yet. Pending is a runtime status, not an approval step.

To see these in the console, read [Connected, unknown and last activity](/kei/connect-your-harness/runtime-status-in-the-console).
