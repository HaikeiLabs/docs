---
title: How to run exported evals
description: "Run an eval suite exported from the Playground against your own model: on your machine, through a Kei model profile, from Pi, or in GitHub Actions."
type: read-and-use
product: agentware
nav_group: Guides
parts:
  - eval-export-files
  - run-an-eval-suite-locally
  - read-eval-results
  - evals-with-a-kei-model-profile
  - run-evals-from-pi
  - run-an-eval-suite-in-ci
---

The Playground eval builder exports your suite as files you can run anywhere with `agentware-evals`, the open-source runner in Agentware. For what a suite checks and why, read [Why deterministic evals](/agentware/guides/why-deterministic-evals).

## Quickstart

Put the three exported files in one folder. In `model-profiles.yaml`, set `model` to the name your server serves, then point the profile at your OpenAI-compatible endpoint and run one case, then the suite:

```sh
export MY_MODEL_BASE_URL="http://localhost:8000/v1"
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9 --case <case-id>
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9
```

Exit code `0` means the suite passed, `1` means it scored below 0.9, and `2` means nothing was scored, for example because the endpoint did not answer. Each failed case and its reason are in `eval-out/benchmark.md`.

## In this guide

- [What the export contains](/agentware/guides/eval-export-files) {#what-the-export-contains}
- [Run it on your machine](/agentware/guides/run-an-eval-suite-locally) {#run-it-on-your-machine}, step by step, and [read the results](/agentware/guides/read-eval-results)
- [Use a Kei model profile](/agentware/guides/evals-with-a-kei-model-profile) {#use-a-kei-model-profile}
- [Run it from Pi](/agentware/guides/run-evals-from-pi) {#run-it-from-pi}, or [in CI with GitHub Actions](/agentware/guides/run-an-eval-suite-in-ci) {#run-it-in-ci}

## Next steps

- Write more cases in the [Evaluate an AI agent course](/evals/course/).
- See how Haikei runs its own suites: [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
