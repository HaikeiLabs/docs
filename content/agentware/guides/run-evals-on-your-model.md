---
title: Run evals on your model
description: "Run an eval suite against your own model: the suite files, the model profile, the run command, the results and exit codes, and how to run it from Pi."
type: read-and-use
product: agentware
nav_group: Guides
nav_order: 20
---

You can run any eval suite — one you export from the Playground eval builder, or one you write yourself — against your own model with `agentware-evals`, the open-source runner in Agentware. For what a suite checks and why, read [the agent evals course](/evals/course/), starting with the lesson called "What should an agent eval check?"

## What you need

[uv](https://docs.astral.sh/uv/) and a model behind an OpenAI-compatible API: vLLM, llama.cpp, Ollama, LM Studio, or a hosted provider. If your agent's model is set in Kei, you can skip the endpoint and use the Kei model profile instead (see below).

## Get the suite files

In the Playground eval builder, select **Download as test file (.json)** to open the export panel. It shows three files, each with **Copy** and **Download**. Put all three in one folder.

| File | What it is |
| --- | --- |
| `suite.json` | The suite: schema `agentware.eval-suite.v1`, the system prompt, the tools and your cases. |
| `model-profiles.yaml` | One model profile, `my-model`, for you to point at your model. |
| `README.md` | The run command and what the result means. |

To edit the suite in the builder again later, paste `suite.json` into **Load a saved suite** in the same panel.

### Write your own suite {#write-your-own-suite}

If you do not have an export, save this two-case suite as `suite.json` and point a profile at your model:

```json title="suite.json"
{
  "schema": "agentware.eval-suite.v1", "suite": "quickstart.weather", "kind": "agent",
  "system_prompt": "You answer weather questions. Always call get_weather before you answer.",
  "tools": [{ "type": "function", "function": {
    "name": "get_weather", "description": "Get the current weather for a city.",
    "parameters": { "type": "object", "properties": { "city": { "type": "string" } }, "required": ["city"] } } }],
  "cases": [
    { "id": "calls_get_weather", "prompt": "What's the weather in Tokyo?",
      "expect": { "tool": "get_weather", "args": { "city": "Tokyo" } } },
    { "id": "no_tool_for_small_talk", "prompt": "Say hello.", "expect": { "tool": null } }
  ]
}
```

## Point the profile at your model

Open `model-profiles.yaml` and set `backend` and `model`:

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

Set the base URL, including `/v1`:

```sh
export MY_MODEL_BASE_URL="http://localhost:8000/v1"
```

For a hosted endpoint that needs an API key, set `backend: openai` and put the key in `OPENAI_API_KEY`; the runner sends it as a bearer token. The `vllm` backend sends no real key.

## Run the suite

```sh
uvx --from "haikeilabs-agentware[evals]" agentware-evals --suite suite.json --profiles model-profiles.yaml --model-profile my-model --out ./eval-out --threshold 0.9
```

Run one case first with `--case <case-id>`, then the whole suite. `--repeats 3` runs every case three times, which gives a steadier pass rate. `--timeout` sets the per-request timeout in seconds for a slow model.

The runner prints `[PASS]` or `[FAIL]` for each case with the reason, for example `expected no tool call, called ['get_weather']`.

## Read the results

The results are in `./eval-out` as `benchmark.json` and `benchmark.md`, with each failed case and its reason. The exit code tells a script what happened:

| Exit code | Meaning |
| --- | --- |
| `0` | Every suite scored at or above the threshold. |
| `1` | A suite scored below the threshold. The results are written. |
| `2` | The run could not be completed or scored, for example because the endpoint did not answer. |

## Run it with a Kei model profile

If your agent's model is set in Kei, the runner can use the same model profile instead of an endpoint you configure. Add a profile with `backend: kei`:

```yaml
profiles:
  team-model:
    backend: kei
    kei_model_profile: your-kei-profile-name
    concurrency: 1
    temperature: 0
```

The runner asks `kei-proxy serve` for the profile's endpoint and model over its local socket, so run it on a machine with a Kei runtime and set `KEI_RUNTIME_SOCKET_PATH` to the daemon's socket and `KEI_RUNTIME_TOKEN` from your secret store. If the profile's provider key is kept in your cloud's secret store, install the matching extra, for example `haikeilabs-agentware[evals,aws]`. Then pass `--model-profile team-model`. Any lookup failure stops the run with exit code `2` instead of scoring it. See [Choose a model for your agent](/kei/runtime/model-profiles).

## Run it from Pi

Pi can run the suite for you and help with the cases that fail. Put the three files in your project, then ask Pi to run the command from the export's `README.md`, read `eval-out/benchmark.md`, and explain each failed case.

Two things to know:

- **The suite tests your prompt, tools and model, not Pi.** The runner plays each case with its own tool loop and stand-in tool results. Pi only starts it and reads the results.
- **Kei sees the command.** With the `kei-lime-pi` extension installed, Pi's `bash` call to `uvx` is checked like any other. If your workspace has a policy that denies it, ask an administrator for a `shell:uvx` allow. See [Set up your coding agent](/kei/connect-your-harness/harness-setup).

## Next steps

- Write more cases in the [Evaluate an AI agent course](/evals/course/).
- See how Haikei runs its own suites: [How Haikei evals work](/agentware/reference/how-haikei-evals-work).
