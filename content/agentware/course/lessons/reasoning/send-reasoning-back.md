---
seo_title: "Reasoning to send back after a tool call"
id: send-reasoning-back
title: "Which reasoning should you send back after a tool call?"
description: "Compare model family rules for returning reasoning that accompanies a tool call."
lede: "Each model family has its own rule for the reasoning that came with a tool call."
---

Pick a model to follow its reasoning from the request through the reply and back into the history. GPT-OSS keeps its `analysis` messages while the tool calls are in progress. After the `final` answer, you leave that earlier analysis out of the next prompt.

[widget:compare data=compare-reasoning]
