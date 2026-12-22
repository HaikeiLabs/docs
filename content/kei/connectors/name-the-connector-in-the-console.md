---
title: Name the connector in the console
description: "Use the Connector picker on a Tool call policy to choose which credential an agent tool may receive."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 38
---

# Name the connector in the console

This page is the console side of [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant), part of [Grant a connector](/kei/connectors/grant-a-connector).

When you create a **Tool call** policy for an agent tool, the policy form shows a **Connector** picker that lists the workspace's connectors.

- If the workspace has exactly one connector, the picker preselects it.
- Otherwise it starts empty. You can leave it empty, and the form shows the note "This tool will not receive connector credentials".
- Editing an existing tool-only grant does not preselect a connector. The grant keeps what it had until you pick one.
