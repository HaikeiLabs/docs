---
title: CLI scope and upgrades
description: "Which workspace a kei command uses, what the CLI can and cannot manage, and how to upgrade it."
type: reference
product: kei
nav_group: Reference
nav_order: 22
nav_parent: kei/reference/cli
---

# CLI scope and upgrades

This page adds to the [kei CLI reference](/kei/reference/cli).

## Which workspace a command uses

When a command takes `--workspace`, the CLI uses that name, then `KEI_WORKSPACE`, then the workspace saved with `kei workspaces use`, and finally the organization's default workspace. See [Set up a workspace](/kei/workspaces) for how workspaces are scoped.

## What the CLI manages

- The CLI can manage workspaces, groups, users, policies, and connectors. It does not create organizations.
- Group management has no update command. `kei groups delete` is available and may require `--force` when policies reference the group.
- User commands also include `get` and identity lookup. Connector commands include manifest list, show, and approve.
- Use `kei --help`, then `kei <command> -h`, to see the syntax supported by your installed version.
- Do not pass runtime credentials as command-line arguments.

## Upgrade the CLI

Run `kei upgrade` to download and verify the matching macOS or Linux release binary. Pin a version with `kei upgrade --version 0.7.2` (a leading `v` is also accepted). The CLI executable's directory must be writable; Go is not required.
