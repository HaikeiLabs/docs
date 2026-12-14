---
id: reasoning
num: 5
title: "How do reasoning models handle tool calls?"
seo_title: "How do reasoning models handle tool calls?"
description: "Learn how reasoning models handle tool calls: how Claude, GPT-OSS and Qwen3 return their thinking, and why you strip it out before you parse tool calls."
parts:
  - send-reasoning-back
  - separate-reasoning
mins: 4
updated: 2026-11-27
lede: "Reasoning models write out their thinking before they answer or call a tool. Each family puts that thinking somewhere different and has its own rules for sending it back."
quiz:
  q: "You're looping with Claude with extended thinking (its reasoning mode) turned on. What happens to the thinking block before you send the tool_result?"
  opts:
    - Delete it
    - Summarize it
    - Send it back exactly as received
    - Move it into the system prompt
  a: 2
  why: Thinking blocks are signed. In a tool-use turn they must be replayed unchanged.
---

When you send a weather result back, the next request must include the parts of the previous reply that the model’s format expects. For Claude with extended thinking enabled, that includes the original `thinking` block from the tool-use turn. The block carries a signature that lets the service check it came back unchanged. Editing or dropping it makes the next request fail.
