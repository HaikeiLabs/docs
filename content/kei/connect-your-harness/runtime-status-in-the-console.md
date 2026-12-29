---
title: Read runtime status in the console
description: "What Connected, Unknown and Never seen mean on the Agents page, and how they differ from an agent's last activity."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 21
nav_parent: kei/connect-your-harness/check-your-connection
---

# Read runtime status in the console

The **Agents** page shows whether each runtime from [Set up your coding agent](/kei/connect-your-harness/harness-setup) is online, according to its heartbeats:

- **Connected:** heartbeats arrive. [Check your connection](/kei/connect-your-harness/check-your-connection) shows one.
- **Unknown:** the service is not running or its heartbeat is stale. [Check the service](/kei/connect-your-harness/keep-your-runtime-online).
- **Never seen:** no heartbeat has arrived yet.

This installation is unknown:

![Agents page showing an installation as unknown with a stale heartbeat](/assets/images/runtime-heartbeat/agents-unknown.png)

A connected installation can have no recent agent activity: see [an agent's last activity](/kei/connect-your-harness/agent-last-activity).
