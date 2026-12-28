---
seo_title: "Name a connector in an agent tool grant"
title: Name the connector when you grant an agent tool
nav_title: Name the connector on a tool grant
description: "Why a grant on an agent tool must name the connector whose credential it may receive, and why time-bound grants release none."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 36
---

# Name the connector when you grant an agent tool

This page covers agent tools that need a connector's credential. It is part of [Grant a connector](/kei/connectors/grant-a-connector).

Some agent tools run their own code and ask the runtime for a connector's credential, for example a `get_users` tool that reads users from a MySQL database. A grant on such a tool must name the connector whose credential the tool may receive.

The rule, enforced by the Kei runtime (`kei-proxy`) 0.10.0 and later:

- The runtime releases a connector's credential only when the allow that permitted the call names that connector.
- A tool-only grant, one that names no connector, still allows the tool call. It releases no credential, so the release is denied with the reason code `connector_not_named`.
- A grant that names a different connector is denied the same way.

Tools bound to a single connector when they were registered already carry their connector, and connector grants such as `connector:crm` are not affected.

Create the grant [with the CLI](/kei/connectors/name-the-connector-with-the-cli) or [in the console](/kei/connectors/name-the-connector-in-the-console).

## Known limitation: time-bound access grants

A time-bound (just-in-time) access grant cannot name a connector yet, from the CLI (`kei access grant create`) or the console. Its allow therefore releases no connector credential: the tool call is allowed, and the credential release is denied with `connector_not_named`. To give someone temporary use of a connector's credential, add them to a group whose tool grant names the connector, and remove them when the work is done.
