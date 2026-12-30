---
id: checks-code-can-grade
title: "Which checks can code grade?"
description: "Check an assistant’s decision with code in an agent eval."
lede: "You know what the assistant decided. Now check that decision with two lines of code."
---

Code can compare exact values: the tool name [[1]] and the order id [[2]]. A swapped digit, ORD-132, fails the second check. `decide` asks the model for one decision, and `model` here is a **scripted model**: a stand-in that returns an answer prepared in advance, so the test runs without a model server.

"Friendly", "helpful" and "clear" are judgments. Code can't compare them with a value. The evals in this course use only checks code can run: the tool, its arguments, and words that must or must not appear in the reply. They use no judge model, which is a second model asked to grade the first one's answer.

```python title="test_agent.py" marks="2=1;3=2"
result = decide("Where is my order ORD-123?", model)
assert result["tool"] == "lookup_order"
assert result["args"] == {"order_id": "ORD-123"}
```

To run a suite against your own model, see [Write your first suite](/agentware/guides/run-evals-on-your-model#write-your-own-suite). The full list of checks `expect` supports, with [a suite for a code-review agent](/agentware/guides/eval-suite-reference#a-complete-example-a-code-review-agent), is in [What a case can check](/agentware/guides/eval-suite-reference#what-a-case-can-check).
