---
title: How each model family writes tool calls
description: "How OpenAI, Anthropic, Qwen, DeepSeek, GLM, MiniMax and GPT-OSS models expect tools to be described and send tool calls back."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Agentware tool-call middleware](/agentware/guides/tool-call-middleware). Most hosted APIs and OpenAI-compatible servers return structured `tool_calls`, but the details still differ, and a server that cannot parse a model's tool calls leaves them in the reply text, in the model's own tags.

| Family | How tools are described | How a call comes back |
| --- | --- | --- |
| OpenAI and most OpenAI-compatible servers | A JSON list of functions with a JSON Schema for the parameters | `tool_calls` with the arguments as a JSON string |
| Anthropic | A list of tools, each with an `input_schema` | `tool_use` content blocks with the arguments as an object |
| Qwen | JSON lines inside `<tools>` tags, in text mode | JSON inside `<tool_call>` tags |
| DeepSeek | The OpenAI-style JSON list | OpenAI-style `tool_calls` |
| GLM | The OpenAI-style JSON list | OpenAI-style `tool_calls` |
| MiniMax | Tools inside `<tools>` tags | Calls inside `<minimax:tool_call>` tags |
| GPT-OSS over raw completions | A TypeScript-style `functions` namespace (Harmony) | A message addressed to `functions.NAME` |

Any model outside these families gets the OpenAI-style format. The full contract, with examples for every family, is Agentware's [model format reference](https://github.com/HaikeiLabs/agentware/blob/main/docs/model-format-reference.md). For where each family puts its thinking, see [Keep reasoning apart from the answer](/agentware/guides/separate-reasoning-from-answers).
