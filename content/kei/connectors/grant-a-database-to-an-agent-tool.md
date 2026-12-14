---
title: Grant a database to an agent tool
description: "Let an agent tool such as sql_query receive a database credential by naming the connector on its Kei policy."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 65
---

# Grant a database to an agent tool

This is step 5 of [Set up a database connector](/kei/connectors/database-connectors), for an agent that queries through its own tool. To use the terminal, see [Grant it with the CLI](/kei/connectors/grant-a-database-tool-with-the-cli).

If the agent runs the SQL from its own tool, such as `sql_query`, rather than a tool bound to the connector, grant that tool and name the connector. The runtime releases the DSN only to an allow that names this connector.

In the console, open **Policies** and choose **New policy**. Set **What** to **Tool call**, **Who** to **Group** and the group, and **Tool call** to the agent tool. A **Connector** picker then lists the workspace's connectors. Choose the database connector. When the workspace has only one connector, it is already selected. If you leave it at **No connector**, the form warns that the tool will not receive connector credentials.

![New policy form granting the sql_query tool call to the analysts group, with analytics-ro chosen in the Connector picker](/assets/images/connector-setup/database-grant-connector-picker.png)
