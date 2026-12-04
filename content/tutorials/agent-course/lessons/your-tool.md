---
id: your-tool
num: 8
finish: true
title: "Add your own tool"
mins: 4
lede: "Add a tool, give it an allow rule, and ask the model to use it. Then decide what it should never do."
quiz:
  q: What keeps your new tool checked and audited?
  opts:
  - Registering it with the model
  - Routing its execute through client.execute
  - A longer description
  - A higher max_iterations
  a: 1
  why: Any call that goes through the client is checked and recorded.
---

## Copy the pattern

Use `storyTool` from lesson 2 as the template: a name [[1]], an input schema [[2]], and an `execute` that goes through `client.execute` [[3]] so the check and the audit still happen.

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
```

Add its implementation to the client's executor and an allow rule to `evaluate`, or a Kei policy if you finished lesson 6. Try a prompt that asks the model to use it.

The model proposed; your rule decided; the record shows what happened and on whose authority. That is agent sovereignty, in about 35 minutes.
