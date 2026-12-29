---
title: Tool schema types and field names
description: "The JSON Schema types a tool parameter can have, and the field that holds the schema in OpenAI-compatible, Anthropic and MCP tool definitions."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 61
nav_parent: agentware/build/describe-a-tool
---

Look up a type or a field name here while you [describe a tool](/agentware/build/describe-a-tool).

## Parameter types

Each parameter has a type that describes its value:

| Type | Meaning | Example value |
|---|---|---|
| `string` | Text | `"Denver"` |
| `number` | A number, including decimals | `21.5` |
| `integer` | A whole number | `3` |
| `boolean` | True or false | `true` |
| `array` | A list of values | `["Denver", "Tokyo"]` |
| `object` | Named values grouped together | `{"city": "Denver"}` |

For an array, use `items` to describe each value. For an object, use `properties` to describe its named values.

## Provider field names

The same JSON Schema object goes under a different field name in each tool definition. MCP is the Model Context Protocol, a way for applications to share tools with agents.

| Tool format | Schema field |
|---|---|
| OpenAI-compatible | `parameters` |
| Anthropic | `input_schema` |
| MCP | `inputSchema` |

For OpenAI-compatible function tools, `parameters` sits inside the `function` object. Anthropic and MCP put their schema fields on the tool definition.
