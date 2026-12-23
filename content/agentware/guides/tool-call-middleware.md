---
title: Agentware tool-call middleware
description: "Each model family formats tool calls its own way. Agentware renders and parses every format, so you write each tool once and your loop sees one shape."
type: read-and-use
product: agentware
nav_group: Guides
parts:
  - parse-tool-calls-from-two-models
  - tool-call-formats-by-model
  - write-tools-once
  - read-tool-calls-in-one-shape
  - separate-reasoning-from-answers
---

Each model family, such as OpenAI GPT, Anthropic Claude, Qwen, DeepSeek, GLM, MiniMax and GPT-OSS, expects tools described its own way and sends tool calls back in its own way. If your agent talks to more than one model family, or you want to switch models later, you would otherwise write a parser per model family. Agentware does that work: you declare each tool once, Agentware writes it in the format the model expects, and every tool call comes back to your loop in the same shape. The [Intro to tool calls course](/agentware/course/) shows the formats side by side. This guide explains how the pieces fit.

## In this guide

- [Parse two formats with one script](/agentware/guides/parse-tool-calls-from-two-models) {#quickstart}, with no model or API key.
- [How each model family writes tool calls](/agentware/guides/tool-call-formats-by-model) {#every-family-writes-tool-calls-differently}
- [Write a tool once](/agentware/guides/write-tools-once#write-the-tool-once) {#write-the-tool-once}, and [pick a formatter once](/agentware/guides/write-tools-once#pick-a-formatter-once) {#pick-a-formatter-once}.
- [Read every call in one shape](/agentware/guides/read-tool-calls-in-one-shape) {#every-call-comes-back-in-one-shape}, and [why one shape matters](/agentware/guides/read-tool-calls-in-one-shape#why-one-shape-matters) {#why-one-shape-matters}
- [Keep reasoning apart from the answer](/agentware/guides/separate-reasoning-from-answers) {#reasoning-is-kept-apart-from-the-answer}

## Next steps

- See each family's format side by side in the lesson "How does Agentware format tools for each model?" in the [Intro to tool calls course](/agentware/course/).
- Read why a short list of saved tools beats a shell: [Why build your own agent?](/agentware/guides/why-build-your-own-harness)
- Start building: [Agentware overview](/agentware/build/overview).
