---
title: Run evals on self-hosted runners
description: "The pattern Haikei uses to run evals on short-lived, isolated runners in Kubernetes that reach only the model they test."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). Haikei runs its own evals on **ephemeral self-hosted runners in a Kubernetes cluster on AWS**, using GitHub's Actions Runner Controller. The pattern:

- **A fresh runner for every job.** Each job gets a new runner pod that is deleted when the job ends, so nothing carries over from one pull request to the next.
- **One runner pool per model.** Each pool has its own runner label, and the workflow picks the label from the matrix (`runs-on: ${{ matrix.runner }}`). The pool's size matches what that model's endpoint can serve.
- **Secrets on the runner, not in the workflow.** The endpoint URL and key are synced from a secret manager into the runner's environment. The workflow reads environment variables and never fetches a secret itself.
- **Egress limited to the model.** A network policy lets the runner reach its model endpoint and little else.
- **Light jobs on a runner without secrets.** Picking which suites changed and posting the summary run on a plain runner, and pull requests from forks never run on the self-hosted pool.
- **Changed suites on pull requests, everything at night.** A pull request runs only the suites it touched, once per case. The nightly run covers every suite with three repeats and opens an issue when a suite drops below the threshold.
