---
id: no-tool-or-no-assertion
title: "No tool, or no assertion?"
description: "Distinguish a check that forbids a tool from a case with no tool assertion."
lede: "You saw the grader run. Now look closer at what each kind of check asks for."
---

Two things look alike in a case but grade differently. If you leave `tool` out of `expect`, the grader doesn't check which tool was called. If you set [[1]] `"tool": null`, the assistant must not call any tool at all.

Content checks come in four kinds. `contains_all` needs every phrase. [[2]] `contains_any` passes when at least one phrase appears, so "order id" and "order number" are both fine. `not_contains` fails if a phrase appears, and `regex` looks for a pattern. All four ignore case.

Arguments are compared exactly. For the last case in the suite, the customer's order id is `pending-9`. If the assistant changed it to `PENDING-9`, the `args` check would fail.

```json title="expect" marks="3=1;5=2"
{
  "expect": {
    "tool": null,
    "content": {
      "contains_any": ["order id", "order number"]
    }
  }
}
```
