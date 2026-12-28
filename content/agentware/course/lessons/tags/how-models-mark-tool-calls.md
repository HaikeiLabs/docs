---
seo_title: "Tool call tags in Qwen3, GPT-OSS and Claude"
id: how-models-mark-tool-calls
title: "How do Qwen3, GPT-OSS and Claude mark a tool call?"
lede: "A chat template turns messages into text. Tool calls are part of that text, and each model family marks them its own way."
---

Qwen3 uses a format called **ChatML**. It wraps the request in `<tool_call>` tags, and the result comes back inside `<tool_response>` tags in a user turn.

GPT-OSS uses **Harmony**, a format that labels parts of an assistant turn by purpose. These labels are called channels. `analysis` carries reasoning, `commentary` carries the call addressed to `functions.get_weather`, and `final` carries the answer.

Claude’s hosted service handles the underlying text format for you.
