---
title: OpenAI-compatible endpoints in Agentware
nav_title: OpenAI-compatible endpoints
description: "Point an Agentware SDK at any OpenAI-compatible chat endpoint, and how provider extras such as Gemini 3 thought signatures are kept."
type: reference
product: agentware
nav_group: Reference
nav_order: 23
nav_parent: agentware/reference/languages
---

One of two provider paths in [Agentware languages and status](/agentware/reference/languages). It needs Agentware 0.17.0 or later and works in TypeScript, Python, Go, and Rust.

Every SDK ships an OpenAI-compatible chat backend: `OpenAIBackend` (TypeScript, Python), `NewBackend` (Go), and `ServerBackend` (Rust). Point it at any `/v1/chat/completions` server, including Gemini 3 through Google's OpenAI-compatible endpoint.

A response tool call can carry provider extras in `extra_content` — for Gemini 3, `extra_content.google.thought_signature`. The backend stores it on that call and sends the same field back on the same call in assistant history. Missing extras stay absent. Extras are model tool-call state, not reasoning display, and are never logged. Without the round-trip, Gemini 3 rejects the next request with HTTP 400 `Function call is missing a thought_signature`.

```json
{
  "id": "call-1",
  "type": "function",
  "function": {"name": "lookup", "arguments": "{\"q\":\"hello\"}"},
  "extra_content": {"google": {"thought_signature": "fixture-signature"}}
}
```
