---
id: one-call-shape
title: "What differs, and what comes back?"
description: "See what the agent loop reads from a tool call across model formats."
lede: "You saw the same tool in each format. This is what to notice, and what your loop reads at the end."
---

## What is different in each format?

For Qwen3, `get_weather` sits inside the `<tools>` tags. Below the declaration, the formatter gives the model an example of how to ask for a function inside `<tool_call>` tags. For Claude, the same city argument is under `input_schema`.

By default GPT-OSS gets an OpenAI-style JSON declaration, which suits chat completions because the server applies Harmony. Harmony is opt-in: `get_formatter` never returns it, so for raw completions you construct `HarmonyFormatter()` yourself. It writes a TypeScript-style `functions` namespace. MiniMax M2 has its own formatter, which lists tools inside `<tools>` tags and asks for calls in `<minimax:tool_call>` tags.

## What comes back to your loop?

Every model family, such as OpenAI GPT, Anthropic Claude, Qwen, DeepSeek, GLM or MiniMax, has its own tool-call format, but the calls come back to your loop in one shape: an id, a tool name and the arguments as a dictionary.

For how that round trip works end to end, read the [Agentware tool-call middleware guide](/agentware/guides/tool-call-middleware).
