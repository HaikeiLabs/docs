---
id: check-a-model-family
title: "Check a new model family yourself"
description: "Check a model family for tool-call gaps before relying on text mode."
lede: "You can run the same check on any model before you rely on text mode."
---

To check a new model family yourself, copy one real tool call from its chat template or model card. Pass the model name to `get_formatter`, read `model_family()`, and call `parse_tool_calls` on that text. An empty list means Agentware would miss the call in text mode. Serve the model with a tool parser (Lesson 4), or report the format with your reproduction.
