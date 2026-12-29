---
title: "Planned: the agent kind registry"
description: "A planned policy bundle field that lists the coding agent kinds Kei knows, and the order it will ship in."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 83
nav_parent: kei/reference/how-policy-bundles-reach-a-runtime
---

# Planned: the agent kind registry

This page describes a planned field, as an example for [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime). It is **not served yet**: today's bundles do not contain it.

Today the list of coding agent kinds (`claude_code`, `codex`, `opencode`, `pi`, `custom`) is built into Kei. The planned `harness_kinds` field puts that list in the bundle, so a new coding agent kind needs no new runtime release. Each entry has:

| Property | Meaning |
| --- | --- |
| `kind` | The kind's identifier, for example `codex`. Lowercase letters, digits, and underscores, starting with a letter. |
| `short_name` | The name the coding agent's hooks use for it. |
| `tool_prefix` | The prefix on that coding agent's tool names. |
| `shell_tool` | The tool that carries a shell command line. |
| `gateable` | Whether Kei can gate this kind's calls. |
| `decides_via` | Who decides: `pdp` (the `kei-proxy` local policy decision point) or `native` (a native allowlist that Kei renders into the coding agent). |
| `native_tools` | Pairs of `tool_name` (Kei's name) and `native_name` (the coding agent's own name) for its built-in tools. |

When the field is absent, only the built-in kinds are valid.

The release order matters:

1. **Runtime first.** The runtime change that accepts `harness_kinds` is merged but is not in a `kei-proxy` release yet.
2. **Catalog gate second.** Once a runtime release includes it, the catalog gate is set to that release and then switched on. Until then, no installation receives the field, whatever its version.
