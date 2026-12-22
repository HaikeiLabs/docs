---
title: Tools and capabilities
description: "How Kei policies match tool: and capability: targets, how required_capabilities are evaluated, and how capability names are built."
type: reference
product: kei
nav_group: Reference
nav_order: 900
---

# Tools and capabilities

Kei policies govern tool calls and connector capabilities through `tool:` and `capability:` target patterns.

## Tool targets

A `tool:<name>` target matches a specific registered tool-call name. Tools are registered by the agent or connector and represent a single invocable operation.

| Pattern | Example | Matches |
| ------- | ------- | ------- |
| `tool:<name>` | `tool:read_file` | The exact tool name `read_file` |
| `tool:<connector>.<operation>` | `tool:issues.list` | The `list` operation on the `issues` connector |

Matching is **exact** — no wildcards and no `:` inside the name. `tool:read` does not match `tool:read_file`.

### Tool evaluation

For SDK (Agentware) integrations, `tool:` targets are evaluated by `kei-proxy authorize`. The proxy receives the tool name, the caller identity, and the workspace policy bundle, and returns allow or deny.

For desktop coding agents, a `tool:<kind>.<name>` target can name a registered native coding agent tool (for example, `tool:claude_code.edit`). The coding agent renderer handles that target according to its native permission model.

## Capabilities

See [capability targets](/kei/reference/capability-targets) {#capability-targets}, [how capabilities are named](/kei/reference/capability-targets#connector-capability-naming) {#connector-capability-naming}, and [required capabilities](/kei/reference/required-capabilities) {#required-capabilities}: [how they work](/kei/reference/required-capabilities#how-it-works) {#how-it-works}, their [precedence](/kei/reference/required-capabilities#precedence-interactions) {#precedence-interactions} and an [example](/kei/reference/required-capabilities#example) {#example}. [Best practices](/kei/reference/capability-targets#best-practices) {#best-practices} cover both kinds of target.

## Learn more

See [How Kei decides](/kei/reference/how-kei-decides), [Policy file syntax](/kei/reference/policy-file-syntax), and [How policies render into coding agents](/kei/reference/harness-rendering).
