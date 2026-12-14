---
title: Fix credential sync
description: "Fix a connector secret the Kei runtime cannot find or read, or a connector that stays pending after sync."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 537
---

# Fix credential sync

Use this page when a check in [Read connector secrets from your secret manager](/kei/runtime/secret-manager) fails.

`kei-proxy credential sync` never prints why a secret could not be read, so the error can't leak the reference. To narrow it down, try the same read with your cloud's own CLI while signed in as the runtime's identity.

| Symptom | Cause | Fix |
| --- | --- | --- |
| Connector in `unresolved_connector_ids`; the secret exists | The secret is in another region (AWS) or project (GCP), or the name is misspelled | AWS: put the secret in the runtime's default region. GCP: check the project in `projects/<project>/secrets/<secret>`. Then rerun sync. |
| Connector in `unresolved_connector_ids`; the name is right | The runtime's identity lacks read permission | Grant the permission for [AWS](/kei/runtime/grant-aws-secret-access), [Azure](/kei/runtime/grant-azure-secret-access) or [GCP](/kei/runtime/gcp-secret-manager#permissions), then rerun sync. |
| Every connector unresolved | `KEI_SECRETS_BACKEND` is unset, or names a different cloud than the secrets | Set `KEI_SECRETS_BACKEND` to the store the secrets are in. A runtime reads from one backend only. |
| Resolved in sync output, but the connector stays `pending` | The heartbeat runs with a different `KEI_RUNTIME_STATE_DIR`, or no heartbeat is running | Run sync with the same state directory as `kei-proxy serve` or `kei-proxy runtime heartbeat`, and confirm heartbeats are running. |

If sync prints an error or a warning, see [Credential sync messages](/kei/runtime/credential-sync-messages). For runtime startup and heartbeat problems, see [Troubleshoot setup](/kei/get-started/troubleshooting).
