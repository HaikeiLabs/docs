---
title: Required capabilities
description: "How Kei decides a tool call that needs several capabilities: every one must be allowed."
type: reference
product: kei
nav_group: Reference
nav_order: 62
nav_parent: kei/reference/tools-and-capabilities
---

# Required capabilities

Part of [Tools and capabilities](/kei/reference/tools-and-capabilities). A tool call can declare **required capabilities** — a set of capabilities the caller needs for that call. Kei evaluates required capabilities with **AND semantics**: every required capability must have an allow decision for the tool call to proceed.

## How it works

1. The tool call specifies one or more required capabilities.
2. Kei evaluates each required capability independently against the workspace policy bundle, using the same precedence rules as any other policy target.
3. If **all** required capabilities are allowed, the tool call proceeds.
4. If **any** required capability is denied or unmatched, the tool call is denied.

### Precedence interactions

- Each capability is evaluated separately with deny-overrides: a matching deny on that capability wins over every matching allow.
- A tool-call allow never overrides a deny effect on one of its required capabilities.
- A deny on any single required capability blocks the entire tool call.
- Unmatched capabilities (no matching policy) follow the default — denied for SDK/connector calls, native decision for desktop coding agents.

### Example

Consider a tool call that requires both `capability:pull_request.read` and `capability:pull_request.write`:

| Policy | Effect |
| ------ | ------ |
| `capability:pull_request.read` | allow |
| `capability:pull_request.write` | deny |

Result: the tool call is **denied** because `capability:pull_request.write` is denied, even though `capability:pull_request.read` is allowed. If both capabilities are allowed, the tool call proceeds.
