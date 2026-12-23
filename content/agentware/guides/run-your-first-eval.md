---
title: Run your first eval
description: "Save a two-case eval suite and a model profile, run them against your own model with the Agentware runner, and read the result."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why deterministic evals](/agentware/guides/why-deterministic-evals). You need [uv](https://docs.astral.sh/uv/) and a model behind an OpenAI-compatible API, such as vLLM, a llama.cpp server or LM Studio. Save the suite as `suite.json`:

```json title="suite.json"
{
  "schema": "agentware.eval-suite.v1", "suite": "quickstart.weather", "kind": "agent",
  "system_prompt": "You answer weather questions. Always call get_weather before you answer.",
  "tools": [{ "type": "function", "function": {
    "name": "get_weather", "description": "Get the current weather for a city.",
    "parameters": { "type": "object", "properties": { "city": { "type": "string" } }, "required": ["city"] } } }],
  "cases": [
    { "id": "calls_get_weather", "prompt": "What's the weather in Tokyo?",
      "expect": { "tool": "get_weather", "args": { "city": "Tokyo" } } },
    { "id": "no_tool_for_small_talk", "prompt": "Say hello.", "expect": { "tool": null } }
  ]
}
```

Save a profile for your model as `model-profiles.yaml`, with `model` set to the name your server serves:

```yaml
profiles:
  local:
    backend: vllm
    model: your-model-name
    base_url_env: MODEL_BASE_URL
    concurrency: 1
    temperature: 0
```

Run it:

```sh
export MODEL_BASE_URL="http://localhost:8000/v1"
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile local --out ./eval-out --threshold 0.9
```

The runner prints `[PASS]` or `[FAIL]` for each case with the reason, for example `expected no tool call, called ['get_weather']`, and writes `eval-out/benchmark.md`.
