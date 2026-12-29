---
id: step-through-the-loop
title: "Step through the loop"
description: "Step through a recorded agent loop and compare its requests."
lede: "Pause the recorded run at each stop and compare the requests."
---

Start with Claude. Its first reply asks for Tokyo and Seoul together. Step past `run_tool` for both cities, then past `tool_results`. Then switch models and step again. For GPT-OSS and Qwen3, compare **Messages · chat API**, the conversation as chat messages, with **Raw tokens**, the text those messages become for the model.

[widget:debugger]
