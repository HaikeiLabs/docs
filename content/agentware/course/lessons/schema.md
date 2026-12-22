---
id: schema
num: 2
title: "How do you describe a tool to an LLM?"
seo_title: "How do you describe a tool to an LLM? Name and JSON Schema"
description: "Learn how to describe a tool to an LLM with a name, a description and a JSON Schema for its parameters, and how to map tool names back to your functions."
parts:
  - name-to-python-call
mins: 4
updated: 2026-11-27
lede: "You give the model a name, a description and a JSON Schema for the parameters. That's all it knows about your function."
quiz:
  q: What does the model receive about your tool?
  opts:
    - The Python source
    - The name, description and JSON Schema
    - Every possible return value
    - Your docstring, read automatically
  a: 1
  why: Only the declaration crosses the wire, which is why the description matters.
---

## How does the model know when to call a function?

Give the model a **tool declaration**, a description it can use to choose a function and supply its arguments. For the weather lookup, you send three things.

The **name** [[1]] gives the model the exact spelling to request, `get_weather`. The **description** [[2]] tells it when that function is useful, such as when someone asks about the weather in a city.

The **parameters** [[3]] use JSON Schema, a way to describe the shape and allowed values of JSON data. Here `enum` [[4]] lists the two allowed spellings for `unit`. The `required` list [[5]] means the model must supply `city` and may leave out `unit`.

```python title="tools.py" marks="2=1;3=2;4=3;8=4;10=5"
TOOL = {
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "parameters": {
        "type": "object",
        "properties": {
            "city": {"type": "string", "description": "City name, e.g. Tokyo"},
            "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]},
        },
        "required": ["city"],
    },
}
```
