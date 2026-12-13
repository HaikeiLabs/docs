---
title: Connect an account to a connector
description: "Connect a shared or per-user account to a connector from its setup screen in the Kei console."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 11
---

# Connect an account to a connector

This is step 2 of [Connect a data source](/kei/connectors/connectors): the connector exists, and now it needs an account.

Open the new connector. This setup screen shows the account model and current connection status, then continues to tool review. For a shared OAuth connector, start account consent from **Data Connections → Connect OAuth** (or **Reconnect OAuth** if consent has expired); for other credential types, follow the configured tenant credential-store process. Never enter secret values in documentation or screenshots.

![Connector Connect step with its status and the next-step button](/assets/images/connector-setup/connector-connect.png)

## Per-user connection {#per-user-connection}

Each agent user can sign in from their agent or use the kei CLI. Both entry points open the same sign-in page for the connector. Which entry point is available depends on the agent; follow that agent's setup guide for its sign-in steps.

Next: [Approve connector tools](/kei/connectors/approve-connector-tools).
