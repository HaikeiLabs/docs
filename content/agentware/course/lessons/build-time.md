---
id: build-time
num: 8
title: "How does Agentware format tools for each model?"
seo_title: "How does Agentware format tools for each model?"
description: "See how the Agentware SDK picks a tool-call formatter from the model name and writes your tools for Claude, Qwen3, GPT-OSS and MiniMax, with real output."
parts:
  - prepare-a-tool
  - compare-tool-formats
  - one-call-shape
mins: 4
updated: 2026-11-29
agentware: 0.19.0
change_note: "MiniMax M2 now has its own formatter, and a new tab shows the opt-in `HarmonyFormatter()` for GPT-OSS."
lede: "Agentware picks a formatter from the model name once, when you build the agent. The formatter writes your tools into the request, or into the prompt as text when the server can't parse tool calls."
quiz:
  q: When does get_formatter(model_name) run?
  opts:
    - On every model response
    - Once, when you build the agent
    - Only when a tool fails
    - Inside the model
  a: 1
  why: "The model format doesn't change mid-run, so the formatter is picked once."
---

You can keep one weather function even when two models need different instructions for calling it.
