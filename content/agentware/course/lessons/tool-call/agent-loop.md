---
id: agent-loop
title: "What makes this loop an agent?"
description: "See the code that sends tool results back to a model and keeps an agent loop running."
lede: "You watched the requests go back and forth. This is the code that keeps them going."
---

An agent can use one reply to decide what to do next. This loop starts with a **history**, the messages so far. `system` holds instructions for the model, and `question` holds the user’s request.

Send the history and the available tools to the model [[1]]. If the reply has no tool calls [[2]], return its text to the user. Otherwise, visit each requested call [[3]], run the named function with its arguments, and append the result [[4]] so the next request includes it.

```python title="loop.py" marks="3=1;4=2;6=3;7=4"
history = [system, question]
while True:
    reply = call_model(history, tools)
    if not reply.tool_calls:
        return reply.text
    for call in reply.tool_calls:
        history.append(run_tool(call.name, call.args))
```
