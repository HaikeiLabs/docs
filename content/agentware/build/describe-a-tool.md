---
title: Describe a tool
description: Describe tool parameters with JSON Schema and share the schema with model providers.
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 3
---

A tool gives an agent an action it can call. Describe it with a **name**, a **description** of what it does, and **parameters**, the inputs it accepts. Write the parameters in JSON Schema, a format for describing the shape and allowed values of JSON data.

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

## Guide the model

List mandatory parameter names in the object's `required` array. Use `enum` to limit a value to a list of choices. Add a `description` to each parameter to explain what value to provide. The model reads these descriptions as instructions, so write them as clear prompts.

## Example

This tool looks up the weather. The `city` parameter is required. The optional `unit` parameter accepts either `celsius` or `fahrenheit`.

```json
{
  "name": "get_weather",
  "description": "Get the current weather for a city.",
  "parameters": {
    "type": "object",
    "properties": {
      "city": {
        "type": "string",
        "description": "The city to check, such as Denver."
      },
      "unit": {
        "type": "string",
        "enum": ["celsius", "fahrenheit"],
        "description": "The temperature unit to use."
      }
    },
    "required": ["city"]
  }
}
```

## Provider field names

The same JSON Schema object goes under a different field name in each tool definition. MCP is the Model Context Protocol, a way for applications to share tools with agents.

| Tool format | Schema field |
|---|---|
| OpenAI-compatible | `parameters` |
| Anthropic | `input_schema` |
| MCP | `inputSchema` |

For OpenAI-compatible function tools, `parameters` sits inside the `function` object. Anthropic and MCP put their schema fields on the tool definition.

Continue with the [tool calling course](/agentware/course/) or choose an [Agentware SDK guide](/agentware/build/overview).
