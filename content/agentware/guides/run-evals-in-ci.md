---
title: Run evals in CI
description: "A GitHub Actions workflow that runs your eval suites on pull requests and nightly, the model profiles it uses, and where the runner should live."
type: read-and-use
product: agentware
nav_group: Guides
nav_order: 21
nav_parent: agentware/guides/run-evals-on-your-model
---

When your evals run in CI, a regression fails a check before it ships. This guide covers the workflow, the profiles it uses, where it runs, and what each choice does. To run a suite once on your machine first, see [Run evals on your model](/agentware/guides/run-evals-on-your-model). To compare models by hand and read a drop, see [Catch regressions](/agentware/guides/catch-regressions). Commit the suite files under `evals/`.

## The workflow

Save this as `.github/workflows/agent-evals.yaml`. It runs every suite in `evals/suites/` against each profile, on pull requests that change the agent and every night. `--suite` takes one `suite.json` file or a folder of suites.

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

Store the base URL and key as repository secrets. The workflow fails the check when the pass rate drops below the threshold. For a single model, set `profile: [my-model]` and drop the Workers AI lines. If your endpoint needs a key, use `backend: openai` in the profile and set `OPENAI_API_KEY` from your secret, for example `MY_MODEL_API_KEY`.

## What each choice does

- **One job per profile.** A failing model fails its own check, named after the profile, so you can see which model regressed.
- **`fail-fast: false`.** The other models still run when one fails.
- **`max-parallel: 1` and `--jobs 1`.** One request in flight at a time, which keeps a shared or rate-limited endpoint from failing cases with 429 errors.
- **Three repeats at night, one on pull requests.** Pull requests get a quick answer; the nightly run gives the steadier pass rate you compare over time.
- **Results kept for every run.** `benchmark.md` in each artifact lists the failed cases and their reasons.

Pull requests from forks get no secrets, so their eval jobs fail with exit code `2` instead of scoring anything. Run the workflow from branches in your own repository, or skip the job for forks.

## A profile for each model

Give each model a profile in `evals/model-profiles.yaml`. A profile names the environment variable that holds the endpoint, never the URL, so the file is safe to commit.

```yaml
profiles:
  my-model:
    # A model you serve yourself (vllm, llamacpp, ollama or lmstudio).
    backend: vllm
    model: your-model-name
    base_url_env: MY_MODEL_BASE_URL
    concurrency: 1
    temperature: 0
  workers-ai-qwen:
    # Cloudflare Workers AI through its OpenAI-compatible route.
    backend: openai
    model: "@cf/qwen/qwen3.8-27b"
    base_url_env: WORKERS_AI_BASE_URL
    concurrency: 1
    temperature: 0
  workers-ai-glm:
    backend: openai
    model: "@cf/zai-org/glm-5.3"
    base_url_env: WORKERS_AI_BASE_URL
    concurrency: 1
    temperature: 0
```

**Cloudflare Workers AI** works as a model endpoint with the `openai` backend. Its OpenAI-compatible base URL is `https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1`, the model is the Workers AI model name, and the key is a Cloudflare API token with Workers AI access, passed in `OPENAI_API_KEY`. Workers AI answers HTTP 429 when you send too many requests at once, and the runner does not retry, so a throttled request fails its case. Keep `concurrency: 1` and run the profiles one at a time, as the workflow above does. Try one case on a new model first: not every model accepts every request the runner sends.

## Choose where it runs

The runner needs to reach the model endpoint. That decides where the job runs.

| Option | When to use it | What to know |
| --- | --- | --- |
| GitHub-hosted runners | The simplest start, when every endpoint has a public HTTPS URL, such as Workers AI or another hosted API. | Nothing to operate. Secrets are repository or organization secrets. A model on your own network is not reachable. |
| Self-hosted runners on AWS | Models that run on your own network or GPUs, or when you need control over where traffic goes. | You operate the runners; [the pattern below](#self-hosted-runners-on-aws) keeps them isolated. |
| Cloudflare Workers AI as the endpoint | You want hosted open models without running a GPU. It works from either runner type. | Rate limits: keep concurrency at 1 and run profiles one at a time. |

## Self-hosted runners on AWS

Haikei runs its own evals on **ephemeral self-hosted runners in a Kubernetes cluster on AWS**, using GitHub's Actions Runner Controller. The pattern:

- **A fresh runner for every job.** Each job gets a new runner pod that is deleted when the job ends, so nothing carries over from one pull request to the next.
- **One runner pool per model.** Each pool has its own runner label, and the workflow picks the label from the matrix (`runs-on: ${{ matrix.runner }}`). The pool's size matches what that model's endpoint can serve.
- **Secrets on the runner, not in the workflow.** The endpoint URL and key are synced from a secret manager into the runner's environment. The workflow reads environment variables and never fetches a secret itself.
- **Egress limited to the model.** A network policy lets the runner reach its model endpoint and little else.
- **Light jobs on a runner without secrets.** Picking which suites changed and posting the summary run on a plain runner, and pull requests from forks never run on the self-hosted pool.
- **Changed suites on pull requests, everything at night.** A pull request runs only the suites it touched, once per case. The nightly run covers every suite with three repeats and opens an issue when a suite drops below the threshold.

## Next steps

- When to rerun and how to read a drop: [Catch regressions](/agentware/guides/catch-regressions).
- Run a suite once on your machine: [Run evals on your model](/agentware/guides/run-evals-on-your-model).
