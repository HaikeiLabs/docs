---
title: When to rerun your evals
description: "Which evals to run when a skill, prompt, coding agent, model or suite changes, and why each change can break an agent."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). Four kinds of change can break an agent that passed before.

| What changed | Why it can break the agent | What to run |
| --- | --- | --- |
| A skill, system prompt or tool description | The model reads these to decide which tool to call and how. One reworded sentence can change the first call. | The suites that cover that skill or agent, on the pull request that changes it. |
| The coding agent: Claude Code, Codex, OpenCode, Pi | Coding agents change how they find, load and show skills, and what they put in the system prompt. You do not choose when they update. | Every suite, on a schedule, so an update shows up within a day. |
| The model, or the model behind an endpoint | A new model, a new version under the same name, a different quantization or new server settings all change which tool gets called. This is drift. | Every suite against the new model before you switch, and on a schedule after. |
| The eval suite itself | A new or edited case needs to pass on every model you support. | That suite, on the pull request. |

Running on pull requests catches the changes you make. Running on a schedule catches the changes other people make to the coding agent and the model.

Skill evals, which check that a coding agent finds and follows a skill, run in a real coding agent. See [How Haikei evals work](/agentware/reference/how-haikei-evals-work) for how Haikei tests its own skills in each coding agent. The [GitHub Actions workflow](/agentware/guides/eval-workflow-model-matrix) runs agent suites with `agentware-evals`.
