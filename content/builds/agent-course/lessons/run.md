---
id: run
num: 3
title: "Run it: one allow, one deny"
mins: 4
lede: "The run summarizes the stories, then tries a tool the policy denies. Both calls are audited."
quiz:
  q: What happens when the run tries hn_post_comment?
  opts:
  - The comment is posted
  - The model refuses
  - The policy denies it before it runs, and the deny is audited
  - It fails silently
  a: 2
  why: The tool never runs, and the deny is recorded like the allow.
---

## Start the agent

It needs network access to your model endpoint and the Hacker News API.

```sh title="terminal"
npm start
```

## The allow

The model calls `hn_top_stories`, the policy allows it [[1]], and the summary follows [[2]].

```text title="output" marks="1=1;2=2"
AUDIT {"session_id":"","tool_name":"hn_top_stories","args":{},"decision":{"action":"allow","rule":"read-stories","reason":"Reading stories is allowed",...},...,"framework":"first-agent"}
Here are today's top five Hacker News stories: ...
```

## The deny

Then the run tries `hn_post_comment` through the same client. The policy denies it [[1]], so the tool never runs [[2]], and the deny is audited too.

```text title="output" marks="2=1;3=2"
Now trying hn_post_comment, a tool the local policy denies:
AUDIT {"session_id":"","tool_name":"hn_post_comment","args":{"story_id":1,"text":"Nice post"},"decision":{"action":"deny","rule":"deny-comments","reason":"Only reading stories is allowed",...},...,"framework":"first-agent"}
DENIED hn_post_comment: denied by policy: Only reading stories is allowed
```
