---
title: Catch regressions
description: "Rerun your evals when a skill, prompt, coding agent or model changes: compare models by hand, know when to rerun, and read a drop when a run fails."
type: read-and-use
product: agentware
nav_group: Guides
nav_order: 22
nav_parent: agentware/guides/run-evals-on-your-model
---

An agent that passed its evals last week can fail them today without anyone touching its code. A skill was reworded, the coding agent updated itself, or the model behind an endpoint changed. Evals catch this only if they run when those things change. This guide covers [comparing models by hand](#compare-your-models-by-hand) {#quickstart}, [when to rerun your evals](#when-to-rerun-your-evals), and [how to read a drop](#read-a-drop). To run the suites on pull requests and nightly, see [Run evals in CI](/agentware/guides/run-evals-in-ci). If you have not written a suite yet, start with [the agent evals course](/evals/course/), whose first lesson asks What should an agent eval check?, and [Run evals on your model](/agentware/guides/run-evals-on-your-model).

A coding agent can set this up for you with the [`kei-eval-ci` Haikei Skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-eval-ci). Install it with the `haikei` router skill:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill kei-eval-ci -a claude-code -y
```

Replace `claude-code` with `codex`, `opencode`, or `pi`. For other ways to install, see [Install Haikei Skills](/skills/).

## Compare your models by hand

Rerun the same suites against every model you support, one model at a time, and compare. This assumes your suites are in `evals/suites/` and each model has a profile in `evals/model-profiles.yaml` (see [Write a profile for each model](/agentware/guides/run-evals-in-ci#a-profile-for-each-model)), with each profile's base URL variable set:

```sh
for profile in my-model workers-ai-glm; do
  uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite evals/suites --profiles evals/model-profiles.yaml --model-profile "$profile" --out "eval-out/$profile" --threshold 0.9
done
```

Each model gets its own `eval-out/<profile>/benchmark.md`. A case that passes on one model and fails on another is drift; a case that fails on every model points at the prompt, a skill or a tool description. To run this on every pull request and every night, use [the GitHub Actions workflow](/agentware/guides/run-evals-in-ci#the-workflow).

## When to rerun your evals

Four kinds of change can break an agent that passed before.

| What changed | Why it can break the agent | What to run |
| --- | --- | --- |
| A skill, system prompt or tool description | The model reads these to decide which tool to call and how. One reworded sentence can change the first call. | The suites that cover that skill or agent, on the pull request that changes it. |
| The coding agent: Claude Code, Codex, OpenCode, Pi | Coding agents change how they find, load and show skills, and what they put in the system prompt. You do not choose when they update. | Every suite, on a schedule, so an update shows up within a day. |
| The model, or the model behind an endpoint | A new model, a new version under the same name, a different quantization or new server settings all change which tool gets called. This is drift. | Every suite against the new model before you switch, and on a schedule after. |
| The eval suite itself | A new or edited case needs to pass on every model you support. | That suite, on the pull request. |

Running on pull requests catches the changes you make. Running on a schedule catches the changes other people make to the coding agent and the model.

Skill evals, which check that a coding agent finds and follows a skill, run in a real coding agent. See [How Haikei evals work](/agentware/reference/how-haikei-evals-work) for how Haikei tests its own skills in each coding agent. The [GitHub Actions workflow](/agentware/guides/run-evals-in-ci#the-workflow) runs agent suites with `agentware-evals`.

## Read a drop

When a run fails, the artifact for that profile tells you what changed:

- **One model dropped, the others did not.** The model or its server changed. Compare its `benchmark.md` with the last good run, then rerun the failed cases with `--case <id> --repeats 5` to see whether the failure is steady or occasional.
- **Every model dropped on the same cases.** The prompt, a skill or a tool description changed. Read the failure reasons: `invalid first call` means the agent picked a different tool or different arguments.
- **A run ended with exit code `2`.** Nothing was scored. The endpoint was unreachable, a variable was unset, or the suite did not load. Fix the setup before you read anything into the result.

## Next steps

- Assign the model your agent uses in production: [Choose a model for your agent](/kei/runtime/model-profiles).
- Run the suites on pull requests and nightly: [Run evals in CI](/agentware/guides/run-evals-in-ci).
- Give each model its own profile: [A profile for each model](/agentware/guides/run-evals-in-ci#a-profile-for-each-model) {#profiles-for-each-model}.
- Add the GitHub Actions workflow: [Run evals in CI](/agentware/guides/run-evals-in-ci#the-workflow) {#a-workflow-with-a-model-matrix}.
- Pick where the workflow runs: [Choose where it runs](/agentware/guides/run-evals-in-ci#choose-where-it-runs) {#choose-where-it-runs}.
