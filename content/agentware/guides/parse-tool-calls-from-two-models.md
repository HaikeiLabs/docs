---
title: Parse tool calls from two models
description: "Run a short Python script that reads a Qwen tool call and a Claude tool call and prints both in the same shape."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Agentware tool-call middleware](/agentware/guides/tool-call-middleware). You need [uv](https://docs.astral.sh/uv/). No model or API key is needed: the script parses two replies written the way Qwen and Claude write tool calls. Save it as `quickstart.py`:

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
