---
title: Rerun your evals on every model
description: "Run the same eval suites against each model you support with one shell loop, and tell model drift from a prompt or skill problem."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). Rerun the same suites against every model you support, one model at a time, and compare. This assumes your suites are in `evals/suites/` and each model has a profile in `evals/model-profiles.yaml` (see [Write a profile for each eval model](/agentware/guides/eval-model-profiles)), with each profile's base URL variable set:

```sh
for profile in my-model workers-ai-glm; do
  uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite evals/suites --profiles evals/model-profiles.yaml --model-profile "$profile" --out "eval-out/$profile" --threshold 0.9
done
```

Each model gets its own `eval-out/<profile>/benchmark.md`. A case that passes on one model and fails on another is drift; a case that fails on every model points at the prompt, a skill or a tool description. To run this on every pull request and every night, use [the GitHub Actions workflow](/agentware/guides/eval-workflow-model-matrix).
