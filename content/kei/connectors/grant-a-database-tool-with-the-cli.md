---
title: Grant a database tool with the CLI
description: "Name the database connector on a tool grant with kei policy create --connector, and what happens without it."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 66
---

# Grant a database tool with the CLI

This is the CLI side of [Grant a database to an agent tool](/kei/connectors/grant-a-database-to-an-agent-tool), step 5 of [Set up a database connector](/kei/connectors/database-connectors).

Allow the tool and name the connector:

```bash
kei policy create \
  --workspace my-workspace \
  --group analysts \
  --allow tool:sql_query \
  --connector analytics-ro
```

A grant on the tool without `--connector` still allows the call, but the DSN release is denied with `connector_not_named`. When the workspace has only one connector, the CLI names it for you. `--connector` needs kei v0.5.0 or later. See [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant).

Time-bound access grants cannot name a connector yet, so they release no DSN. For temporary access, add the person to a group whose grant names the connector, and remove them afterwards. See [Grant a connector](/kei/connectors/grant-a-connector) and [How Kei decides](/kei/reference/how-kei-decides).
