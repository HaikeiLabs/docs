---
title: Check a database connector
description: "Sync a database credential to your Kei runtime and check that the connector shows as Connected."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 62
---

# Check a database connector

This finishes step 4 of [Set up a database connector](/kei/connectors/database-connectors). You can also [check with the CLI](/kei/connectors/check-a-database-with-the-cli).

The connector starts as `pending`. On the runtime, run credential sync with the same `KEI_RUNTIME_STATE_DIR` as `kei-proxy serve`:

```sh
kei-proxy credential sync | jq '.external_refs'
```

After the next heartbeat, the connector shows as **Connected** on the **Connectors** page. Open it to see **Secret delivery**: whether the `dsn` is set, its generation (it goes up by one each time the DSN is replaced), and when it was last delivered to a runtime. The value itself is never shown.

![Connector details for analytics-ro showing Connected, and Secret delivery with the dsn set at generation 2 and its delivery time](/assets/images/connector-setup/database-connector-list.png)

If it stays `pending`, see [Troubleshooting](/kei/runtime/secret-manager#troubleshooting) for your secret manager.

Next: [Grant query.run to a group](/kei/connectors/grant-a-database).
