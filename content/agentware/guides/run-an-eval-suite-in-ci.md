---
title: Run an exported eval in CI
description: "A complete GitHub Actions workflow that runs an exported eval suite on pull requests and fails the check when the pass rate drops."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). Commit the three files under `evals/` and add a GitHub Actions workflow. This one runs on a GitHub-hosted runner when a pull request changes the suite, and fails the check when the pass rate drops below 0.9:

```yaml
name: Agent evals
on:
  pull_request:
    paths: ["evals/**"]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  evals:
    runs-on: ubuntu-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: astral-sh/setup-uv@1c37ad07a6a961277cf70c0d37d6f313000f5884 # v10.3.0
      - name: Run the suite
        env:
          MY_MODEL_BASE_URL: ${{ secrets.MY_MODEL_BASE_URL }}
          OPENAI_API_KEY: ${{ secrets.MY_MODEL_API_KEY }}
        run: >-
          uvx --from "haikeilabs-agentware[evals]" agentware-evals
          --suite evals/suite.json --profiles evals/model-profiles.yaml
          --model-profile my-model --repeats 3 --out ./eval-out --threshold 0.9
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always()
        with:
          name: eval-results
          path: eval-out/
```

Store the base URL and key as repository secrets. GitHub does not pass secrets to workflows triggered by pull requests from forks, so those runs fail with exit code `2` rather than scoring anything. The model endpoint must be reachable from the runner; a model on your own network needs a self-hosted runner. To run the suite against several models, on a schedule, see [Catch skill regressions](/agentware/guides/catch-skill-regressions).
