---
title: What time-bound access does
description: "What a time-bound grant changes, what it does not, and why it cannot release a connector credential."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 123
nav_parent: kei/policies/time-bound-access
---

# What time-bound access does

Read this before you use [Time-bound access](/kei/policies/time-bound-access).

- Grants durable access for a limited time period.
- Does not pause a denied call for per-call approval.
- Does not override existing policies — the user or group still needs matching allow policies for the operations they want to perform.
- The grant is recorded in the audit log with the expiration time.

> **Known limitation: no connector credentials.** A time-bound access grant cannot name a connector yet, in the console or the CLI. The Kei runtime releases a connector's credential only to an allow that names that connector, so a time-bound grant on a tool allows the call but releases no credential. The release is denied with `connector_not_named`. To give temporary use of a connector, add the person to a group whose tool grant names the connector, and remove them when the work is done. See [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant).
