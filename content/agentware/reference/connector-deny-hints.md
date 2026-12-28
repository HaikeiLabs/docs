---
title: Connector deny reason codes
description: "Every reason_code a kei-proxy deny returns for a connector, its credential or its OAuth connection, with the hint that says what to fix."
type: reference
product: agentware
nav_group: Reference
nav_order: 41
nav_parent: agentware/reference/deny-hints
---

These are the connector and OAuth codes from [Deny reason codes and hints](/agentware/reference/deny-hints). The hint on each row is the text the response carries.

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

| Reason code | Hint |
|---|---|
| `agent_not_bound_to_connector` | Bind the agent to the connector on the console Connectors page (kei-cli has no bind command). |
| `credential_unavailable` | Connect the provider on the console Connectors page (or deliver the credential) so the runtime can resolve the connector credential. |
| `descriptor_invalid` | The connector metadata is invalid. Check the connector setup on the console Connectors page. |
| `enrollment_required` | Link the provider identity to a Kei user on the console Users page to enable connector access. |
| `insecure_transport` | OAuth credentials are only returned over TLS. Use HTTPS when connecting to the catalog. |
| `oauth_binding_mismatch` | The OAuth connection is bound to another scope. Reconnect the provider in the correct workspace on the console Connectors page. |
| `oauth_bridge_unavailable` | The OAuth bridge is unavailable. Check the bridge configuration and ensure the service is reachable. |
| `oauth_not_connected` | Connect the provider account on the console Connectors page to enable OAuth-based access. |
| `oauth_reconnect_required` | Reconnect the provider account on the console Connectors page; the connection needs to be refreshed. |
