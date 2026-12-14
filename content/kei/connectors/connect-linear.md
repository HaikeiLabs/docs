---
title: Connect Linear
description: "Register a Linear OAuth application and connect the shared Linear account your workspace uses."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 14
---

# Connect Linear

These steps set up the account for a Linear connector. To add the connector first, see [Connect a data source](/kei/connectors/connectors).

Kei-managed Linear connectors use a shared Linear account. Before connecting, create a Linear OAuth application in **Settings → API → OAuth applications → New** and set its callback URL to `https://app.haikeilabs.com/auth/linear-callback`. This URL is a redirect target; opening it directly without an OAuth response shows “missing code or state,” which is expected.

In the Kei console, open the Linear connector and choose **Connect shared account**. Sign in to Linear and authorize the app using the account the workspace should use. Contact your Kei administrator if the connector is not configured for OAuth yet.
