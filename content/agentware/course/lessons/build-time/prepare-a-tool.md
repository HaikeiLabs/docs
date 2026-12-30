---
id: prepare-a-tool
title: "How does Agentware prepare a tool for a model?"
description: "Register a tool, choose a formatter and describe the tool for Agentware."
lede: "Register the tool, choose the formatter, then describe the tool in one of two ways."
---

At build time, when you put the agent together, register `Weather()` [[1]] so Agentware can find the tool. Then choose a **formatter**, the code that reads and writes a model family’s tool format. `get_formatter` uses the model name [[2]] and runs once when you build the agent.

The last two lines show two ways to describe that tool. In **native mode**, the server handles structured tool calls. `generate_tool_schemas` builds the OpenAI-style list for the request’s `tools` field [[3]].

In **text mode**, the program supplies the tool instructions as part of the prompt and reads calls from the reply text. `format_tool_definitions` writes the instructions for that model [[4]]. Use this form when the server leaves tool calls as text.

```python title="build.py" marks="2=1;4=2;6=3;7=4"
registry = ToolRegistry()
registry.register(Weather())

fmt = get_formatter("Qwen/Qwen3-8B")

native = DefaultPromptGenerator().generate_tool_schemas(registry)
text = fmt.format_tool_definitions(registry.all())
```
