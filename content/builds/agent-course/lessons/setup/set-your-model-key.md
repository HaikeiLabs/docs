---
id: set-your-model-key
title: "Set your model key"
description: "Set a model key for the example agent."
lede: "The example is installed. Give it a model to talk to."
---

The agent talks to any OpenAI-compatible endpoint. Set your key [[1]]. The default model is `gpt-4o-mini`; to use another model or endpoint, set `MODEL` and `OPENAI_BASE_URL` [[2]].

```sh title="terminal" marks="1=1;2=2"
export OPENAI_API_KEY="your-api-key"
export MODEL="your-model"
export OPENAI_BASE_URL="https://your-endpoint.example/v1"
```

Haikei Skills teach your coding assistant how to work with Agentware and Kei, so it can answer questions while you build. Install them from the [Skills page](/skills/), or skip this and follow along on your own.
