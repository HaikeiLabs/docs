---
title: Run an exported eval on your machine
description: "Point an exported eval suite at your own model in three steps: the model profile, the base URL, and the run command."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). You need [uv](https://docs.astral.sh/uv/) and a model behind an OpenAI-compatible API: vLLM, llama.cpp, Ollama, LM Studio, or a hosted provider.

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

Next: [read the results](/agentware/guides/read-eval-results).
