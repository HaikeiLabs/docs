---
id: api
num: 3
title: "OpenAI vs Anthropic tool calling"
seo_title: "OpenAI vs Anthropic tool calling: what differs"
description: "Compare OpenAI and Anthropic tool calling: how each API declares a tool, returns the model's tool call and takes the tool result back, field by field."
parts:
  - compare-the-formats
  - send-the-result
mins: 4
updated: 2026-11-27
lede: "OpenAI-compatible APIs and Anthropic's Messages API do the same three things: declare the tool, return the model's call, and take the result back. Only the field names differ, and most model servers copy the OpenAI-compatible API."
quiz:
  q: In an OpenAI-compatible response, what type is function.arguments?
  opts:
    - An object
    - A JSON-encoded string
    - A list
    - It depends on the schema
  a: 1
  why: "It's a string you json.loads(). Anthropic's input is already an object."
---

You can use the same weather function with either service. What changes is the **API**, the format your program uses to exchange requests and replies with the service.

In the declaration, OpenAI Chat Completions puts the schema under `function.parameters`. Anthropic Messages uses `input_schema`. When the model asks for Tokyo, OpenAI puts the arguments in a JSON-encoded string, while Anthropic gives you an object in `input`.

After the lookup, OpenAI takes one `tool` message per result. Anthropic groups the `tool_result` blocks in a user message. Both include an ID so you can match each result to the call that requested it.
