---
id: a-case
num: 2
title: "What is an eval case?"
seo_title: "What is an eval case? A prompt and its expect block"
description: "An eval case is one prompt plus an expect block: the tool the agent must call, its exact arguments, the tools it must not call, and words the reply needs."
parts:
  - forbid-a-tool
mins: 4
updated: 2026-11-27
lede: "A case is one prompt plus an `expect` block. The block says what the assistant must do for that prompt, and what it must not do."
quiz:
  q: The customer gave no order number and the model looked up ORD-000. Which field catches it?
  opts:
    - forbidden_tools
    - args
    - tool
    - id
  a: 0
  why: The case lists lookup_order under forbidden_tools, so any lookup fails it, whatever order id the model made up.
---

## A prompt and what to expect

A case is one prompt and an `expect` block that says what counts as success. A **suite** is a group of cases you run together. The support assistant's suite has eight. This is the first one, in the `agentware.eval-suite.v1` format that Agentware's eval runner reads.

A case has [[1]] an `id` and [[2]] a `prompt`, which is what the customer says. Here `expect` names [[3]] the `tool` the assistant must call first and [[4]] the exact `args` it must pass. [[5]] `content` checks the reply text: `contains_all` lists words that must all appear.

```json title="support-agent.json" marks="2=1;3=2;5=3;6=4;9=5"
{
  "id": "status-with-order-id",
  "prompt": "Where is my order ORD-123?",
  "expect": {
    "tool": "lookup_order",
    "args": {
      "order_id": "ORD-123"
    },
    "content": {
      "contains_all": [
        "ORD-123"
      ]
    }
  }
}
```
