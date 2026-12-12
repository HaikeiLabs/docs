---
title: Catch skill regressions
description: "Rerun your evals when a skill, prompt, coding agent or model changes. A copyable GitHub Actions workflow runs one suite across several model profiles."
type: read-and-use
product: agentware
section: guides
---

An agent that passed its evals last week can fail them today without anyone touching its code. A skill was reworded, the coding agent updated itself, or the model behind an endpoint changed. Evals catch this only if they run when those things change. This guide lists when to rerun, then gives a GitHub Actions workflow that runs one suite against several models, and the places it can run. If you have not written a suite yet, start with [Why deterministic evals](/guides/why-deterministic-evals/) and [How to run exported evals](/guides/run-exported-evals/).

A coding agent can set this up for you with the [`kei-eval-ci` Haikei Skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-eval-ci). Install it with the `haikei` router skill:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill kei-eval-ci -a claude-code -y
```

Replace `claude-code` with `codex`, `cursor`, `opencode`, or `pi`. For other ways to install, see [Install Haikei Skills in your coding assistant](/skills/).

## Quickstart

Rerun the same suites against every model you support, one model at a time, and compare. This assumes your suites are in `evals/suites/` and each model has a profile in `evals/model-profiles.yaml` (see [Profiles for each model](#profiles-for-each-model)), with each profile's base URL variable set:

```sh
for profile in my-model workers-ai-glm; do
  uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite evals/suites --profiles evals/model-profiles.yaml --model-profile "$profile" --out "eval-out/$profile" --threshold 0.9
done
```

Each model gets its own `eval-out/<profile>/benchmark.md`. A case that passes on one model and fails on another is drift; a case that fails on every model points at the prompt, a skill or a tool description. To run this on every pull request and every night, use [the workflow below](#a-workflow-with-a-model-matrix).

## When to rerun your evals

| What changed | Why it can break the agent | What to run |
| --- | --- | --- |
| A skill, system prompt or tool description | The model reads these to decide which tool to call and how. One reworded sentence can change the first call. | The suites that cover that skill or agent, on the pull request that changes it. |
| The coding agent: Claude Code, Codex, OpenCode, Pi | Coding agents change how they find, load and show skills, and what they put in the system prompt. You do not choose when they update. | Every suite, on a schedule, so an update shows up within a day. |
| The model, or the model behind an endpoint | A new model, a new version under the same name, a different quantization or new server settings all change which tool gets called. This is drift. | Every suite against the new model before you switch, and on a schedule after. |
| The eval suite itself | A new or edited case needs to pass on every model you support. | That suite, on the pull request. |

Running on pull requests catches the changes you make. Running on a schedule catches the changes other people make to the coding agent and the model.

Skill evals, which check that a coding agent finds and follows a skill, run in a real coding agent. See [How Haikei evals work](/agentware/reference/how-haikei-evals-work) for how Haikei tests its own skills in each coding agent. The workflow below runs agent suites with `agentware-evals`.

## Profiles for each model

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

**Cloudflare Workers AI** works as a model endpoint with the `openai` backend. Its OpenAI-compatible base URL is `https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1`, the model is the Workers AI model name, and the key is a Cloudflare API token with Workers AI access, passed in `OPENAI_API_KEY`. Workers AI answers HTTP 429 when you send too many requests at once, and the runner does not retry, so a throttled request fails its case. Keep `concurrency: 1` and run the profiles one at a time, as the workflow below does. Try one case on a new model first: not every model accepts every request the runner sends.

## A workflow with a model matrix

Save this as `.github/workflows/agent-evals.yaml`. It runs every suite in `evals/suites/` against each profile, on pull requests that change the agent and every night.

```yaml
name: Agent evals
on:
  pull_request:
    paths:
      - "evals/**"
      - "prompts/**"
      - "skills/**"
  schedule:
    - cron: "17 6 * * *" # nightly: catches coding agent and model changes
  workflow_dispatch:
permissions:
  contents: read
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

What each choice does:

- **One job per profile.** A failing model fails its own check, named after the profile, so you can see which model regressed.
- **`fail-fast: false`.** The other models still run when one fails.
- **`max-parallel: 1` and `--jobs 1`.** One request in flight at a time, which keeps a shared or rate-limited endpoint from failing cases with 429 errors.
- **Three repeats at night, one on pull requests.** Pull requests get a quick answer; the nightly run gives the steadier pass rate you compare over time.
- **Results kept for every run.** `benchmark.md` in each artifact lists the failed cases and their reasons.

Pull requests from forks get no secrets, so their eval jobs fail with exit code `2` instead of scoring anything. Run the workflow from branches in your own repository, or skip the job for forks.

## Choose where it runs

The runner needs to reach the model endpoint. That decides where the job runs.

| Option | When to use it | What to know |
| --- | --- | --- |
| GitHub-hosted runners | The simplest start, when every endpoint has a public HTTPS URL, such as Workers AI or another hosted API. | Nothing to operate. Secrets are repository or organization secrets. A model on your own network is not reachable. |
| Self-hosted runners on AWS | Models that run on your own network or GPUs, or when you need control over where traffic goes. | You operate the runners; the pattern below keeps them isolated. |
| Cloudflare Workers AI as the endpoint | You want hosted open models without running a GPU. It works from either runner type. | Rate limits: keep concurrency at 1 and run profiles one at a time. |

Haikei runs its own evals on **ephemeral self-hosted runners in a Kubernetes cluster on AWS**, using GitHub's Actions Runner Controller. The pattern:

- **A fresh runner for every job.** Each job gets a new runner pod that is deleted when the job ends, so nothing carries over from one pull request to the next.
- **One runner pool per model.** Each pool has its own runner label, and the workflow picks the label from the matrix (`runs-on: ${{ matrix.runner }}`). The pool's size matches what that model's endpoint can serve.
- **Secrets on the runner, not in the workflow.** The endpoint URL and key are synced from a secret manager into the runner's environment. The workflow reads environment variables and never fetches a secret itself.
- **Egress limited to the model.** A network policy lets the runner reach its model endpoint and little else.
- **Light jobs on a runner without secrets.** Picking which suites changed and posting the summary run on a plain runner, and pull requests from forks never run on the self-hosted pool.
- **Changed suites on pull requests, everything at night.** A pull request runs only the suites it touched, once per case. The nightly run covers every suite with three repeats and opens an issue when a suite drops below the threshold.

## Read a drop

When a run fails, the artifact for that profile tells you what changed:

- **One model dropped, the others did not.** The model or its server changed. Compare its `benchmark.md` with the last good run, then rerun the failed cases with `--case <id> --repeats 5` to see whether the failure is steady or occasional.
- **Every model dropped on the same cases.** The prompt, a skill or a tool description changed. Read the failure reasons: `invalid first call` means the agent picked a different tool or different arguments.
- **A run ended with exit code `2`.** Nothing was scored. The endpoint was unreachable, a variable was unset, or the suite did not load. Fix the setup before you read anything into the result.

## Next steps

- Write the cases: [Why deterministic evals](/guides/why-deterministic-evals/).
- Run one suite by hand first: [How to run exported evals](/guides/run-exported-evals/).
- Assign the model your agent uses in production: [Model profiles](/kei/runtime/model-profiles).
