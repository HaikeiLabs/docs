---
title: Why deterministic evals
description: "Haikei evals are table tests for agents: each case checks which tool was called, with which arguments, and what must never be called. No model grades another."
type: read-and-use
product: agentware
nav_group: Guides
parts:
  - how-an-eval-is-scored
  - run-your-first-eval
  - what-an-eval-case-can-check
  - code-review-eval-suite
  - why-not-ask-a-model-to-grade
---

When you change a prompt, a skill or a model, you want to know whether the agent still does its job. For agents that follow a process, such as reviewing code, triaging tickets or handling a refund, the job is mostly the steps: which tools it calls, with which arguments, and which it never touches. Haikei evals check those steps with fixed rules, the way a unit test checks a function. This guide explains why. For how the runners and CI gates work, see [How Haikei evals work](/agentware/reference/how-haikei-evals-work).

## In this guide

- [An eval is a table test](/agentware/guides/how-an-eval-is-scored#an-eval-is-a-table-test) {#an-eval-is-a-table-test}, scored over [repeats and a pass rate](/agentware/guides/how-an-eval-is-scored#repeats-and-a-pass-rate) {#repeats-and-a-pass-rate}.
- [Run your first eval](/agentware/guides/run-your-first-eval) {#quickstart}: two cases against your own model.
- [What an eval case can check](/agentware/guides/what-an-eval-case-can-check) {#what-a-case-can-check}: every field in `expect`.
- [A suite for a code-review agent](/agentware/guides/code-review-eval-suite) {#example-a-code-review-agent}, case by case.
- [Why not ask a model to grade?](/agentware/guides/why-not-ask-a-model-to-grade) {#why-not-ask-a-model-to-grade} Four reasons to use fixed rules.

## Next steps

- Write cases for an example agent in the [Evaluate an AI agent course](/evals/course/).
- See how the runners, CI gate and models fit together: [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
- Learn why tool calls have one shape across models: [Agentware tool-call middleware](/agentware/guides/tool-call-middleware).
