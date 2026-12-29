---
title: Common reasons for denials
description: "Match a denied command or tool call to its likely cause and the fix."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 42
nav_parent: kei/policies/why-was-this-denied
---

# Common reasons for denials

Find your symptom, then go back to [Why was this denied?](/kei/policies/why-was-this-denied) for the next step.

| Symptom | Likely cause |
| ------- | ------------ |
| A command you expect to work is denied | A deny policy matches the request. A matching deny wins over every allow. Check the audit log for the **Decided by** policy. |
| A tool call is denied on a connector | The connector capability is not allowed by any policy for your user or group. Ask an admin to add a policy. |
| The tool call is allowed, but its connector credential is denied with `connector_not_named` | The grant on the tool names no connector, names a different one, or is a time-bound access grant, which cannot name a connector yet. An admin can re-create the tool grant with `--connector`, or pick the connector in the console's **Connector** picker. See [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant). |
| A command is denied for a teammate but works for you | A group- or user-specific policy applies to them. Check if you are in the same group. |
| A command asks for confirmation instead of running | No matching deny; no matching allow either. The coding agent used its default (ask) mode. An admin can add an allow policy. |
| Everything is denied on a new coding agent | The policy bundle may not be synced yet. Run `kei harness sync`. |

For a Pi built-in tool denied with `no_matching_policy`, see [Fix a denied call in Pi](/kei/policies/fix-a-denied-call-in-pi).
