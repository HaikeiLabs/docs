---
title: Eval models and repeats
description: "The sampling settings Haikei uses for each eval model, and why a suite is scored over several runs of each case."
type: reference
product: agentware
nav_group: Reference
nav_order: 62
nav_parent: agentware/reference/how-haikei-evals-work
---

Part of [How Haikei evals work](/agentware/reference/how-haikei-evals-work). The checks are deterministic; the answers are sampled. The model profiles fix the sampling:

- GLM-5.3-Flash samples at temperature 0 with a fixed seed (42), thinking on.
- Qwen3.8-27B uses its recommended thinking-mode sampling (temperature 0.6, top_p 0.95, top_k 20) with the same seed, because greedy sampling makes it loop with thinking on.

A run can still miss a check and a rerun can pass. The nightly sweep repeats each case 3 times and averages: a suite scores passed runs over total runs. One miss is not a regression; what matters is whether the same case fails across runs.
