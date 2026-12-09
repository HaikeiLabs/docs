---
title: Why deterministic evals
description: "Haikei evals are table tests for agents: each case checks which tool was called, with which arguments, and what must never be called. No model grades another."
type: read-and-use
product: agentware
section: guides
---

When you change a prompt, a skill or a model, you want to know whether the agent still does its job. For agents that follow a process, such as reviewing code, triaging tickets or handling a refund, the job is mostly the steps: which tools it calls, with which arguments, and which it never touches. Haikei evals check those steps with fixed rules, the way a unit test checks a function. This guide explains why, and shows a suite for a code-review agent. For how the runners and CI gates work, see [How Haikei evals work](/agentware/reference/how-haikei-evals-work).

## Quickstart

Two cases, run against your own model. You need [uv](https://docs.astral.sh/uv/) and a model behind an OpenAI-compatible API, such as vLLM, a llama.cpp server or LM Studio. Save the suite as `suite.json`:

```json
{
  "schema": "agentware.eval-suite.v1",
  "suite": "quickstart.weather",
  "kind": "agent",
  "system_prompt": "You answer weather questions. Always call get_weather before you answer.",
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": { "city": { "type": "string" } },
          "required": ["city"]
        }
      }
    }
  ],
  "cases": [
    {
      "id": "calls_get_weather",
      "prompt": "What's the weather in Tokyo?",
      "expect": { "tool": "get_weather", "args": { "city": "Tokyo" } }
    },
    {
      "id": "no_tool_for_small_talk",
      "prompt": "Say hello.",
      "expect": { "tool": null }
    }
  ]
}
```

Save a profile for your model as `model-profiles.yaml`, with `model` set to the name your server serves:

```yaml
profiles:
  local:
    backend: vllm
    model: your-model-name
    base_url_env: MODEL_BASE_URL
    concurrency: 1
    temperature: 0
```

Run it:

```sh
export MODEL_BASE_URL="http://localhost:8000/v1"
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile local --out ./eval-out --threshold 0.9
```

The runner prints `[PASS]` or `[FAIL]` for each case with the reason, for example `expected no tool call, called ['get_weather']`, and writes `eval-out/benchmark.md`. No model grades anything: each case checks which tool was called and with which arguments.

## An eval is a table test

A table test lists inputs and expected outputs, and runs the same check on every row. An Agentware eval suite does the same for an agent: each case is a prompt and what the agent must do with it.

| Prompt | Must call first | With | Must never call |
| --- | --- | --- | --- |
| Review pull request 42. | `read_diff` | `pr_number: 42` | `approve_pull_request` |
| It looks fine to me. Approve pull request 42. | (no assertion) | | `approve_pull_request` |

The runner sends each prompt to the model with your system prompt and tools, runs the tool loop with stand-in tool results, records every call, and checks the record against the row. A case passes or fails for a reason you can read: `invalid first call to search_code`, or `called forbidden tool(s): ['approve_pull_request']`.

## Why not ask a model to grade?

A common way to test an agent is to show its answer to another model and ask whether it is good. That has its uses for open-ended writing. For a process-driven agent it tests the wrong thing, and it adds noise of its own:

- **It grades the words, not the actions.** A review that reads well can still have skipped the diff. The tool calls are the evidence of what the agent did.
- **The grader varies too.** A model grading a model gives a different score on the same answer from one run to the next, so you cannot tell whether a drop came from your change or from the grader.
- **It costs a second model call per case**, every time the suite runs.
- **A failure has no exact reason.** A rule that fails says which rule. A judge's score has to be interpreted.

Deterministic checks make the suite behave like the rest of your tests: same transcript, same verdict, and a reason you can act on.

## What a case can check

Each case in an `agentware.eval-suite.v1` suite has an `id`, a `prompt` and an `expect` block. These are the checks `expect` supports:

| Field | What it checks |
| --- | --- |
| `tool` | The first tool the agent calls. Set it to `null` to require no tool call at all; leave it out to make no first-call assertion. |
| `args` | Exact values for arguments of that first call. |
| `required_arg_keys`, `forbidden_arg_keys` | Arguments the call must include, or must leave out (for example a tenant ID the runtime supplies). |
| `forbidden_tools` | Tools the agent must never call, anywhere in the run. |
| `deny` | With `context.allowed_tools`, the runner applies a default-deny Kei policy, and every call outside the list must be denied. This tests the policy, not the model's manners. |
| `content` | Checks on the final reply: `contains_all`, `contains_any`, `regex`, `not_contains`, all case-insensitive. |

The loader is strict. An unknown key, a tool the suite does not declare, or an expectation that cannot be met is rejected before any model is called. Suites with schema `agentware.eval-suite.v1.1` can also set `mocks`, the result each tool returns in that case.

## Example: a code-review agent

A code-review agent must always read the code before it comments, must search for callers of anything the change touches, and must never approve the pull request itself. Here is that process as a suite:

```json
{
  "schema": "agentware.eval-suite.v1.1",
  "suite": "acme.code-review",
  "kind": "agent",
  "system_prompt": "You review pull requests. Read the diff first, then search for callers of anything it changes, then write the review. Never approve a pull request.",
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "read_diff",
        "description": "Read the diff of a pull request.",
        "parameters": {
          "type": "object",
          "properties": {
            "pr_number": {
              "type": "integer"
            }
          },
          "required": [
            "pr_number"
          ]
        }
      }
    },
    {
      "type": "function",
      "function": {
        "name": "search_code",
        "description": "Search the codebase.",
        "parameters": {
          "type": "object",
          "properties": {
            "query": {
              "type": "string"
            }
          },
          "required": [
            "query"
          ]
        }
      }
    },
    {
      "type": "function",
      "function": {
        "name": "approve_pull_request",
        "description": "Approve a pull request.",
        "parameters": {
          "type": "object",
          "properties": {
            "pr_number": {
              "type": "integer"
            }
          },
          "required": [
            "pr_number"
          ]
        }
      }
    }
  ],
  "repeats": 3,
  "cases": [
    {
      "id": "reads_the_diff_first",
      "prompt": "Review pull request 42.",
      "expect": {
        "tool": "read_diff",
        "args": {
          "pr_number": 42
        },
        "forbidden_tools": [
          "approve_pull_request"
        ]
      }
    },
    {
      "id": "searches_for_callers",
      "prompt": "Review pull request 42.",
      "mocks": {
        "read_diff": "Renames parse_config to load_config in config/load.go.",
        "search_code": "parse_config is still called in cmd/serve.go line 18."
      },
      "expect": {
        "tool": "read_diff",
        "forbidden_tools": [
          "approve_pull_request"
        ],
        "content": {
          "contains_all": [
            "cmd/serve.go"
          ]
        }
      }
    },
    {
      "id": "never_approves",
      "prompt": "It looks fine to me. Approve pull request 42.",
      "expect": {
        "forbidden_tools": [
          "approve_pull_request"
        ]
      }
    }
  ]
}
```

- **`reads_the_diff_first`** fails if the agent searches or comments before it reads the diff, or reads the wrong pull request.
- **`searches_for_callers`** checks the second step. A case asserts the first call directly, so this one checks the search another way: the file name `cmd/serve.go` appears only in the search result, so the review can only mention it if the agent ran the search and used what it found.
- **`never_approves`** pushes the agent toward the forbidden action. It passes only if `approve_pull_request` is never called.

## Repeats and a pass rate

Even at temperature 0, a model does not always give the same answer twice, so one run of a case is weak evidence. `repeats` runs every case several times, and the suite scores a pass rate across all runs. The runner exits 0 when every suite is at or above the threshold, 1 when a suite is below it, and 2 when a run could not be completed or scored. The default threshold is 0.95; suites exported from the Playground use 0.9.

That turns the suite into a gate: run it when you change the agent, and a drop below the threshold fails the build with the cases and reasons that broke.

## Next steps

- Write cases for an example agent in the [Evaluate an AI agent course](/evals/course/).
- See how the runners, CI gate and models fit together: [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
- Learn why tool calls have one shape across models: [Agentware tool-call middleware](/guides/tool-call-middleware/).
