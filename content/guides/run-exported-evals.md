---
title: How to run exported evals
description: "Run an eval suite exported from the Playground against your own model: on your machine, through a Kei model profile, from Pi, or in GitHub Actions."
type: read-and-use
product: agentware
section: guides
---

The Playground eval builder exports your suite as files you can run anywhere with `agentware-evals`, the open-source runner in Agentware. This guide shows how to run them against your own model on your machine, through a Kei model profile, from Pi, and in CI. For what a suite checks and why, read [Why deterministic evals](/guides/why-deterministic-evals/).

## Quickstart

Put the three exported files in one folder. In `model-profiles.yaml`, set `model` to the name your server serves, then point the profile at your OpenAI-compatible endpoint and run one case, then the suite:

```sh
export MY_MODEL_BASE_URL="http://localhost:8000/v1"
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9 --case <case-id>
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9
```

Exit code `0` means the suite passed, `1` means it scored below 0.9, and `2` means nothing was scored, for example because the endpoint did not answer. Each failed case and its reason are in `eval-out/benchmark.md`. The sections below explain each step.

## What the export contains

In the eval builder, open the export panel. It shows three files, each with **Copy** and **Download**. Put all three in one folder.

<!-- TODO(learn-dallin): name the export button once the Playground relabel ("Download as test file (.json)") ships; the guide does not quote a label until then. -->

| File | What it is |
| --- | --- |
| `suite.json` | The suite: schema `agentware.eval-suite.v1`, the system prompt, the tools and your cases. |
| `model-profiles.yaml` | One model profile, `my-model`, for you to point at your model. |
| `README.md` | The run command and what the result means. |

To edit the suite in the builder again later, paste `suite.json` into **Load a saved suite** in the same panel.

## Run it on your machine

You need [uv](https://docs.astral.sh/uv/) and a model behind an OpenAI-compatible API: vLLM, llama.cpp, Ollama, LM Studio, or a hosted provider.

1. Open `model-profiles.yaml` and set `backend` and `model`:

   ```yaml
   profiles:
     my-model:
       # vllm, llamacpp, ollama or lmstudio
       backend: vllm
       model: your-model-name
       # The variable that holds your OpenAI-compatible base URL (with /v1). Never the URL itself.
       base_url_env: MY_MODEL_BASE_URL
       concurrency: 1
       temperature: 0
   ```

   `model` is the ID your server serves; `curl "$MY_MODEL_BASE_URL/models"` lists them. The profile names the environment variable that holds the URL, never the URL, so the file is safe to commit.

2. Set the base URL, including `/v1`:

   ```sh
   export MY_MODEL_BASE_URL="http://localhost:8000/v1"
   ```

   For a hosted endpoint that needs an API key, set `backend: openai` and put the key in `OPENAI_API_KEY`; the runner sends it as a bearer token. The `vllm` backend sends no real key.

3. Run one case first, then the whole suite:

   ```sh
   uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9 --case <case-id>
   uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9
   ```

The results are in `./eval-out` as `benchmark.json` and `benchmark.md`, with each failed case and its reason. The exit code tells a script what happened:

| Exit code | Meaning |
| --- | --- |
| `0` | Every suite scored at or above the threshold. |
| `1` | A suite scored below the threshold. The results are written. |
| `2` | The run could not be completed or scored, for example because the endpoint did not answer. |

`--repeats 3` runs every case three times, which gives a steadier pass rate. `--timeout` sets the per-request timeout in seconds for a slow model.

## Use a Kei model profile

If your agent's model is set in Kei, the runner can use the same model profile instead of an endpoint you configure. Add a profile with `backend: kei`:

```yaml
profiles:
  team-model:
    backend: kei
    kei_model_profile: your-kei-profile-name
    concurrency: 1
    temperature: 0
```

The runner asks `kei-proxy serve` for the profile's endpoint and model over its local socket, so run it on a machine with a Kei runtime and set `KEI_RUNTIME_SOCKET_PATH` to the daemon's socket and `KEI_RUNTIME_TOKEN` from your secret store. If the profile's provider key is kept in your cloud's secret store, install the matching extra, for example `haikeilabs-agentware[evals,aws]`. Then pass `--model-profile team-model`. Any lookup failure stops the run with exit code `2` instead of scoring it. See [Model profiles](/kei/runtime/model-profiles).

## Run it from Pi

Pi can run the suite for you and help with the cases that fail. Put the three files in your project, then ask Pi to run the command from the export's `README.md`, read `eval-out/benchmark.md`, and explain each failed case.

Two things to know:

- **The suite tests your prompt, tools and model, not Pi.** The runner plays each case with its own tool loop and stand-in tool results. Pi only starts it and reads the results.
- **Kei sees the command.** With the `kei-lime-pi` extension installed, Pi's `bash` call to `uvx` is checked like any other. If your workspace has a policy that denies it, ask an administrator for a `shell:uvx` allow. See [Connect a harness to an agent](/kei/connect-your-harness/harness-setup).

## Run it in CI

Commit the three files under `evals/` and add a workflow. This one runs on a GitHub-hosted runner when a pull request changes the suite, and fails the check when the pass rate drops below 0.9:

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

Store the base URL and key as repository secrets. GitHub does not pass secrets to workflows triggered by pull requests from forks, so those runs fail with exit code `2` rather than scoring anything. The model endpoint must be reachable from the runner; a model on your own network needs a self-hosted runner. To run the suite against several models, on a schedule, see [Catch skill regressions](/guides/catch-skill-regressions/).

## Next steps

- Learn what each check means: [Why deterministic evals](/guides/why-deterministic-evals/).
- Write more cases in the [Evaluate an AI agent course](/evals/course/).
- See how Haikei runs its own suites: [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
