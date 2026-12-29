---
title: Policy targets
description: "Every target a Kei policy can control: commands, skills, paths, capabilities, connectors, tools and MCP servers."
type: reference
product: kei
nav_group: Reference
nav_order: 43
nav_parent: kei/reference/policy-file-syntax
---

# Policy targets

The target is the `dst` field in [Policy file syntax](/kei/reference/policy-file-syntax). It identifies what command, tool, or capability the policy controls. The wildcard `*` matches every target.

| Syntax | Kind | Example | What it matches |
| ------ | ---- | ------- | --------------- |
| `*` | any | `*` | Every target |
| `shell:<prefix>` | shell | `shell:git push` | A whole-token argv prefix of a shell command |
| `skill:<name>` | skill | `skill:wiki` | An exact skill name |
| `path:<glob>` | path | `path:/repo/**` | A glob pattern for an absolute, lexically cleaned path |
| `capability:<name>` | capability | `capability:pull_request.read` | An exact connector capability name |
| `connector:<id>` | connector | `connector:issues-service` | An exact connector ID (`connector:*` matches any non-empty ID) |
| `tool:<name>` | tool | `tool:registered_function` | An exact tool-call name, no `:` inside the name |
| `mcp:<name>` | mcp | `mcp:filesystem` | An exact MCP server name |

## Tools, capabilities and connectors {#tools-capabilities-and-connectors}

`tool:<name>` and `capability:<name>` match exact names with no wildcards. `tool:registered_function` matches only the named registered tool call. `capability:pull_request.read` matches only that capability. See [Tools and capabilities](/kei/reference/tools-and-capabilities).

`connector:*` matches any non-empty connector ID. A `*` inside a name is literal — `connector:issues.*` matches the literal ID `issues.*`, not every connector beginning with `issues`.

For `shell:`, `skill:` and `path:`, see [Command and path patterns](/kei/reference/command-and-path-patterns).
