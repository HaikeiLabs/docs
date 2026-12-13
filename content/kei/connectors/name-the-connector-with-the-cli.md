---
title: Name the connector with the CLI
description: "Use --connector and --no-connector with kei policy create to control which credential an agent tool may receive."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 37
---

# Name the connector with the CLI

This page is the CLI side of [Name the connector when you grant an agent tool](/kei/connectors/name-the-connector-on-a-grant), part of [Grant a connector](/kei/connectors/grant-a-connector).

`kei policy create --allow tool:NAME` takes `--connector`. It accepts the connector's ID, name, display name, or slug in that workspace:

```bash
kei policy create --workspace my-workspace --group db-readers --allow tool:get_users --connector mysql-seed
```

- **One connector in the workspace:** you can leave out `--connector`. The CLI uses that connector, names it on stderr, and adds a `Connector: NAME (ID)` line to its output.
- **No connector, or several:** the grant is still created as a tool-only grant, and the CLI warns `This tool will not receive connector credentials`. With several connectors, it lists them so you can pass `--connector`.
- **A tool-only grant on purpose:** pass `--no-connector` to skip the lookup. The CLI prints the same warning and creates a tool-only grant. With the grant below, `db-readers` can call `get_users`, but the runtime releases no `mysql-seed` credential for the call.

```bash
kei policy create --workspace my-workspace --group db-readers --allow tool:get_users --no-connector
```

- If `--connector` matches no connector in the workspace, the command fails and creates nothing.
- `--connector` and `--no-connector` work only with `--allow tool:NAME`. On a deny or any other target they are a usage error, because narrowing a deny to one connector would weaken it.

`--connector` and `--no-connector` need kei v0.5.0 or later. Run `kei --version` to check, and `kei upgrade` to update.
