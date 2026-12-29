---
title: Start the runtime daemon
description: "Step 2 of the local runtime setup: choose a socket path, give kei-proxy its environment from your secret manager, and start kei-proxy serve."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 22
nav_parent: agentware/build/runtime-setup
---

This is step 2 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup). Choose a short, user-writable socket path and configure it in the environment of `kei-proxy` and the agent. macOS limits Unix socket paths to 104 bytes; keep the full path comfortably below that limit. The SDK reads `KEI_RUNTIME_SOCKET_PATH` from its process environment and otherwise uses `/run/kei-proxy/runtime.sock`.

For example, set the socket path in the shell that starts the daemon and agent:

```sh
export KEI_RUNTIME_SOCKET_PATH="$HOME/.kei/runtime.sock"
```

`kei-proxy serve` reads its settings only from the environment, not from `~/.config/kei.yaml`, so it needs `KEI_RUNTIME_TOKEN` and `KEI_RUNTIME_CONTROL_PLANE_URL` from your secret manager too. Never put the token in the command line, shell history, this guide, or agent source.

Start the daemon with the secret manager supplying those environment variables:

```sh
kei-proxy serve
```

Next: [check readiness and bind the installation](/agentware/build/check-runtime-readiness).
