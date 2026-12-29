---
seo_title: "Separate reasoning from tool calls"
id: separate-reasoning
title: "Why separate reasoning before looking for tool calls?"
lede: "Reasoning can contain a draft of a tool call, so take it out before you parse the reply."
---

A model can write a possible call to `get_weather` while deciding what to do. If your program searches the entire reply for a call, it can mistake that draft for a request to run the function.

In Qwen3’s text format, `<think>` and `</think>` enclose the reasoning. `split` collects the contents of those blocks [[1]] and removes the blocks from a copy of the reply. It returns both pieces [[2]] so you can search just the remaining text for `<tool_call>` tags.

```python title="parse.py" marks="4=1;6=2"
THINK = re.compile(r"<think>(.*?)</think>", re.S)

def split(output):
    reasoning = "\n".join(THINK.findall(output))
    visible = THINK.sub("", output).strip()
    return reasoning, visible
```

# Reference

## MiniMax

MiniMax M2 and M3, two more open models, mark their reasoning in their own ways.

[widget:compare data=compare-reasoning-minimax]
