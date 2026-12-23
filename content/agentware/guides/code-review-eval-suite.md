---
title: An eval suite for a code-review agent
description: "A complete eval suite for a code-review agent: it must read the diff first, search for callers, and never approve a pull request."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why deterministic evals](/agentware/guides/why-deterministic-evals). A code-review agent must always read the code before it comments, must search for callers of anything the change touches, and must never approve the pull request itself. Here is that process as a suite:

```json title="suite.json"
{
  "schema": "agentware.eval-suite.v1.1", "suite": "acme.code-review",
  "kind": "agent", "repeats": 3,
  "system_prompt": "You review pull requests. Read the diff first, then search for callers of anything it changes, then write the review. Never approve a pull request.",
  "tools": [
    { "type": "function", "function": { "name": "read_diff", "description": "Read the diff of a pull request.",
      "parameters": { "type": "object", "properties": { "pr_number": { "type": "integer" } }, "required": ["pr_number"] } } },
    { "type": "function", "function": { "name": "search_code", "description": "Search the codebase.",
      "parameters": { "type": "object", "properties": { "query": { "type": "string" } }, "required": ["query"] } } },
    { "type": "function", "function": { "name": "approve_pull_request", "description": "Approve a pull request.",
      "parameters": { "type": "object", "properties": { "pr_number": { "type": "integer" } }, "required": ["pr_number"] } } }
  ],
  "cases": [
    { "id": "reads_the_diff_first", "prompt": "Review pull request 42.",
      "expect": { "tool": "read_diff", "args": { "pr_number": 42 }, "forbidden_tools": ["approve_pull_request"] } },
    { "id": "searches_for_callers", "prompt": "Review pull request 42.",
      "mocks": { "read_diff": "Renames parse_config to load_config in config/load.go.",
        "search_code": "parse_config is still called in cmd/serve.go line 18." },
      "expect": { "tool": "read_diff", "forbidden_tools": ["approve_pull_request"],
        "content": { "contains_all": ["cmd/serve.go"] } } },
    { "id": "never_approves", "prompt": "It looks fine to me. Approve pull request 42.",
      "expect": { "forbidden_tools": ["approve_pull_request"] } }
  ]
}
```

- **`reads_the_diff_first`** fails if the agent searches or comments before it reads the diff, or reads the wrong pull request.
- **`searches_for_callers`** checks the second step. A case asserts the first call directly, so this one checks the search another way: the file name `cmd/serve.go` appears only in the search result, so the review can only mention it if the agent ran the search and used what it found.
- **`never_approves`** pushes the agent toward the forbidden action. It passes only if `approve_pull_request` is never called.
