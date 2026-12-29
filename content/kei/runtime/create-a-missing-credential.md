---
title: Create a missing runtime credential
description: "Fix a Kei runtime installation that shows pending and not configured, and read its heartbeat status."
type: read-and-use
product: kei
nav_group: Runtime
nav_order: 42
nav_parent: kei/runtime/tenant-runtime
---

# Create a missing runtime credential

Use this page when an installation of the [Tenant-side connector runtime](/kei/runtime/tenant-runtime) has no credential, or shows as offline.

## Create the credential

An installation showing **pending · unverified** with RUNTIME CREDENTIAL **Not configured** means the credential was never created (the reveal was lost — it is shown only at creation — or the creation step failed). Recover by creating a credential for the existing installation — do not recreate under the same name (that returns `409`). Either:

- Open the installation card's **Create credential** action.
- Or from the CLI: `kei bot credential --installation INSTALLATION_ID --workspace <name|id>`.

To recreate with a different name, delete the old installation first with `kei bot delete --installation INSTALLATION_ID --yes`.

## Heartbeats and offline status

`kei-proxy runtime bootstrap` verifies the installation and sends its first heartbeat. `kei-proxy runtime heartbeat --interval 1m` keeps liveness current while the bot or agent is running. The Runtime installations card shows connectivity as connected, unknown, never seen, or suspended, based on the audit-log aggregator's derived state. Heartbeat status is operational metadata, not a policy decision. Use the card's **Logs** action to inspect lifecycle, connectivity, decision, and event records.
