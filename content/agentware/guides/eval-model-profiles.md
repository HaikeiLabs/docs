---
title: Write a profile for each eval model
description: "Describe each model your evals run against in one YAML file that is safe to commit, including Cloudflare Workers AI models."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). Give each model a profile in `evals/model-profiles.yaml`. A profile names the environment variable that holds the endpoint, never the URL, so the file is safe to commit.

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

**Cloudflare Workers AI** works as a model endpoint with the `openai` backend. Its OpenAI-compatible base URL is `https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1`, the model is the Workers AI model name, and the key is a Cloudflare API token with Workers AI access, passed in `OPENAI_API_KEY`. Workers AI answers HTTP 429 when you send too many requests at once, and the runner does not retry, so a throttled request fails its case. Keep `concurrency: 1` and run the profiles one at a time, as [the workflow](/agentware/guides/eval-workflow-model-matrix) does. Try one case on a new model first: not every model accepts every request the runner sends.
