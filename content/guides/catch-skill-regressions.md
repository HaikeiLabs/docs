---
title: Catch skill regressions
description: "Rerun your evals when a skill, prompt, coding agent or model changes. A copyable GitHub Actions workflow runs one suite across several model profiles."
type: read-and-use
product: agentware
parts:
  - rerun-evals-on-every-model
  - when-to-rerun-evals
  - eval-model-profiles
  - eval-workflow-model-matrix
  - eval-workflow-choices
  - where-to-run-evals
  - self-hosted-eval-runners
  - read-an-eval-drop
section: guides
---

An agent that passed its evals last week can fail them today without anyone touching its code. A skill was reworded, the coding agent updated itself, or the model behind an endpoint changed. Evals catch this only if they run when those things change. This guide covers when to rerun, a GitHub Actions workflow that runs one suite against several models, and where to run it. If you have not written a suite yet, start with [Why deterministic evals](/guides/why-deterministic-evals/) and [How to run exported evals](/guides/run-exported-evals/).

A coding agent can set this up for you with the [`kei-eval-ci` Haikei Skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-eval-ci). Install it with the `haikei` router skill:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill kei-eval-ci -a claude-code -y
```

Replace `claude-code` with `codex`, `cursor`, `opencode`, or `pi`. For other ways to install, see [Install Haikei Skills](/skills/).

## In this guide

1. [Compare your models by hand](/guides/rerun-evals-on-every-model/) {#quickstart} with one loop.
2. Know [when to rerun your evals](/guides/when-to-rerun-evals/) {#when-to-rerun-your-evals}.
3. [Write a profile for each model](/guides/eval-model-profiles/) {#profiles-for-each-model}.
4. [Add the GitHub Actions workflow](/guides/eval-workflow-model-matrix/) {#a-workflow-with-a-model-matrix}, and see [why it is set up that way](/guides/eval-workflow-choices/).
5. [Choose where it runs](/guides/where-to-run-evals/) {#choose-where-it-runs}, such as [self-hosted runners](/guides/self-hosted-eval-runners/).
6. [Read a drop](/guides/read-an-eval-drop/) {#read-a-drop} when a run fails.

## Next steps

- Assign the model your agent uses in production: [Choose a model for your agent](/kei/runtime/model-profiles).
