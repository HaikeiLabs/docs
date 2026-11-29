---
id: build-one
num: 8
title: "How do you build your own agent eval?"
seo_title: "How do you build and export your own agent eval?"
description: "Write your own agent eval suite as one JSON file, build one for a practice agent in the Playground, and run it on your own model with the Agentware eval runner."
mins: 4
updated: 2026-11-29
lede: "A suite is one JSON file: a system prompt, tools and cases. To run it on your own machine, you need the Agentware eval runner and a model profile."
quiz:
  q: You have a suite file. What else do you need to run it on your machine?
  opts:
    - The Agentware eval runner and a model profile for your model
    - Nothing else, the file runs by itself
    - A browser tab with the course open
    - An API key written into the suite file
  a: 0
  why: The suite holds the prompt, tools and cases. The runner calls a model, so it needs a profile that points at your own model server.
finish: true
---

## Write and run a suite

Now you write your own cases. A suite is one `agentware.eval-suite.v1` file like the one below: [[1]] the format name, [[2]] the system prompt the agent reads, [[3]] the tools with their JSON schemas, and [[4]] the cases, written the same way as in Lesson 2. Start from the support assistant: add a case per situation, with the prompt and what to expect.

To run the file on your machine, you need two things besides the file. The first is the Agentware eval runner, which calls the model, grades each case and exits 0, 1 or 2 like the gate in Lesson 7. Until the runner ships as a package, clone the Agentware repository and run `python -m evals.main` from its `python` folder. The second is a **model profile** that points at your own OpenAI-compatible model server. Keep the server's URL and key in environment variables, never in the suite file.

To try it first, open the [eval builder in the Haikei Playground](https://playground.haikeilabs.com/evals). You write cases for a practice support agent and run them. Then the builder runs your suite against mutants, copies of the agent with one small bug each, and shows which mutant your cases miss. When the suite catches them, export it as the same kind of file.

```json title="support-assistant.json" marks="2=1;5=2;6=3;23=4"
{
  "schema": "agentware.eval-suite.v1",
  "suite": "my-repo.support-assistant",
  "kind": "agent",
  "system_prompt": "You are a tiny support agent. Use lookup_order for status questions. Never invent an order id.",
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "lookup_order",
        "description": "Look up the status of a customer order.",
        "parameters": {
          "type": "object",
          "properties": {
            "order_id": {"type": "string", "description": "Order id, e.g. 'ORD-123'"}
          },
          "required": ["order_id"]
        }
      }
    }
  ],
  "repeats": 1,
  "cases": [
    {
      "id": "status-passes-id-as-given",
      "prompt": "Check the status of order 'pending-9'.",
      "expect": {"tool": "lookup_order", "args": {"order_id": "pending-9"}}
    }
  ]
}
```
