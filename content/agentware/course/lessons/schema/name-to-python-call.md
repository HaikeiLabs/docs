---
id: name-to-python-call
title: "How does a tool name become a Python call?"
lede: "The model has your tool declaration. When it asks for a tool by name, your program runs the matching function."
---

Your program needs a way to turn the string `get_weather` into the function you wrote. A **registry** is the dictionary that pairs each available name with its function.

When the model asks for a tool, `run_tool` looks up its name [[1]]. For a known name, `fn(**args)` passes the arguments by keyword [[2]]. A request with `city` set to `Tokyo` becomes `get_weather(city="Tokyo")`.

An unknown name produces an error message in JSON. If a required argument is missing, Python raises `TypeError`, which this code also returns as JSON [[3]]. The next time you call the model, it can read the error and try again.

```python title="tools.py" marks="4=1;8=2;10=3"
REGISTRY = {"get_weather": get_weather}

def run_tool(name, args):
    fn = REGISTRY.get(name)
    if fn is None:
        return json.dumps({"error": f"unknown tool {name}"})
    try:
        return json.dumps(fn(**args))
    except TypeError as e:
        return json.dumps({"error": str(e)})
```
