---
id: register-and-run
title: "Register the tool and run the loop"
description: "Register the story-fetching tool so the example model can call it."
lede: "The client can fetch the stories. Now show the tool to the model."
---

## Register one tool

The model sees a name, a description [[1]] and an input schema [[2]]. When it asks for the tool, `execute` routes the call through `client.execute` [[3]], so the policy check and the audit happen on every call.

```typescript title="agent.ts" marks="3=1;4=2;6=3"
  const registry = new ToolRegistry();
  const storyTool = {
    name: 'hn_top_stories', description: 'Read the titles and URLs of the top five Hacker News stories.',
    inputSchema: () => ({ type: 'object', properties: {}, additionalProperties: false }),
    async execute(args: Record<string, unknown>) {
      const [data, success, error] = await client.execute('hn_top_stories', args, { trusted: false });
      return new Result(success, data, error);
    },
  };
  registry.register(storyTool);
```

## The loop

`AgentLoop` runs the model against the registry with a response validator and at most six iterations [[1]]. It asks one question [[2]].

```typescript title="agent.ts" marks="1=1;2=2"
  const loop = new AgentLoop({ backend, registry, validator: new ResponseValidator(registry.names()), max_iterations: 6 });
  const result = await loop.run('Use the available tool to answer the user.', "Summarize today's top five Hacker News stories.");
```
