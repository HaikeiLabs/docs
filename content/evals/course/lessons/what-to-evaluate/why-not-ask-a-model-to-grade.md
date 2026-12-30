---
id: why-not-ask-a-model-to-grade
title: "Why not ask a model to grade?"
description: "Learn why a model judge can miss agent actions and add noise to eval results."
lede: "A judge model grades the words, not the actions, and adds noise of its own."
---

When you change a prompt, a skill or a model, you want to know whether the agent still does its job. For an agent that follows a process, such as reviewing code, triaging tickets or handling a refund, the job is mostly the steps: which tools it calls, with which arguments, and which it never touches. Evals check those steps with fixed rules, the way a unit test checks a function.

A common alternative is to show the answer to another model and ask whether it is good. That has its uses for open-ended writing. For a process-driven agent it tests the wrong thing, and it adds noise of its own:

- **It grades the words, not the actions.** A review that reads well can still have skipped the diff. The tool calls are the evidence of what the agent did.
- **The grader varies too.** A model grading a model gives a different score on the same answer from one run to the next, so you cannot tell whether a drop came from your change or from the grader.
- **It costs a second model call per case**, every time the suite runs.
- **A failure has no exact reason.** A rule that fails says which rule. A judge's score has to be interpreted.
