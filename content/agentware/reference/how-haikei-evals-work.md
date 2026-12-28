---
title: How Haikei evals work
description: "How HaikeiLabs tests skills and agents: table-test cases, deterministic checks, the CI gate and nightly sweep, and the models that run them."
type: reference
product: agentware
nav_group: Reference
nav_order: 60
---

Haikei tests what it ships with two eval systems. Both grade with deterministic checks and no LLM judge. One tests skills: does a coding agent find, load and follow a [Haikei Skill](/skills/)? The other tests agents: does a model call the right tool with the right arguments?

| | Skill evals | Agentware evals |
| --- | --- | --- |
| Question | Does the skill change what the agent does? | Does the model call the right tool with the right arguments? |
| Cases | `evals.json` per skill in the HaikeiLabs/skills repo | `agentware.eval-suite.v1` suites in the repo that owns the agent |
| Runner | `scripts/run-evals.mjs` in HaikeiLabs/skills | `python -m evals.main` in HaikeiLabs/Agentware |
| What runs | A real coding agent, headless | The runner's own tool loop with mock executors |

## How each part works

- [Skill evals and agent evals](/agentware/reference/skill-and-agentware-evals): what [skill evals](/agentware/reference/skill-and-agentware-evals#skill-evals) {#skill-evals} and [Agentware evals](/agentware/reference/skill-and-agentware-evals#agentware-evals) {#agentware-evals} check.
- [Eval models and repeats](/agentware/reference/eval-models-and-repeats) {#models-and-determinism}: how the sampling is fixed, and why one miss is not a regression.
- [The eval CI gate](/agentware/reference/eval-ci-gate) {#the-ci-gate}: what runs on a pull request and at night, and how [long cases](/agentware/reference/eval-ci-gate#long-cases) {#long-cases} run.

## Run your own

Every skill in HaikeiLabs/skills ships its cases in `evals.json`; [docs/evals.md in that repository](https://github.com/HaikeiLabs/skills/blob/main/docs/evals.md) is the full write-up of the skill system, the model profiles and the gate. [HaikeiLabs/Agentware](https://github.com/HaikeiLabs/agentware) publishes the runner, the suite format and examples. To test an agent you build, see the table-test format in the Agentware repository, or start with [Get started with Agentware](/agentware/build/overview).
