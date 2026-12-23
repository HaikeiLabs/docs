---
title: Write a tool once for every model
description: "Register a tool once in Agentware, and let a formatter picked from the model name handle native and text tool calling."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Agentware tool-call middleware](/agentware/guides/tool-call-middleware). Neither the tool nor your loop needs to know which model is calling.

## Write the tool once

A tool is a name, a description, a parameter schema and the function that does the work. You register it once in a `ToolRegistry`. Nothing in the tool knows which model will call it, so the same `get_weather` serves every family, and the same registry is what you export to Kei as the tool manifest. See [Describe a tool](/agentware/build/describe-a-tool).

## Pick a formatter once

A formatter is the code that reads and writes one family's format. `get_formatter` picks it from the model name, once, when you build the agent: a name containing `claude` gets the Anthropic formatter, `qwen` the Qwen formatter, and so on, with an OpenAI-style formatter as the fallback.

What you use it for depends on the server:

- **Native mode.** The server understands tools. Send the OpenAI-style tool list in the request's `tools` field and read structured `tool_calls` from the response. Agentware's `OpenAIBackend` does this for any OpenAI-compatible endpoint.
- **Text mode.** The server does not parse tool calls, which is common with raw completions or a self-hosted model served without a tool parser. The formatter writes the tool instructions into the prompt and parses calls out of the reply text.

GPT-OSS is the one opt-in case. Over chat completions the server applies Harmony for you, so a GPT-OSS model name still selects the OpenAI-style formatter. For raw completions you construct `HarmonyFormatter()` yourself.
