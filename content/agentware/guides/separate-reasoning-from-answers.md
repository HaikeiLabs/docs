---
title: Keep reasoning apart from the answer
description: "Where each model family puts its reasoning, and how the Agentware reasoning adapter separates it from the answer and from tool calls."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Agentware tool-call middleware](/agentware/guides/tool-call-middleware). Reasoning models put their thinking in different places: a `reasoning_content` field, Anthropic `thinking` blocks, or tags such as `<thinking>` or `[THINK]` inside the reply text. The reasoning adapter finds it in any of these and separates it from the answer, so thinking text is never parsed as a tool call or shown to the user by mistake. Unbalanced tags are an error, not a guess. The lesson "How do reasoning models handle tool calls?" in the [Intro to tool calls course](/agentware/course/) walks through an example.

## Where each family puts its reasoning

| Family | Reasoning |
| --- | --- |
| OpenAI and most OpenAI-compatible servers | `reasoning_content` field |
| Anthropic | `thinking` content blocks |
| Qwen | `reasoning_content`, or thinking tags in the text |
| DeepSeek | `reasoning_content`, or `[THINK]` tags in text mode |
| GLM | `reasoning_content` or `reasoning`, depending on the server |
| MiniMax | Thinking tags in the text |
| GPT-OSS over raw completions | The `analysis` channel |
