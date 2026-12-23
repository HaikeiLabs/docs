---
title: Read every tool call in one shape
description: "How Agentware returns every tool call as an id, a name and parsed arguments, and writes the result back in the format the model expects."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Agentware tool-call middleware](/agentware/guides/tool-call-middleware). Whatever the family and whichever mode, your loop gets a list of calls, each with an id, a tool name and the arguments as a parsed dictionary. Arguments that arrived as a JSON string are decoded; arguments that arrived as an object are used as they are.

```python
from haikeilabs.agentware.toolformat import get_formatter

fmt = get_formatter(model_name)                       # once, at build time
prompt_tools = fmt.format_tool_definitions(registry.all())

calls = fmt.parse_tool_calls(reply_text)              # text mode
for call in calls:
    tool, _ = registry.get(call.name)
    result = tool.execute(call.args)                  # args is a dict
    history.append(fmt.format_tool_result(call.name, result, call_id=call.id))
```

In native mode, `OpenAIBackend` returns the same three fields on `response.tool_calls` (`id`, `name`, `arguments`). Parsing fails closed: a call without a name, or with arguments that are not a JSON object, is rejected instead of being run with empty arguments. Check the arguments against the tool's schema before you run it.

The formatter also writes the result back the way the family expects: a `tool` message for OpenAI-style models, a `tool_result` block for Anthropic, `<tool_response>` tags for Qwen.

## Why one shape matters

- **Policies name a tool once.** A Kei policy allows or denies `tool:get_weather`, and the decision is the same whichever model asked for it. See [Policy and audit in Agentware](/agentware/build/policy-and-audit).
- **Evals check the same thing on every model.** An eval asserts which tool was called and with which arguments, so one suite runs against every model you are considering. See [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
- **Switching models is a configuration change.** Assign another Kei model profile, and the formatter for the new model is picked when the agent is built. Your tools and your loop stay the same. Rerun your evals after a switch: the format is handled, but how well a model picks tools is not. See [Choose a model for your agent](/kei/runtime/model-profiles).
