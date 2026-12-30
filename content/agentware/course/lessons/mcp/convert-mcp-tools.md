---
seo_title: "Describe MCP tools to OpenAI and Anthropic"
id: convert-mcp-tools
title: "How do you describe an MCP tool to OpenAI or Anthropic?"
description: "Convert an MCP tool declaration into a format a model can use."
lede: "Use the declaration you got from `tools/list`."
---

The name, description and rules for the arguments mean the same thing to both model APIs. Your agent puts them in the fields each API expects.

For OpenAI Chat Completions, wrap the declaration in `function` and copy the MCP tool’s `inputSchema` into `parameters` [[1]]. For Anthropic, put the same schema under `input_schema` next to the tool name [[2]]. In both cases, the agent can use the name in the model’s reply to call the right tool on the MCP server.

Agentware’s Go MCP server runs a process for each user. It sends calls through that user’s Agentware client, which checks whether the call is allowed and records the decision before the tool runs.

```python title="mcp_bridge.py" marks="4=1;8=2"
def mcp_to_openai(t):
    return {"type": "function", "function": {
        "name": t["name"], "description": t["description"],
        "parameters": t["inputSchema"]}}

def mcp_to_anthropic(t):
    return {"name": t["name"], "description": t["description"],
            "input_schema": t["inputSchema"]}
```
