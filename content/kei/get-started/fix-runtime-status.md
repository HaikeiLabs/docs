---
title: Fix runtime status
description: "Fix an installation that is not connected, health tiles that say Unavailable, and an agent or model that is not ready."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 20
---

# Fix runtime status

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). See also [missing sessions](/kei/get-started/fix-missing-sessions).

## An installation is not connected {#not-connected}

**Runtime heartbeat and audit health** shows one state for each installation:

- **Connected:** the runtime sent a heartbeat recently.
- **Unknown:** the runtime stopped sending heartbeats, for example because its container stopped. Restart it and confirm that `kei-proxy runtime heartbeat` is running. On a workstation, see [Keep your runtime online](/kei/connect-your-harness/keep-your-runtime-online).
- **Never seen:** no heartbeat has arrived yet. Finish `kei-proxy runtime bootstrap` on the host.
- **Suspended:** the installation is disabled or revoked.

## Health tiles show "Unavailable"

The fleet freshness, active-installation, and aggregator-lag tiles show **Unavailable** because those metrics are not yet published. **Runtime liveness metrics are unavailable** means the request for the panel itself failed.

## An agent or its model is not ready {#agent-and-model-readiness}

**Agent and model: N ready** counts agents that have finished initialization and have their default policies. Only ready agents can authorize calls or resolve a model profile. If one is not counted, reconcile it and confirm it has an active [model profile](/kei/runtime/model-profiles). The profile reaches the runtime through `kei-proxy`; the agent does not hold provider keys.

After the first heartbeat, the runtime also checks the model profile against its provider. A connected runtime can still have an unreachable provider, a rejected credential, a rate limit, or an unexpected response. The Connect step shows the result. If it is not ready, check the provider credential in your secret store and the installation logs.
