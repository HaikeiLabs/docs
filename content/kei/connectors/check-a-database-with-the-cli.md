---
title: Check a database connector with the CLI
description: "List database connectors and read the delivery status of a connection string with the kei CLI."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 63
---

# Check a database connector with the CLI

These commands show what [Check a database connector](/kei/connectors/check-a-database-connector) shows in the console, for step 4 of [Set up a database connector](/kei/connectors/database-connectors).

List the connectors and their status:

```sh
kei connectors list --workspace my-workspace
```

Show the DSN's secret delivery status. `CONNECTOR_ID` is the connector's ID from `kei connectors list`. The status reads `not set` until the DSN has been delivered. This needs the kei CLI release after v0.4.0:

```sh
kei connectors get CONNECTOR_ID --workspace my-workspace
```

If it stays `pending`, see [Troubleshooting](/kei/runtime/secret-manager#troubleshooting) for your secret manager.
