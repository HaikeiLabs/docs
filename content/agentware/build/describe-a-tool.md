---
title: Describe a tool
description: "Describe tool parameters with JSON Schema and share the schema with model providers."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 60
---

A tool gives an agent an action it can call. Describe it with a **name**, a **description** of what it does, and **parameters**, the inputs it accepts. Write the parameters in JSON Schema, a format for describing the shape and allowed values of JSON data. See the [types a parameter can have](/agentware/build/tool-schema-types#parameter-types) {#parameter-types}.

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
      "city": { "type": "string", "description": "The city to check, such as Denver." },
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

Each provider puts this schema under its own [field name](/agentware/build/tool-schema-types#provider-field-names) {#provider-field-names}. Continue with the [tool calling course](/agentware/course/) or choose an [Agentware SDK guide](/agentware/build/overview).
