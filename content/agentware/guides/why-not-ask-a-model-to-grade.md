---
title: Why not ask a model to grade?
description: "Four reasons a model is the wrong grader for an agent that follows a process, and what fixed rules give you instead."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why deterministic evals](/agentware/guides/why-deterministic-evals). A common way to test an agent is to show its answer to another model and ask whether it is good. That has its uses for open-ended writing. For a process-driven agent it tests the wrong thing, and it adds noise of its own:

- **It grades the words, not the actions.** A review that reads well can still have skipped the diff. The tool calls are the evidence of what the agent did.
- **The grader varies too.** A model grading a model gives a different score on the same answer from one run to the next, so you cannot tell whether a drop came from your change or from the grader.
- **It costs a second model call per case**, every time the suite runs.
- **A failure has no exact reason.** A rule that fails says which rule. A judge's score has to be interpreted.

Deterministic checks make the suite behave like the rest of your tests: same transcript, same verdict, and a reason you can act on.
