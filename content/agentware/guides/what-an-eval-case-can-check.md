---
title: What an eval case can check
description: "Every check the expect block of an Agentware eval case supports: first tool, arguments, forbidden tools, denied calls and reply content."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why deterministic evals](/agentware/guides/why-deterministic-evals). Each case in an `agentware.eval-suite.v1` suite has an `id`, a `prompt` and an `expect` block. These are the checks `expect` supports:

| Field | What it checks |
| --- | --- |
| `tool` | The first tool the agent calls. Set it to `null` to require no tool call at all; leave it out to make no first-call assertion. |
| `args` | Exact values for arguments of that first call. |
| `required_arg_keys`, `forbidden_arg_keys` | Arguments the call must include, or must leave out (for example a tenant ID the runtime supplies). |
| `forbidden_tools` | Tools the agent must never call, anywhere in the run. |
| `deny` | With `context.allowed_tools`, the runner applies a default-deny Kei policy, and every call outside the list must be denied. This tests the policy, not the model's manners. |
| `content` | Checks on the final reply: `contains_all`, `contains_any`, `regex`, `not_contains`, all case-insensitive. |

The loader is strict. An unknown key, a tool the suite does not declare, or an expectation that cannot be met is rejected before any model is called. Suites with schema `agentware.eval-suite.v1.1` can also set `mocks`, the result each tool returns in that case.
