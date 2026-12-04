---
id: the-tool
num: 2
title: "How does the agent reach Hacker News?"
mins: 4
lede: "Three pieces do the work: an audited tool client that fetches the stories, a registry with one tool, and the agent loop."
quiz:
  q: Why does execute go through client.execute?
  opts:
  - It is faster
  - So the policy check and the audit run on every call
  - The model requires it
  - To cache the stories
  a: 1
  why: Routing through the client is what puts every call in front of the policy and into the audit record.
---

## The client fetches the stories

`AuditedToolClient` [[1]] runs every tool call. Its executor only knows one tool [[2]]: it reads the top-stories list [[3]] and returns the first five titles and URLs [[4]].

```typescript title="agent.ts" marks="1=1;2=2;8=3;10=4"
  const client = new AuditedToolClient('first-agent', async (name) => {
    if (name !== 'hn_top_stories') return [null, false, 'unknown tool'];
    const read = async (url: string) => {
      const response = await fetchStories(url);
      if (!response.ok) throw new Error(`Hacker News returned HTTP ${response.status}`);
      return response.json();
    };
    const ids = await read(`${base}/topstories.json`);
    if (!Array.isArray(ids)) throw new Error('Invalid Hacker News story list');
    const stories = await Promise.all(ids.slice(0, 5).map((id) => read(`${base}/item/${id}.json`)));
```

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
