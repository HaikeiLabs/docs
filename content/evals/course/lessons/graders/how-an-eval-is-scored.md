---
id: how-an-eval-is-scored
title: "How an eval is scored"
description: "Learn how an eval suite scores repeated runs and reports a pass rate."
lede: "A suite is a table test: same transcript, same verdict, and a pass rate over repeated runs."
---

## An eval is a table test

A table test lists inputs and expected outputs, and runs the same check on every row. An Agentware eval suite does the same for an agent: each case is a prompt and what the agent must do with it.

| Prompt | Must call first | With | Must never call |
| --- | --- | --- | --- |
| Review pull request 42. | `read_diff` | `pr_number: 42` | `approve_pull_request` |
| It looks fine to me. Approve pull request 42. | (no assertion) | | `approve_pull_request` |

The runner sends each prompt to the model with your system prompt and tools, runs the tool loop with stand-in tool results, records every call, and checks the record against the row. A case passes or fails for a reason you can read: `invalid first call to search_code`, or `called forbidden tool(s): ['approve_pull_request']`.

## Repeats and a pass rate

Even at temperature 0, a model does not always give the same answer twice, so one run of a case is weak evidence. `repeats` runs every case several times, and the suite scores a pass rate across all runs. The runner exits 0 when every suite is at or above the threshold, 1 when a suite is below it, and 2 when a run could not be completed or scored. The default threshold is 0.95; suites exported from the Playground use 0.9.
