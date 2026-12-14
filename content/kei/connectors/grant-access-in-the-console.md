---
title: Grant access in the console
description: "Create the workspace policy that lets a group use a new connector, from the connector setup flow in the Kei console."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 13
---

# Grant access in the console

This is the last step of [Connect a data source](/kei/connectors/connectors).

Continue to grant access. Kei opens **Policies** with the connector selected as the destination. If the workspace has no matching policy yet, the page may show **No policies yet**; this is expected and does not mean the connector failed. Create a workspace policy for the intended principal and connector capability/tool. Access is granted only when an applicable policy permits it.

![Policies page reached from Grant access, showing the empty workspace policy state](/assets/images/connector-setup/grant-access-policies.png)

To create the policy from the terminal, see [Allow or deny a connector](/kei/connectors/allow-or-deny-a-connector). To check the result, see [Check who can use a connector](/kei/connectors/check-connector-access).
