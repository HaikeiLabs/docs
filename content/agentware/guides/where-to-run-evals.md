---
title: Choose where your evals run
description: "Compare GitHub-hosted runners, self-hosted runners on AWS and Cloudflare Workers AI endpoints for running agent evals."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). The runner needs to reach the model endpoint. That decides where the job runs.

| Option | When to use it | What to know |
| --- | --- | --- |
| GitHub-hosted runners | The simplest start, when every endpoint has a public HTTPS URL, such as Workers AI or another hosted API. | Nothing to operate. Secrets are repository or organization secrets. A model on your own network is not reachable. |
| Self-hosted runners on AWS | Models that run on your own network or GPUs, or when you need control over where traffic goes. | You operate the runners; [this pattern](/agentware/guides/self-hosted-eval-runners) keeps them isolated. |
| Cloudflare Workers AI as the endpoint | You want hosted open models without running a GPU. It works from either runner type. | Rate limits: keep concurrency at 1 and run profiles one at a time. |
