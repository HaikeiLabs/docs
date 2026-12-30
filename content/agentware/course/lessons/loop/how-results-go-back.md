---
id: how-results-go-back
title: "How do two results go back to the model?"
description: "Compare how tool results return to the model in three agent loop formats."
lede: "You stepped through the run in three formats. The difference is in how the results return."
---

With Claude, the next request carries both `tool_result` blocks in one user message. Qwen3 also asks for both cities together and puts two `<tool_response>` blocks in one user turn.

GPT-OSS is different. In this run it asks for Tokyo first and Seoul on the next lap, so each result goes back alone.
