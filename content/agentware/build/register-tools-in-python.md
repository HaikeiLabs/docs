---
title: Register tools from a Python agent
description: "Register the tools of a Python agent with Kei over the runtime socket, so your policies can allow or deny each one by name."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 82
nav_parent: agentware/build/python
---

This is step 2 of [Set up a Python agent](/agentware/build/python). Use `ToolSpec` with a `harness_executor` route. The tool name must match the name your agent authorizes:

```python
from haikeilabs.agentware import ToolSpec, serialize_tool_specs

async def register(client):
    specs = [
        ToolSpec(
            name="echo", description="Echo a message", service="minimal_harness",
            source="minimal_harness", operation_class="read",
            route={"harness_executor": {"executor": "minimal_harness", "registration": "echo"}},
        ),
        ToolSpec(
            name="delete_everything", description="Delete everything", service="minimal_harness",
            source="minimal_harness", operation_class="write",
            route={"harness_executor": {"executor": "minimal_harness", "registration": "delete_everything"}},
        ),
    ]
    return await client.register_tools(serialize_tool_specs(specs))
```

## Python helpers

The Python package provides optional helper types for assembling an agent: `HarnessContract`, `HarnessManifest`, and `validate_contract`. Python integrations can also use `KeiProxyEvaluator` and the runtime socket client. Verify exact signatures and behavior against the Python source and tests.

Next: [run the example against a real kei-proxy](/agentware/build/run-the-python-example#try-against-a-real-kei-proxy).
