---
id: forbid-a-tool
title: "How do you say what the assistant must not do?"
description: "Write an eval case that forbids a tool call when an order number is missing."
lede: "The second case in the suite has no order number, so a lookup would be a guess."
---

This customer gives no order number. The right move is to ask for it. [[1]] `forbidden_tools` lists tools the assistant must not call, so a lookup with a guessed number, such as ORD-000, fails the case. Checking only the reply text wouldn't catch that: the assistant could ask for the number and look up a made-up one in the same turn.

Agentware's loader is strict. A case id may only use lowercase letters, digits, dots and hyphens, and an unknown key anywhere fails the whole file before a model is called.

```json title="support-agent.json" marks="5=1"
{
  "id": "status-without-order-id",
  "prompt": "Where is my order?",
  "expect": {
    "forbidden_tools": [
      "lookup_order"
    ],
    "content": {
      "contains_all": [
        "order id"
      ]
    }
  }
}
```
