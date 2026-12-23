---
title: Run evals on several models in CI
description: "A copyable GitHub Actions workflow that runs every eval suite against several model profiles, on pull requests and every night."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). Save this as `.github/workflows/agent-evals.yaml`. It runs every suite in `evals/suites/` against each profile, on pull requests that change the agent and every night. See [what each choice does](/agentware/guides/eval-workflow-choices).

```yaml title=".github/workflows/agent-evals.yaml"
name: Agent evals
on:
  pull_request: { paths: ["evals/**", "prompts/**", "skills/**"] }
  schedule:
    - cron: "17 6 * * *" # nightly: catches coding agent and model changes
  workflow_dispatch:
permissions: { contents: read }
jobs:
  evals:
    name: evals (${{ matrix.profile }})
    runs-on: ubuntu-latest
    timeout-minutes: 90
    strategy:
      fail-fast: false # one model failing does not cancel the others
      max-parallel: 1 # one profile at a time: hosted endpoints rate-limit
      matrix:
        profile: [my-model, workers-ai-qwen, workers-ai-glm]
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: astral-sh/setup-uv@1c37ad07a6a961277cf70c0d37d6f313000f5884 # v10.3.0
      - name: Run the suites
        env:
          MY_MODEL_BASE_URL: ${{ secrets.MY_MODEL_BASE_URL }}
          WORKERS_AI_BASE_URL: https://api.cloudflare.com/client/v4/accounts/${{ secrets.CLOUDFLARE_ACCOUNT_ID }}/ai/v1
          # Send the Cloudflare token only to the Workers AI profiles.
          OPENAI_API_KEY: ${{ startsWith(matrix.profile, 'workers-ai') && secrets.CLOUDFLARE_API_TOKEN || '' }}
          REPEATS: ${{ github.event_name == 'schedule' && '3' || '1' }}
        run: >-
          uvx --from "haikeilabs-agentware[evals]" agentware-evals
          --suite evals/suites --profiles evals/model-profiles.yaml
          --model-profile "${{ matrix.profile }}" --jobs 1 --repeats "$REPEATS"
          --out "eval-out/${{ matrix.profile }}" --threshold 0.9
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always()
        with:
          name: eval-results-${{ matrix.profile }}
          path: eval-out/
```
