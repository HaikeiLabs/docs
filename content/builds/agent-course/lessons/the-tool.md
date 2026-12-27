---
id: the-tool
num: 2
title: "How does the agent reach Hacker News?"
parts:
  - register-and-run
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
