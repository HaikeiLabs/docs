---
id: server-flags
title: "Server flags for self-hosting"
description: "See which server flags tell a self-hosted model how to parse tool-call formats."
lede: "If you run the model yourself, tell the server which of these formats to parse."
---

vLLM, a popular open-source model server, needs to know which format to parse. If the flag doesn't match the model, tool calls come back as plain text and `tool_calls` stays empty. The labels in the margin mark each model's command. The Qwen3 parser is called `hermes` because Qwen uses the tool-call format first published with the Hermes models; `openai` is vLLM's Harmony parser for GPT-OSS, and `--reasoning-parser` does the same job for reasoning (Lesson 5).

```bash title="serve.sh" marks="2=Qwen3;5=GPT-OSS;8=MiniMax M2"
vllm serve Qwen/Qwen3-8B --enable-auto-tool-choice \
  --tool-call-parser hermes --reasoning-parser qwen3

vllm serve openai/gpt-oss-20b --enable-auto-tool-choice \
  --tool-call-parser openai --reasoning-parser openai_gptoss

vllm serve MiniMaxAI/MiniMax-M2 --enable-auto-tool-choice \
  --tool-call-parser minimax_m2 --reasoning-parser minimax_m2
```
