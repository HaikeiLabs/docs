---
seo_title: "Check runtime access to connector secrets"
title: Check that the runtime can read a connector secret
description: "Run kei-proxy credential sync, then confirm the connector moves from pending to connected."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 536
nav_title: Check a connector secret
---

# Check that the runtime can read a connector secret

These are steps 4 and 5 of [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

1. On the runtime, run credential sync. It needs `KEI_RUNTIME_TOKEN`, `KEI_RUNTIME_CONTROL_PLANE_URL`, `KEI_CREDENTIAL_SYNC_KEY_ID`, and `KEI_CREDENTIAL_SYNC_PRIVATE_KEY`, and must use the same `KEI_RUNTIME_STATE_DIR` as `kei-proxy serve` or `kei-proxy runtime heartbeat`:

   ```sh
   kei-proxy credential sync | jq '.external_refs'
   ```

   Sync lists the connector references for this runtime and checks that each one exists in the configured store. It reads nothing into its output: the JSON names connector IDs only, never a reference or a value.

   ```json
   {
     "listed": true,
     "resolved_connector_ids": ["5f0c2a1e-8d4b-4c7a-9b1e-2f6d3a4c5b7e"]
   }
   ```

   A connector under `unresolved_connector_ids` was not found or could not be read. See [Fix credential sync](/kei/runtime/fix-credential-sync).

2. The next runtime heartbeat reports each resolved connector, and Kei moves it from `pending` to `active`. Check from an admin workstation:

   ```sh
   kei connectors list --workspace my-workspace
   ```

   The connector's `STATE` column changes from `pending` to `connected`. `kei connectors list --json` shows the raw `status`, `active`.

Run `kei-proxy credential sync` again after you create a connector or change its reference. A connector whose secret is no longer found drops out of the resolved list on the next sync.
