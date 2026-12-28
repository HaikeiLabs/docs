---
title: Check runtime readiness and bind
description: "Step 3 of the local runtime setup: check kei-proxy readiness over its socket, confirm the first heartbeat, and bind the installation."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 23
nav_parent: agentware/build/runtime-setup
---

This is step 3 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup), after you [start the runtime daemon](/agentware/build/start-the-runtime-daemon). `kei-proxy serve` keeps the runtime heartbeat running itself. Check readiness through the Unix socket from another terminal:

```sh
curl --unix-socket "$KEI_RUNTIME_SOCKET_PATH" http://localhost/readyz
```

`/readyz` returns success when the runtime has the required control-plane URL and runtime credential configured. Then confirm the control plane has received the first heartbeat:

```sh
kei bot status --installation INSTALLATION_ID
```

Verify that `last_heartbeat_at` is present, then bind the installation:

```sh
kei bot bind --installation INSTALLATION_ID
```

If installation or binding reports that organization, workspace, agent, or policy setup is missing, ask an organization owner or admin to resolve it in the Kei console.

Next: [register the agent and its tools](/agentware/build/register-an-sdk-agent).
