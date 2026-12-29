---
title: Native Anthropic Messages in Agentware
nav_title: Native Anthropic Messages
description: "The Agentware formatters for native Anthropic Messages in each language, and how signed thinking blocks are kept and replayed."
type: reference
product: agentware
nav_group: Reference
nav_order: 24
nav_parent: agentware/reference/languages
---

One of two provider paths in [Agentware languages and status](/agentware/reference/languages). It needs Agentware 0.17.0 or later and works in TypeScript, Python, Go, and Rust.

Every SDK also has native Anthropic Messages formatters: tool definitions map to `input_schema`, `tool_use` blocks parse into tool calls, and tool results go back as user `tool_result` blocks. The names are `parse_anthropic_response`, `format_anthropic_tools`, and `format_anthropic_messages` (Python and Rust), `parseAnthropicResponse`, `formatAnthropicTools`, and `formatAnthropicMessages` (TypeScript), and `ParseAnthropicResponse`, `FormatAnthropicTools`, and `FormatAnthropicMessages` (Go).

Signed `thinking` and `redacted_thinking` blocks are kept in the call's metadata and replayed unchanged. Pass system instructions in the top-level `system` parameter; the formatters produce the blocks, and you supply the HTTP transport.

```json
{
  "content": [
    {"type": "thinking", "thinking": "I need to call get_weather...", "signature": "..."},
    {"type": "tool_use", "name": "get_weather", "input": {"location": "Tokyo"}, "id": "toolu_..."}
  ]
}
```
