---
title: Connector names and labels
description: "The name, slug and labels, and which of them Kei policies can target."
type: reference
product: kei
nav_group: Connect data
nav_order: 83
---

# Connector names and labels

This page covers how policies refer to a connector from [Connectors, explained](/kei/connectors/connectors-explained).

Every connector has:

- **A name** (the display name shown in the UI)
- **A slug** (a short identifier used in policies as `connector:<slug>`)
- **Labels** (admin-set tags such as `crm`, `pii`, `prod`)

Labels are set on the connector for organization and discovery. Today, labels are display-only in the UI. Policy targets use the connector slug: `connector:<slug>`.

> **Planned: `connector:label:<label>` targeting.** A future change will let policies target connectors by label — for example, `connector:label:pii` to match every connector carrying the `pii` label, without naming each slug individually. This page documents today's slug-based targeting.
