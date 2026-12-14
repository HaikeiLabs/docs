---
id: tool-call
num: 1
title: "What is a tool call?"
seo_title: "How do LLM tool calls work? A tool call explained"
description: "Learn how LLM tool calls work: the model writes a request to run a function, your code runs it and sends back the result, and that loop is the whole agent."
parts:
  - why-another-turn
  - agent-loop
mins: 4
updated: 2026-11-27
lede: "A tool call is a message in which the model asks your code to run a function. The model only writes the request; your code runs the function and sends the result back."
quiz:
  q: Who runs get_weather?
  opts:
    - The model provider
    - "Your code, after reading the model's request"
    - The model itself
    - The tokenizer
  a: 1
  why: The model only writes the request. Your code runs it and sends back the result.
---

## How can a model look up the weather?

To answer “Do I need an umbrella in Tokyo?”, the model needs a weather report. You can give it a **tool**, a function your program makes available. A **tool call** is the model’s request to run that function with particular arguments.

Here `get_weather` accepts a city and an optional unit [[1]]. It looks up the city in a small table of sample weather [[2]] and returns a dictionary [[3]]. For Tokyo, the temperature is `22` and the sky is `rain`.

Your Python program runs the lookup. The model sees a description of the function and, once you send it back, the result.

```python title="tools.py" marks="1=1;3=2;4=3"
def get_weather(city: str, unit: str = "celsius") -> dict:
    fake = {"Tokyo": (22, "rain"), "Seoul": (17, "clear")}
    temp, sky = fake.get(city, (20, "unknown"))
    return {"city": city, "temp": temp, "sky": sky}
```
