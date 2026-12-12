---
title: Agentware tool-call middleware
description: "Each model family formats tool calls its own way. Agentware renders and parses every format, so you write each tool once and your loop sees one shape."
type: read-and-use
product: agentware
section: guides
---

Each model family, such as OpenAI GPT, Anthropic Claude, Qwen, DeepSeek, GLM, MiniMax and GPT-OSS, expects tools described its own way and sends tool calls back in its own way. If your agent talks to more than one model family, or you want to switch models later, you would otherwise write a parser per model family. Agentware does that work: you declare each tool once, Agentware writes it in the format the model expects, and every tool call comes back to your loop in the same shape. The [Intro to tool calls course](/agentware/course/) shows the formats side by side; this guide explains how the pieces fit.

## Quickstart

You need [uv](https://docs.astral.sh/uv/). No model or API key is needed: the script parses two replies written the way Qwen and Claude write tool calls. Save it as `quickstart.py`:

```python
from haikeilabs.agentware.toolformat import get_formatter

replies = {
    "Qwen/Qwen3-8B": '<tool_call>{"name": "get_weather", "arguments": {"city": "Tokyo"}}</tool_call>',
    "claude-sonnet": '{"type": "tool_use", "id": "toolu_1", "name": "get_weather", "input": {"city": "Tokyo"}}',
}
for model, reply in replies.items():
    fmt = get_formatter(model)
    for call in fmt.parse_tool_calls(reply):
        print(f"{fmt.model_family():<10} {call.name} {call.args}")
```

Run it:

```sh
uv run --with haikeilabs-agentware python quickstart.py
```

Two formats come back as one shape:

```text
qwen       get_weather {'city': 'Tokyo'}
anthropic  get_weather {'city': 'Tokyo'}
```

## Every family writes tool calls differently

Most hosted APIs and OpenAI-compatible servers return structured `tool_calls`, but the details still differ, and a server that cannot parse a model's tool calls leaves them in the reply text, in the model's own tags.

| Family | How tools are described | How a call comes back | Reasoning |
| --- | --- | --- | --- |
| OpenAI and most OpenAI-compatible servers | A JSON list of functions with a JSON Schema for the parameters | `tool_calls` with the arguments as a JSON string | `reasoning_content` field |
| Anthropic | A list of tools, each with an `input_schema` | `tool_use` content blocks with the arguments as an object | `thinking` content blocks |
| Qwen | JSON lines inside `<tools>` tags, in text mode | JSON inside `<tool_call>` tags | `reasoning_content`, or thinking tags in the text |
| DeepSeek | The OpenAI-style JSON list | OpenAI-style `tool_calls` | `reasoning_content`, or `[THINK]` tags in text mode |
| GLM | The OpenAI-style JSON list | OpenAI-style `tool_calls` | `reasoning_content` or `reasoning`, depending on the server |
| MiniMax | Tools inside `<tools>` tags | Calls inside `<minimax:tool_call>` tags | Thinking tags in the text |
| GPT-OSS over raw completions | A TypeScript-style `functions` namespace (Harmony) | A message addressed to `functions.NAME` | The `analysis` channel |

Any model outside these families gets the OpenAI-style format. The full contract, with examples for every family, is Agentware's [model format reference](https://github.com/HaikeiLabs/agentware/blob/main/docs/model-format-reference.md).

## Write the tool once

A tool is a name, a description, a parameter schema and the function that does the work. You register it once in a `ToolRegistry`. Nothing in the tool knows which model will call it, so the same `get_weather` serves every family, and the same registry is what you export to Kei as the tool manifest. See [Describe a tool](/agentware/build/describe-a-tool).

## Pick a formatter once

A formatter is the code that reads and writes one family's format. `get_formatter` picks it from the model name, once, when you build the agent: a name containing `claude` gets the Anthropic formatter, `qwen` the Qwen formatter, and so on, with an OpenAI-style formatter as the fallback.

What you use it for depends on the server:

- **Native mode.** The server understands tools. Send the OpenAI-style tool list in the request's `tools` field and read structured `tool_calls` from the response. Agentware's `OpenAIBackend` does this for any OpenAI-compatible endpoint.
- **Text mode.** The server does not parse tool calls, which is common with raw completions or a self-hosted model served without a tool parser. The formatter writes the tool instructions into the prompt and parses calls out of the reply text.

GPT-OSS is the one opt-in case. Over chat completions the server applies Harmony for you, so a GPT-OSS model name still selects the OpenAI-style formatter. For raw completions you construct `HarmonyFormatter()` yourself.

## Every call comes back in one shape

Whatever the family and whichever mode, your loop gets a list of calls, each with an id, a tool name and the arguments as a parsed dictionary. Arguments that arrived as a JSON string are decoded; arguments that arrived as an object are used as they are.

```python
from haikeilabs.agentware.toolformat import get_formatter

fmt = get_formatter(model_name)                       # once, at build time
prompt_tools = fmt.format_tool_definitions(registry.all())

calls = fmt.parse_tool_calls(reply_text)              # text mode
for call in calls:
    tool, _ = registry.get(call.name)
    result = tool.execute(call.args)                  # args is a dict
    history.append(fmt.format_tool_result(call.name, result, call_id=call.id))
```

In native mode, `OpenAIBackend` returns the same three fields on `response.tool_calls` (`id`, `name`, `arguments`). Parsing fails closed: a call without a name, or with arguments that are not a JSON object, is rejected instead of being run with empty arguments. Check the arguments against the tool's schema before you run it.

The formatter also writes the result back the way the family expects: a `tool` message for OpenAI-style models, a `tool_result` block for Anthropic, `<tool_response>` tags for Qwen. Your tool returns plain data and never deals with any of it.

## Reasoning is kept apart from the answer

Reasoning models put their thinking in different places: a `reasoning_content` field, Anthropic `thinking` blocks, or tags such as `<thinking>` or `[THINK]` inside the reply text. The reasoning adapter finds it in any of these and separates it from the answer, so thinking text is never parsed as a tool call or shown to the user by mistake. Unbalanced tags are an error, not a guess. The lesson "How do reasoning models handle tool calls?" in the [Intro to tool calls course](/agentware/course/) walks through an example.

## Why one shape matters

- **Policies name a tool once.** A Kei policy allows or denies `tool:get_weather`, and the decision is the same whichever model asked for it. See [Policy and audit in Agentware](/agentware/build/policy-and-audit).
- **Evals check the same thing on every model.** An eval asserts which tool was called and with which arguments, so one suite runs against every model you are considering. See [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
- **Switching models is a configuration change.** Assign another Kei model profile, and the formatter for the new model is picked when the agent is built. Your tools and your loop stay the same. Rerun your evals after a switch: the format is handled, but how well a model picks tools is not. See [Choose a model for your agent](/kei/runtime/model-profiles).

## Next steps

- See each family's format side by side in the lesson "How does Agentware format tools for each model?" in the [Intro to tool calls course](/agentware/course/).
- Read why a short list of saved tools beats a shell: [Why build your own agent?](/guides/why-build-your-own-harness/)
- Start building: [Agentware overview](/agentware/build/overview).
