---
title: Database denial codes
description: "The reason codes a Kei runtime returns when it does not release a database credential, and what to fix."
type: reference
product: kei
nav_group: Connect data
nav_order: 71
---

# Database denial codes

When the runtime does not release the credential of a connector from [Set up a database connector](/kei/connectors/database-connectors), the response carries one of these codes.

| Denial reason code | What it means |
| --- | --- |
| `credential_unavailable` | The runtime could not read the secret: credential sync has not found it yet, the runtime lacks read permission, or the name is wrong. |
| `connector_not_named` | The allow that permitted the call names no connector, or names a different one. Grant the tool with `--connector`, or pick the connector in the console's **Connector** picker. |
| `account_model_not_supported` | The connector is not shared. Database connectors are shared only. |
| `credential_source_not_supported` | The request was not tied to a registered connector tool, or this runtime release cannot release tenant-stored credentials. |

For `connector_not_named`, see [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant). For every other denial, see [Why was this denied?](/kei/policies/why-was-this-denied).
