---
id: send-the-result
title: "How do you send the result back to OpenAI?"
lede: "Include the model’s request and your tool’s result in the conversation you send next."
---

In this example, `MODEL` identifies the model, `URL` points to `/v1/chat/completions`, and `TOOLS` holds the declarations in OpenAI’s format.

First, save the entire assistant message [[1]] so the next request includes the original calls and their IDs. Decode each `function.arguments` string with `json.loads` [[2]] to get the dictionary that `run_tool` expects.

Run the function and copy the call’s ID into `tool_call_id` on the result message [[3]]. That keeps the Tokyo result paired with the Tokyo lookup even if the model also asked for Seoul. The step returns `True` when there were tool calls [[4]], telling the caller to send the updated history again.

```python title="openai_step.py" marks="4=1;6=2;8=3;9=4"
def step(messages):
    body = {"model": MODEL, "messages": messages, "tools": TOOLS}
    msg = requests.post(URL, json=body).json()["choices"][0]["message"]
    messages.append(msg)
    for call in msg.get("tool_calls") or []:
        args = json.loads(call["function"]["arguments"])
        out = run_tool(call["function"]["name"], args)
        messages.append({"role": "tool", "tool_call_id": call["id"], "content": out})
    return bool(msg.get("tool_calls"))
```

# Reference

## Full API reference

Every tool-related field for both APIs, plus raw `/v1/completions`, where you build the prompt yourself.

[widget:api data=api-chat]
