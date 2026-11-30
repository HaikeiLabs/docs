---
id: gaps
num: 10
title: "Agentware tool-calling gaps: how do you find one?"
seo_title: "Agentware tool-calling gaps: how do you find one?"
description: "See how this course found the Agentware SDK's tool-call gaps for GPT-OSS Harmony and MiniMax M2, both now fixed, and how to check a new model family yourself."
mins: 4
updated: 2026-11-29
agentware: 0.19.0
change_note: "The GPT-OSS and MiniMax gaps are fixed, so this lesson now shows the checks that found them."
lede: "No known gaps remain. This course used to list two places where Agentware missed real tool-call formats, GPT-OSS raw prompts and MiniMax tool calls, and both are fixed. Here is how they were found, and how to check a new model family yourself."
quiz:
  q: You call parse_tool_calls on a real tool call copied from a model's chat template, and it returns []. What does that tell you?
  opts:
    - The model made no tool call
    - Agentware would miss that call in text mode
    - The tool failed when it ran
    - Policy denied the call
  a: 1
  why: The text holds a real call, so an empty list means the formatter doesn't recognize that spelling. In native mode, a server with the matching tool parser would hand Agentware structured tool_calls instead.
finish: true
---

## How do you check that Agentware reads a model's tool calls?

If you can see a weather request in the reply but the tool never runs, check who reads the reply. In **native mode**, a server with the matching tool parser hands Agentware structured `tool_calls`. In **text mode**, Agentware has to recognize the model’s own spelling of a call. This happens with raw completions or when the server has no tool parser.

The course found its last two gaps in text mode. GPT-OSS addresses its call to `functions.get_weather` in Harmony text, and MiniMax M2 wraps its call in `<minimax:tool_call>` tags. For both, the parser returned `[]`, an empty list of recognized calls. Open **Reproduce it** to see the same two checks run against the recorded Python SDK version. MiniMax M2 now gets its own formatter, which finds the call. GPT-OSS still gets the OpenAI JSON formatter by default, which returns `[]` for raw Harmony text because chat-completions servers parse Harmony themselves. For raw completions, opt in by constructing `HarmonyFormatter()`, which finds the call.

To check a new model family yourself, copy one real tool call from its chat template or model card. Pass the model name to `get_formatter`, read `model_family()`, and call `parse_tool_calls` on that text. An empty list means Agentware would miss the call in text mode. Serve the model with a tool parser (Lesson 4), or report the format with your reproduction.

[widget:gaps]
