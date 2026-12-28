---
title: Skill evals and agent evals
description: "What Haikei checks in a skill eval and in an Agentware agent eval, how each runner sets up a case, and what its exit codes mean."
type: reference
product: agentware
nav_group: Reference
nav_order: 61
nav_parent: agentware/reference/how-haikei-evals-work
---

Part of [How Haikei evals work](/agentware/reference/how-haikei-evals-work). Both systems grade with fixed rules, never with another model.

## Skill evals

Each case pairs a prompt with what a good answer contains. The `expectations` text documents the answer for humans. The `checks` are what gets scored: `contains_all`, `contains_any`, `regex`, `not_contains`, all case-insensitive, one check per expectation.

The runner creates two scratch projects per case, one with the skill installed and one without. Only the skill's teaching content is staged; the answer key never is. The sandbox denies shell, edits, web search, subagents and reads outside the scratch project, so the score measures what the skill teaches, not what the model can find on disk. The agent is headless OpenCode; `--harness claude`, `codex` and `pi` exist for local runs.

## Agentware evals

An Agentware suite maps prompts to expected tool calls: the first tool called, its exact arguments, required and forbidden argument keys, tools that must never be called, content checks on the reply, and deny cases. When a case sets `allowed_tools`, the runner builds a real default-deny Kei policy: a disallowed call is refused by the middleware, so a deny case tests the policy, not the model's manners.

The loader is strict: an unknown key or a deny case without `allowed_tools` is rejected before a model is called. There is no LLM grader. Exit codes: 0 every suite at or above threshold, 1 a suite below it, 2 a run that did not complete, never scored.
